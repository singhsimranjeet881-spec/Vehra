import express from 'express';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const MAX_HTML_BYTES = 512 * 1024;
const MAX_ICON_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 3;

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === '::' || normalized === '::1') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
  if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) return true;
  if (normalized.startsWith('ff')) return true;
  if (normalized.startsWith('::ffff:')) {
    const v4 = normalized.slice(7);
    if (net.isIPv4(v4)) return isPrivateIPv4(v4);
    return true;
  }
  return false;
}

function isBlockedIP(ip: string): boolean {
  const family = net.isIP(ip);
  if (family === 4) return isPrivateIPv4(ip);
  if (family === 6) return isPrivateIPv6(ip);
  return true;
}

async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Please enter a valid web address.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are supported.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not supported.');
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    throw new Error('Local or private network addresses cannot be inspected.');
  }

  if (net.isIP(host)) {
    if (isBlockedIP(host)) {
      throw new Error('Local or private network addresses cannot be inspected.');
    }
    return parsed;
  }

  let records: Array<{ address: string; family: number }>;
  try {
    records = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw new Error('Could not resolve this domain name. Check the URL and try again.');
  }

  if (!records.length || records.some((r) => isBlockedIP(r.address))) {
    throw new Error('This address resolves to a private or restricted network.');
  }

  return parsed;
}

async function safeFetch(
  initialUrl: string,
  opts: { accept: string; maxBytes: number; timeoutMs: number }
): Promise<{ response: Response; finalUrl: string; buffer: Buffer }> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const validated = await assertSafePublicUrl(currentUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), opts.timeoutMs);

    try {
      const response = await fetch(validated.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; WebwrapSiteInspector/1.0)',
          Accept: opts.accept,
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) {
          throw new Error('Redirect response had no destination.');
        }
        currentUrl = new URL(location, validated).toString();
        continue;
      }

      if (!response.body) {
        throw new Error('Empty response received from the website.');
      }

      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          total += value.byteLength;
          if (total > opts.maxBytes) {
            await reader.cancel();
            break;
          }
          chunks.push(value);
        }
      }

      return {
        response,
        finalUrl: validated.toString(),
        buffer: Buffer.concat(chunks),
      };
    } finally {
      clearTimeout(timer);
    }
  }

  throw new Error('Too many redirects while contacting the website.');
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '';
    })
    .trim();
}

function extractAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(tag)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = decodeHtmlEntities(val);
  }
  return attrs;
}

