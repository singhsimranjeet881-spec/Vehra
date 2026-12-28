import type { VehraState } from '../types/social';

export const VEHRA_IMAGES = {
  rooftop: '/src/assets/images/vehra_post_rooftop_1798467816772.jpg',
  studio: '/src/assets/images/vehra_post_studio_1798467817831.jpg',
  coastal: '/src/assets/images/vehra_post_coastal_1798467817786.jpg',
  cafe: '/src/assets/images/vehra_post_cafe_1798467817101.jpg',
  street: '/src/assets/images/vehra_post_street_1798467818666.jpg',
  avatarMain: '/src/assets/images/vehra_avatar_main_1798467818679.jpg',
};

export const VEHRA_STORAGE_KEY = 'vehra_social_state_v1';
export const SOURCE_SITE_URL = 'https://simma008.my.canva.site/';

export const POST_CATEGORIES = [
  'All',
  'Photography',
  'Design',
  'Travel',
  'Food',
  'City',
] as const;

export function formatRelativeTime(timestamp: number): string {
  const diff = Math.max(1000, Date.now() - timestamp);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function createInitialVehraState(): VehraState {
  const now = Date.now();
  const min = 60 * 1000;
  const hr = 60 * min;

  return {
    currentUserId: 'me',
    users: {
      me: {
        id: 'me',
        name: 'Simranjeet Kaur',
        handle: 'simma008',
        bio: 'Sharing everyday light, design notes, and favorite corners around town.',
        location: 'Chandigarh, IN',
        avatarUrl: VEHRA_IMAGES.avatarMain,
        avatarBg: '#E11D48',
        avatarInitials: 'SK',
        followersCount: 1284,
        followingCount: 3,
        verified: true,
      },
      aarav: {
        id: 'aarav',
        name: 'Aarav Mehta',
        handle: 'aaravframes',
        bio: 'Street photographer shooting 35mm after dusk.',
        location: 'Mumbai, IN',
        avatarBg: '#1E293B',
        avatarInitials: 'AM',
        followersCount: 4820,
        followingCount: 312,
        verified: true,
      },
      maya: {
        id: 'maya',
        name: 'Maya Patel',
        handle: 'mayastudio',
        bio: 'Product designer · quiet spaces, warm desks, good espresso.',
        location: 'Bengaluru, IN',
        avatarBg: '#0F766E',
        avatarInitials: 'MP',
        followersCount: 2910,
        followingCount: 420,
      },
      rohan: {
        id: 'rohan',
        name: 'Rohan Gill',
        handle: 'rohanroutes',
        bio: 'Slow coastal drives and weekend trail notes.',
        location: 'Goa, IN',
        avatarBg: '#B45309',
        avatarInitials: 'RG',
        followersCount: 3560,
        followingCount: 198,
      },
      ananya: {
        id: 'ananya',
        name: 'Ananya Sen',
        handle: 'ananyaeats',
        bio: 'Bakery mornings, matcha pours, and neighborhood cafés.',
        location: 'New Delhi, IN',
        avatarBg: '#4F46E5',
        avatarInitials: 'AS',
        followersCount: 6140,
        followingCount: 289,
        verified: true,
      },
    },
    followingIds: ['aarav', 'maya', 'ananya'],
    stories: [
      {
        id: 'st-me',
        authorId: 'me',
        imageUrl: VEHRA_IMAGES.rooftop,
        bgColor: '#E11D48',
        text: 'Golden hour coffee overlooking the skyline before the evening rush.',
        createdAt: now - 35 * min,
        seen: false,
      },
      {
        id: 'st-maya',
        authorId: 'maya',
        imageUrl: VEHRA_IMAGES.studio,
        bgColor: '#0F766E',
        text: 'Afternoon light hitting the oak desk just right.',
        createdAt: now - 2 * hr,
        seen: false,
      },
      {
        id: 'st-rohan',
        authorId: 'rohan',
        imageUrl: VEHRA_IMAGES.coastal,
        bgColor: '#B45309',
        text: 'Pulled over along the cliff road to catch the last ten minutes of sun.',
        createdAt: now - 4 * hr,
        seen: false,
      },
      {
        id: 'st-ananya',
        authorId: 'ananya',
        imageUrl: VEHRA_IMAGES.cafe,
        bgColor: '#4F46E5',
        text: 'First iced matcha of the week with a warm croissant.',
        createdAt: now - 5 * hr,
        seen: true,
      },
      {
        id: 'st-aarav',
        authorId: 'aarav',
        imageUrl: VEHRA_IMAGES.street,
        bgColor: '#1E293B',
        text: 'Rain cleared out right at blue hour.',
        createdAt: now - 6 * hr,
        seen: false,
      },
    ],
    posts: [
      {
        id: 'post-1',
        authorId: 'me',
        caption:
          'Slow rooftop espresso as the whole neighborhood shifts into gold. Still my favorite hour to unplug and watch the city breathe. #goldenhour #citylife',
        imageUrl: VEHRA_IMAGES.rooftop,
        location: 'Old Terrace, Downtown',
        category: 'Photography',
        createdAt: now - 42 * min,
        likes: 248,
        isLiked: false,
        isSaved: true,
        shares: 19,
        comments: [
          {
            id: 'c-1',
            authorId: 'maya',
            text: 'The warmth in this shot is unreal. Saving this spot for the weekend.',
            createdAt: now - 28 * min,
          },
          {
            id: 'c-2',
            authorId: 'aarav',
            text: 'Love the framing with the sunglasses on the ledge.',
            createdAt: now - 16 * min,
          },
        ],
      },
      {
        id: 'post-2',
        authorId: 'maya',
        caption:
          'Reset the desk, brewed a fresh cup, and opened the sketchbook before touching Figma. Analog starts always produce calmer layouts. #design #workspace',
        imageUrl: VEHRA_IMAGES.studio,
        location: 'Indiranagar Studio',
        category: 'Design',
        createdAt: now - 3 * hr,
        likes: 412,
        isLiked: true,
        isSaved: false,
        shares: 34,
        comments: [
          {
            id: 'c-3',
            authorId: 'ananya',
            text: 'Those blind shadows are pure therapy.',
            createdAt: now - 2 * hr,
          },
        ],
      },
      {
        id: 'post-3',
        authorId: 'rohan',
        caption:
          'Every bend along the cliff highway opens into a wider horizon. Packed one bag, zero itinerary, and chased the tide south. #travel #coastaldrive',
        imageUrl: VEHRA_IMAGES.coastal,
        location: 'North Cliff Highway',
        category: 'Travel',
        createdAt: now - 6 * hr,
        likes: 589,
        isLiked: false,
        isSaved: true,
        shares: 62,
        comments: [
          {
            id: 'c-4',
            authorId: 'me',
            text: 'Adding this route to the October road trip list immediately.',
            createdAt: now - 5 * hr,
          },
        ],
      },
      {
        id: 'post-4',
        authorId: 'ananya',
        caption:
          'Morning ritual locked in: iced ceremonial matcha and a laminated croissant fresh out of the first tray. #coffee #brunch',
        imageUrl: VEHRA_IMAGES.cafe,
        location: 'Corner Bakehouse',
        category: 'Food',
        createdAt: now - 11 * hr,
        likes: 334,
        isLiked: false,
        isSaved: false,
        shares: 27,
        comments: [],
      },
      {
        id: 'post-5',
        authorId: 'aarav',
        caption:
          'Right after a light shower, warm bookstore windows turn every wet cobblestone into a mirror. Shot handheld on 35mm. #streetphotography #bluehour',
        imageUrl: VEHRA_IMAGES.street,
        location: 'Lane 4 Bookshop',
        category: 'City',
        createdAt: now - 19 * hr,
        likes: 726,
        isLiked: true,
        isSaved: false,
        shares: 84,
        comments: [
          {
            id: 'c-5',
            authorId: 'rohan',
            text: 'That amber-to-cobalt contrast is timeless.',
            createdAt: now - 15 * hr,
          },
        ],
      },
    ],
    conversations: [
      {
        id: 'conv-maya',
        participantId: 'maya',
        unread: 1,
        messages: [
          {
            id: 'm-1',
            senderId: 'maya',
            text: 'Hey! Loved the rooftop espresso post today.',
            createdAt: now - 35 * min,
          },
          {
            id: 'm-2',
            senderId: 'me',
            text: 'Thanks Maya! You have to come up for sunset sometime.',
            createdAt: now - 24 * min,
          },
          {
            id: 'm-3',
            senderId: 'maya',
            text: 'Count me in for Saturday around 5?',
            createdAt: now - 12 * min,
          },
        ],
      },
      {
        id: 'conv-aarav',
        participantId: 'aarav',
        unread: 0,
        messages: [
          {
            id: 'm-4',
            senderId: 'aarav',
            text: 'Are we doing the rain-walk photo session this week?',
            createdAt: now - 5 * hr,
          },
          {
            id: 'm-5',
            senderId: 'me',
            text: 'Yes! Bring the 35mm and meet near the bookshop.',
            createdAt: now - 4 * hr,
          },
        ],
      },
      {
        id: 'conv-ananya',
        participantId: 'ananya',
        unread: 0,
        messages: [
          {
            id: 'm-6',
            senderId: 'ananya',
            text: 'Sent you the name of the new matcha café!',
            createdAt: now - 22 * hr,
          },
        ],
      },
    ],
    notifications: [
      {
        id: 'n-1',
        type: 'comment',
        actorId: 'maya',
        postId: 'post-1',
        text: 'commented on your rooftop photo: "The warmth in this shot is unreal."',
        createdAt: now - 28 * min,
        read: false,
      },
      {
        id: 'n-2',
        type: 'like',
        actorId: 'aarav',
        postId: 'post-1',
        text: 'liked your post from Old Terrace, Downtown.',
        createdAt: now - 32 * min,
        read: false,
      },
      {
        id: 'n-3',
        type: 'follow',
        actorId: 'rohan',
        text: 'started following you.',
        createdAt: now - 3 * hr,
        read: true,
      },
      {
        id: 'n-4',
        type: 'like',
        actorId: 'ananya',
        postId: 'post-1',
        text: 'liked your post.',
        createdAt: now - 5 * hr,
        read: true,
      },
    ],
  };
}

export function loadVehraState(): VehraState {
  try {
    const raw = localStorage.getItem(VEHRA_STORAGE_KEY);
    if (!raw) return createInitialVehraState();
    const parsed = JSON.parse(raw) as VehraState;
    if (!parsed || !parsed.users || !Array.isArray(parsed.posts)) {
      return createInitialVehraState();
    }
    return parsed;
  } catch {
    return createInitialVehraState();
  }
}

export function saveVehraState(state: VehraState): void {
  try {
    localStorage.setItem(VEHRA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or unavailable
  }
}
