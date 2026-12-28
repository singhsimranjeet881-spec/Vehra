import React, { useRef, useState } from 'react';
import { ImagePlus, MapPin, X } from 'lucide-react';
import type { PostCategory } from '../types/social';
import { POST_CATEGORIES, VEHRA_IMAGES } from '../data/seed';

interface CreatePostModalProps {
  mode: 'post' | 'story';
  onClose: () => void;
  onPublishPost: (payload: {
    caption: string;
    imageUrl?: string;
    location?: string;
    category: Exclude<PostCategory, 'All'>;
  }) => void;
  onPublishStory: (payload: {
    text: string;
    imageUrl?: string;
    bgColor: string;
  }) => void;
}

const SAMPLE_PHOTOS = [
  { label: 'Rooftop', url: VEHRA_IMAGES.rooftop },
  { label: 'Studio', url: VEHRA_IMAGES.studio },
  { label: 'Coast', url: VEHRA_IMAGES.coastal },
  { label: 'Café', url: VEHRA_IMAGES.cafe },
  { label: 'Street', url: VEHRA_IMAGES.street },
];

const STORY_COLORS = ['#E11D48', '#111827', '#0F766E', '#B45309', '#4F46E5'];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  mode: initialMode,
  onClose,
  onPublishPost,
  onPublishStory,
}) => {
  const [mode, setMode] = useState<'post' | 'story'>(initialMode);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<Exclude<PostCategory, 'All'>>('Photography');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [storyBg, setStoryBg] = useState('#E11D48');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = caption.trim();
    if (!trimmed && !imageUrl) return;

    if (mode === 'post') {
      onPublishPost({
        caption: trimmed || 'Shared a new moment.',
        imageUrl: imageUrl || undefined,
        location: location.trim() || undefined,
        category,
      });
    } else {
      onPublishStory({
        text: trimmed || 'New moment on Vehra.',
        imageUrl: imageUrl || undefined,
        bgColor: storyBg,
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Create new post or story"
    >
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white shadow-xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#F3F4F6] p-1">
            {(['post', 'story'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  mode === tab
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                New {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Image Preview / Upload */}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {imageUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-[#E5E7EB] aspect-[4/3] bg-[#F3F4F6]">
              <img
                src={imageUrl}
                alt="Selected upload"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                aria-label="Remove image"
                className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9FAFB] py-6 text-sm font-medium text-[#374151] hover:border-[#E11D48] hover:bg-[#FFF1F2]/50 transition-colors cursor-pointer"
            >
              <ImagePlus className="h-5 w-5 text-[#E11D48]" />
              <span>Upload photo from device</span>
            </button>
          )}

          {/* Quick Gallery Picker */}
          <div>
            <p className="mb-2 text-xs font-medium text-[#6B7280]">Or pick a quick photo</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setImageUrl(sample.url)}
                  className={`relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer transition-transform hover:scale-[1.03] ${
                    imageUrl === sample.url ? 'border-[#E11D48]' : 'border-transparent'
                  }`}
                >
                  <img
                    src={sample.url}
                    alt={sample.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Caption */}
          <div>
            <label htmlFor="composer-caption" className="block text-xs font-medium text-[#374151] mb-1.5">
              {mode === 'post' ? 'Caption' : 'Story text'}
            </label>
            <textarea
              id="composer-caption"
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={
                mode === 'post'
                  ? 'Share a moment, thought, or #hashtag…'
                  : 'Write a quick note for your story…'
              }
              className="w-full resize-none rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#E11D48] focus:outline-none"
            />
          </div>

          {mode === 'post' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="composer-location" className="block text-xs font-medium text-[#374151] mb-1.5">
                  Location (optional)
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    id="composer-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Add city or spot"
                    className="h-10 w-full rounded-xl border border-[#D1D5DB] bg-white pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="composer-category" className="block text-xs font-medium text-[#374151] mb-1.5">
                  Category
                </label>
                <select
                  id="composer-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<PostCategory, 'All'>)
                  }
                  className="h-10 w-full rounded-xl border border-[#D1D5DB] bg-white px-3 text-sm text-[#111827] focus:border-[#E11D48] focus:outline-none"
                >
                  {POST_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div>
              <span className="block text-xs font-medium text-[#374151] mb-2">
                Backdrop color (when no photo is selected)
              </span>
              <div className="flex gap-2">
                {STORY_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select color ${hex}`}
                    onClick={() => setStoryBg(hex)}
                    className={`h-8 w-8 rounded-full cursor-pointer ${
                      storyBg === hex ? 'ring-2 ring-offset-2 ring-[#111827]' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!caption.trim() && !imageUrl}
              className="rounded-xl bg-[#E11D48] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE123C] disabled:opacity-45 transition-colors cursor-pointer"
            >
              {mode === 'post' ? 'Publish Post' : 'Share Story'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