function resolveHttpUrl(candidate: string | undefined, baseUrl: string): string | null {
  if (!candidate) return null;
  try {
    const resolved = new URL(candidate, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return null;
    return resolved.toString();
  } catch {
    return null;
  }
}

function sanitizeHexColor(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return null;
}

function checkFrameAllowed(headers: Headers): boolean {
  const xfo = (headers.get('x-frame-options') || '').toLowerCase();
  if (xfo.includes('deny') || xfo.includes('sameorigin')) return false;

  const csp = (headers.get('content-security-policy') || '').toLowerCase();
  const match = csp.match(/frame-ancestors\s+([^;]+)/);
  if (match) {
    const directive = match[1].trim();
    if (directive === "'none'" || directive === "'self'" || !directive.includes('*')) {
      return false;
    }
  }
  return true;
}

function normalizeInputUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new Error('Please enter a website URL.');
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/inspect', async (req, res) => {
    const raw = typeof req.query.url === 'string' ? req.query.url : '';
    let targetUrl: string;
    try {
      targetUrl = normalizeInputUrl(raw);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid URL.' });
      return;
    }

    try {
      const { response, finalUrl, buffer } = await safeFetch(targetUrl, {
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        maxBytes: MAX_HTML_BYTES,
        timeoutMs: 8000,
      });

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
        res.status(422).json({
          error: 'The target URL did not return an HTML webpage.',
        });
        return;
      }

      const html = buffer.toString('utf8');
      const finalParsed = new URL(finalUrl);
      const hostname = finalParsed.hostname.replace(/^www\./, '');

      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const rawTitle = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ')) : '';

      const metaTags: Record<string, string> = {};
      const metaRegex = /<meta\s+[^>]*>/gi;
      let metaMatch: RegExpExecArray | null;
      while ((metaMatch = metaRegex.exec(html)) !== null) {
        const attrs = extractAttributes(metaMatch[0]);
        const key = (attrs.name || attrs.property || '').toLowerCase();
        if (key && attrs.content && !metaTags[key]) {
          metaTags[key] = attrs.content.trim();
        }
      }

      const iconCandidates: Array<{ url: string; rel: string; sizes: string; score: number }> = [];
      let manifestUrl: string | null = null;
      const linkRegex = /<link\s+[^>]*>/gi;
      let linkMatch: RegExpExecArray | null;
      while ((linkMatch = linkRegex.exec(html)) !== null) {
        const attrs = extractAttributes(linkMatch[0]);
        const rel = (attrs.rel || '').toLowerCase();
        const href = resolveHttpUrl(attrs.href, finalUrl);
        if (!href) continue;

        if (rel === 'manifest' && !manifestUrl) {
          manifestUrl = href;
        }
        if (rel.includes('apple-touch-icon') || rel.includes('icon')) {
          const sizes = attrs.sizes || '';
          const sizeNum = parseInt(sizes.split('x')[0] || '0', 10) || 0;
          let score = sizeNum;
          if (rel.includes('apple-touch-icon')) score += 200;
          if (href.toLowerCase().includes('.svg')) score += 120;
          if (href.toLowerCase().includes('.png')) score += 80;
          iconCandidates.push({ url: href, rel, sizes, score });
        }
      }

      iconCandidates.sort((a, b) => b.score - a.score);
      const fallbackFavicon = `${finalParsed.origin}/favicon.ico`;
      const icons = iconCandidates.slice(0, 6).map((c) => ({
        url: c.url,
        rel: c.rel,
        sizes: c.sizes,
      }));
      if (!icons.some((i) => i.url === fallbackFavicon)) {
        icons.push({ url: fallbackFavicon, rel: 'fallback', sizes: '' });
      }

      const title = (metaTags['application-name'] || metaTags['og:site_name'] || rawTitle || hostname).slice(0, 60);
      const cleanShort = title.split(/[\s\-|—:]+/)[0]?.slice(0, 12) || hostname.slice(0, 12);
      const description = (metaTags.description || metaTags['og:description'] || '').slice(0, 240);
      const themeColor = sanitizeHexColor(metaTags['theme-color']) || '#2563EB';
      const hasViewport = Boolean(metaTags.viewport);
      const isHttps = finalParsed.protocol === 'https:';
      const frameAllowed = checkFrameAllowed(response.headers);

      res.json({
        url: finalUrl,
        origin: finalParsed.origin,
        hostname,
        title,
        rawTitle,
        shortName: cleanShort,
        description,
        themeColor,
        hasManifest: Boolean(manifestUrl),
        manifestUrl,
        hasViewport,
        isHttps,
        frameAllowed,
        statusCode: response.status,
        icons,
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'AbortError'
          ? 'The website took too long to respond.'
          : err instanceof Error
            ? err.message
            : 'Unable to inspect this website.';
      res.status(400).json({ error: msg });
    }
  });

  app.get('/api/icon-proxy', async (req, res) => {
    const raw = typeof req.query.url === 'string' ? req.query.url : '';
    if (!raw) {
      res.status(400).send('Missing icon URL.');
      return;
    }

    try {
      const { response, buffer } = await safeFetch(raw, {
        accept: 'image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/*;q=0.8',
        maxBytes: MAX_ICON_BYTES,
        timeoutMs: 6000,
      });

      if (!response.ok) {
        res.status(404).send('Icon not found.');
        return;
      }

      const ct = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const allowedImageTypes = new Set([
        'image/png',
        'image/jpeg',
        'image/jpg',
        'image/webp',
        'image/gif',
        'image/svg+xml',
        'image/x-icon',
        'image/vnd.microsoft.icon',
      ]);

      if (!allowedImageTypes.has(ct)) {
        res.status(415).send('Unsupported image type.');
        return;
      }

      res.setHeader('Content-Type', ct === 'image/jpg' ? 'image/jpeg' : ct);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'");
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(buffer);
    } catch {
      res.status(404).send('Could not load icon.');
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      plugins: [
        {
          name: 'disable-hmr-client-ws',
          enforce: 'post',
          transform(code, id) {
            const cleanId = id.split('?')[0].replace(/\\/g, '/');
            if (cleanId.endsWith('/vite/dist/client/client.mjs')) {
              return code
                .replace('await wsTransport.connect(handlers);', 'return;')
                .replace('wsTransport.send(data);', 'return;');
            }
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Webwrap server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
