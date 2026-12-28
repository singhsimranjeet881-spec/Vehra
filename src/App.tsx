import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Compass,
  ExternalLink,
  Home,
  MessageSquare,
  PlusSquare,
  User,
} from 'lucide-react';
import type {
  AppTab,
  PostCategory,
  SocialPost,
  UserProfile,
  VehraState,
} from './types/social';
import {
  createInitialVehraState,
  loadVehraState,
  saveVehraState,
  SOURCE_SITE_URL,
} from './data/seed';
import { Avatar } from './components/Avatar';
import { StoriesBar } from './components/StoriesBar';
import { PostCard } from './components/PostCard';
import { ExploreView } from './components/ExploreView';
import { MessagesView } from './components/MessagesView';
import { ActivityView } from './components/ActivityView';
import { ProfileView } from './components/ProfileView';
import { CreatePostModal } from './components/CreatePostModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const TRENDING_TAGS = ['goldenhour', 'design', 'coastaldrive', 'coffee', 'bluehour'];

export default function App() {
  const [state, setState] = useState<VehraState>(loadVehraState);
  const [activeTab, setActiveTab] = useState<AppTab>('feed');
  const [feedScope, setFeedScope] = useState<'for-you' | 'following'>('for-you');
  const [exploreQuery, setExploreQuery] = useState('');
  const [activeConvId, setActiveConvId] = useState<string | null>(
    () => state.conversations[0]?.id || null
  );
  const [composerMode, setComposerMode] = useState<'post' | 'story' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveVehraState(state);
  }, [state]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(
      () => setToast((curr) => (curr === message ? null : curr)),
      2600
    );
  }, []);

  const currentUser = state.users[state.currentUserId];

  const unreadMessages = useMemo(
    () => state.conversations.reduce((acc, c) => acc + c.unread, 0),
    [state.conversations]
  );

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const feedPosts = useMemo(() => {
    if (feedScope === 'for-you') return state.posts;
    return state.posts.filter(
      (p) =>
        p.authorId === state.currentUserId ||
        state.followingIds.includes(p.authorId)
    );
  }, [state.posts, state.followingIds, state.currentUserId, feedScope]);

  const suggestedCreators = useMemo(
    () =>
      Object.values(state.users).filter((u) => u.id !== state.currentUserId),
    [state.users, state.currentUserId]
  );

  const handleToggleLike = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.isLiked;
        return {
          ...post,
          isLiked: nextLiked,
          likes: Math.max(0, post.likes + (nextLiked ? 1 : -1)),
        };
      }),
    }));
  };

  const handleToggleSave = (postId: string) => {
    setState((prev) => {
      const target = prev.posts.find((p) => p.id === postId);
      const nextSaved = target ? !target.isSaved : true;
      showToast(nextSaved ? 'Saved to your collection' : 'Removed from saved');
      return {
        ...prev,
        posts: prev.posts.map((post) =>
          post.id === postId ? { ...post, isSaved: !post.isSaved } : post
        ),
      };
    });
  };

  const handleToggleFollow = (userId: string) => {
    if (userId === state.currentUserId) return;
    setState((prev) => {
      const exists = prev.followingIds.includes(userId);
      const nextFollowing = exists
        ? prev.followingIds.filter((id) => id !== userId)
        : [...prev.followingIds, userId];
      const targetName = prev.users[userId]?.name || 'creator';
      showToast(exists ? `Unfollowed ${targetName}` : `Following ${targetName}`);
      return {
        ...prev,
        followingIds: nextFollowing,
      };
    });
  };

  const handleAddComment = (postId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: crypto.randomUUID(),
                  authorId: prev.currentUserId,
                  text,
                  createdAt: Date.now(),
                },
              ],
            }
          : post
      ),
    }));
    showToast('Comment posted');
  };

  const handleSharePost = async (post: SocialPost) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === post.id ? { ...p, shares: p.shares + 1 } : p
      ),
    }));
    const shareText = `${post.caption} — shared from Vehra`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
      showToast('Post link copied');
    } catch {
      showToast('Shared');
    }
  };

  const handleDeletePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
    showToast('Post deleted');
  };

  const handlePublishPost = (payload: {
    caption: string;
    imageUrl?: string;
    location?: string;
    category: Exclude<PostCategory, 'All'>;
  }) => {
    const newPost: SocialPost = {
      id: `post-${crypto.randomUUID()}`,
      authorId: state.currentUserId,
      caption: payload.caption,
      imageUrl: payload.imageUrl,
      location: payload.location,
      category: payload.category,
      createdAt: Date.now(),
      likes: 0,
      isLiked: false,
      isSaved: false,
      comments: [],
      shares: 0,
    };
    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));
    setActiveTab('feed');
    showToast('Published to your feed');
  };

  const handlePublishStory = (payload: {
    text: string;
    imageUrl?: string;
    bgColor: string;
  }) => {
    const newStory = {
      id: `st-${crypto.randomUUID()}`,
      authorId: state.currentUserId,
      imageUrl: payload.imageUrl,
      bgColor: payload.bgColor,
      text: payload.text,
      createdAt: Date.now(),
      seen: false,
    };
    setState((prev) => ({
      ...prev,
      stories: [newStory, ...prev.stories],
    }));
    setActiveTab('feed');
    showToast('Added to your stories');
  };

  const handleMarkStorySeen = useCallback((storyId: string) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.map((s) =>
        s.id === storyId ? { ...s, seen: true } : s
      ),
    }));
  }, []);

  const handleSendMessage = (convId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === convId
          ? {
              ...c,
              unread: 0,
              messages: [
                ...c.messages,
                {
                  id: crypto.randomUUID(),
                  senderId: prev.currentUserId,
                  text,
                  createdAt: Date.now(),
                },
              ],
            }
          : c
      ),
    }));
  };

  const handleReplyStory = (authorId: string, text: string) => {
    setState((prev) => {
      const existing = prev.conversations.find(
        (c) => c.participantId === authorId
      );
      if (existing) {
        return {
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.id === existing.id
              ? {
                  ...c,
                  messages: [
                    ...c.messages,
                    {
                      id: crypto.randomUUID(),
                      senderId: prev.currentUserId,
                      text: `Replied to story: ${text}`,
                      createdAt: Date.now(),
                    },
                  ],
                }
              : c
          ),
        };
      }
      const newConv = {
        id: `conv-${authorId}`,
        participantId: authorId,
        unread: 0,
        messages: [
          {
            id: crypto.randomUUID(),
            senderId: prev.currentUserId,
            text: `Replied to story: ${text}`,
            createdAt: Date.now(),
          },
        ],
      };
      return {
        ...prev,
        conversations: [newConv, ...prev.conversations],
      };
    });
    showToast('Reply sent to Messages');
  };

  const handleSelectConversation = (convId: string) => {
    setActiveConvId(convId);
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === convId ? { ...c, unread: 0 } : c
      ),
    }));
  };

  const handleMarkAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('Marked all activity as read');
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      users: {
        ...prev.users,
        [prev.currentUserId]: {
          ...prev.users[prev.currentUserId],
          ...patch,
        },
      },
    }));
    showToast('Profile updated');
  };

  const handleResetAppData = () => {
    const fresh = createInitialVehraState();
    setState(fresh);
    setActiveConvId(fresh.conversations[0]?.id || null);
    showToast('Feed reset to default');
  };

  const handleTagClick = (tag: string) => {
    setExploreQuery(tag);
    setActiveTab('explore');
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: 'feed', label: 'Feed', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages },
    { id: 'activity', label: 'Activity', icon: Bell, badge: unreadNotifications },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#111827] pb-20 lg:pb-10">
      {/* Mobile Top App Bar (compact <=52px) */}
      <header className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-[#E5E7EB] bg-white/95 px-4 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className="font-display text-xl font-bold tracking-tight text-[#111827] cursor-pointer whitespace-nowrap"
        >
          Vehra<span className="text-[#E11D48]">.</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            aria-label="Messages"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
          >
            <MessageSquare className="h-5 w-5" />
            {unreadMessages > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E11D48]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setComposerMode('post')}
            aria-label="Create post"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#E11D48] hover:bg-[#FFF1F2] cursor-pointer"
          >
            <PlusSquare className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Desktop 3-Column Layout */}
      <div className="mx-auto flex max-w-[1240px] justify-center gap-8 lg:px-6 lg:pt-6">
        {/* Left Navigation Sidebar (Desktop) */}
        <aside className="hidden lg:flex lg:w-[232px] lg:shrink-0 lg:flex-col lg:sticky lg:top-6 lg:self-start">
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className="mb-6 flex items-center px-3 text-left font-display text-2xl font-bold tracking-tight text-[#111827] cursor-pointer"
          >
            Vehra<span className="text-[#E11D48]">.</span>
          </button>

          <nav className="space-y-1">
            {navItems.map(({ id, label, icon: Icon, badge }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white font-semibold text-[#111827] shadow-xs border border-[#E5E7EB]'
                      : 'font-medium text-[#4B5563] hover:bg-white/70 hover:text-[#111827]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-5 w-5 ${
                        active ? 'text-[#E11D48]' : 'text-[#6B7280]'
                      }`}
                    />
                    {label}
                  </span>
                  {badge ? (
                    <span className="font-mono text-[11px] font-semibold text-[#E11D48] tabular-nums">
                      {badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setComposerMode('post')}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E11D48] px-4 py-3 text-sm font-semibold text-white hover:bg-[#BE123C] transition-colors cursor-pointer shadow-xs"
          >
            <PlusSquare className="h-4 w-4" />
            New Post
          </button>

          <div className="mt-4">
            <PWAInstallButton />
          </div>

          <a
            href={SOURCE_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-1.5 px-3 text-xs text-[#6B7280] hover:text-[#111827]"
          >
            <span>Source Canva site</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </aside>

        {/* Main Center Feed / Active View */}
        <main className="w-full min-w-0 max-w-[620px] flex-1 sm:py-0">
          {activeTab === 'feed' && (
            <div className="space-y-4">
              <StoriesBar
                stories={state.stories}
                users={state.users}
                currentUser={currentUser}
                onMarkSeen={handleMarkStorySeen}
                onAddStory={() => setComposerMode('story')}
                onReplyStory={handleReplyStory}
              />

              {/* Feed Scope Toggle */}
              <div className="flex items-center justify-between px-4 sm:px-0">
                <div className="inline-flex items-center gap-1 rounded-xl bg-[#ECEEF2] p-1">
                  {(
                    [
                      { id: 'for-you', label: 'For You' },
                      { id: 'following', label: 'Following' },
                    ] as const
                  ).map((scope) => (
                    <button
                      key={scope.id}
                      type="button"
                      onClick={() => setFeedScope(scope.id)}
                      className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        feedScope === scope.id
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      {scope.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setComposerMode('post')}
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#E11D48] hover:text-[#BE123C] cursor-pointer"
                >
                  <PlusSquare className="h-4 w-4" />
                  Share moment
                </button>
              </div>

              {/* Posts */}
              {feedPosts.length === 0 ? (
                <div className="border-y border-[#E5E7EB] bg-white px-6 py-14 text-center sm:rounded-2xl sm:border">
                  <p className="font-display text-sm font-semibold text-[#111827]">
                    Your Following feed is quiet
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Follow creators in Explore or switch back to For You.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFeedScope('for-you')}
                    className="mt-4 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    View For You
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {feedPosts.map((post) => {
                    const author = state.users[post.authorId];
                    if (!author) return null;
                    return (
                      <PostCard
                        key={post.id}
                        post={post}
                        author={author}
                        users={state.users}
                        currentUserId={state.currentUserId}
                        isFollowing={state.followingIds.includes(author.id)}
                        onToggleLike={handleToggleLike}
                        onToggleSave={handleToggleSave}
                        onToggleFollow={handleToggleFollow}
                        onAddComment={handleAddComment}
                        onShare={handleSharePost}
                        onDelete={handleDeletePost}
                        onTagClick={handleTagClick}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'explore' && (
            <ExploreView
              posts={state.posts}
              users={state.users}
              currentUserId={state.currentUserId}
              followingIds={state.followingIds}
              searchQuery={exploreQuery}
              onSearchChange={setExploreQuery}
              onToggleLike={handleToggleLike}
              onToggleSave={handleToggleSave}
              onToggleFollow={handleToggleFollow}
              onAddComment={handleAddComment}
              onShare={handleSharePost}
              onDelete={handleDeletePost}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesView
              conversations={state.conversations}
              users={state.users}
              currentUserId={state.currentUserId}
              activeConversationId={activeConvId}
              onSelectConversation={handleSelectConversation}
              onSendMessage={handleSendMessage}
            />
          )}

          {activeTab === 'activity' && (
            <ActivityView
              notifications={state.notifications}
              users={state.users}
              onMarkAllRead={handleMarkAllNotificationsRead}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              user={currentUser}
              posts={state.posts}
              followingCount={state.followingIds.length}
              onUpdateProfile={handleUpdateProfile}
              onResetAppData={handleResetAppData}
            />
          )}
        </main>

        {/* Right Discovery Rail (Desktop) */}
        <aside className="hidden xl:flex xl:w-[290px] xl:shrink-0 xl:flex-col xl:gap-5 xl:sticky xl:top-6 xl:self-start">
          {/* Active Profile Card */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 text-left hover:border-[#D1D5DB] transition-colors cursor-pointer"
          >
            <Avatar user={currentUser} size={46} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-semibold text-[#111827]">
                {currentUser.name}
              </p>
              <p className="truncate text-xs text-[#6B7280]">
                @{currentUser.handle} · {state.followingIds.length} following
              </p>
            </div>
          </button>

          {/* Suggested Creators */}
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
            <h3 className="font-display text-xs font-semibold text-[#6B7280] mb-3">
              Creators on Vehra
            </h3>
            <div className="space-y-3">
              {suggestedCreators.map((creator) => {
                const isFollowing = state.followingIds.includes(creator.id);
                return (
                  <div key={creator.id} className="flex items-center gap-2.5">
                    <Avatar user={creator} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#111827]">
                        {creator.name}
                      </p>
                      <p className="truncate text-[11px] text-[#6B7280]">
                        @{creator.handle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleFollow(creator.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                        isFollowing
                          ? 'bg-[#F3F4F6] text-[#111827]'
                          : 'text-[#E11D48] hover:bg-[#FFF1F2]'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Trending Hashtags */}
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
            <h3 className="font-display text-xs font-semibold text-[#6B7280] mb-3">
              Explore topics
            </h3>
            <div className="divide-y divide-[#F3F4F6]">
              {TRENDING_TAGS.map((tag) => {
                const count = state.posts.filter((p) =>
                  p.caption.toLowerCase().includes(`#${tag}`)
                ).length;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    className="flex w-full items-center justify-between py-2 text-left text-xs hover:text-[#E11D48] transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-[#111827]">#{tag}</span>
                    <span className="text-[11px] text-[#6B7280] tabular-nums">
                      {count} {count === 1 ? 'post' : 'posts'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {/* Mobile Bottom Navigation Bar (5 thumb-zone targets >=44px) */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-5 border-t border-[#E5E7EB] bg-white/95 backdrop-blur-md lg:hidden"
      >
        {(
          [
            { id: 'feed', label: 'Feed', icon: Home },
            { id: 'explore', label: 'Explore', icon: Compass },
            { id: 'create', label: 'Create', icon: PlusSquare },
            { id: 'activity', label: 'Activity', icon: Bell, badge: unreadNotifications },
            { id: 'profile', label: 'Profile', icon: User },
          ] as const
        ).map((item) => {
          const isCreate = item.id === 'create';
          const isActive = !isCreate && activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                isCreate ? setComposerMode('post') : setActiveTab(item.id)
              }
              className="relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              <Icon
                className={`h-5 w-5 ${
                  isCreate
                    ? 'text-[#E11D48]'
                    : isActive
                      ? 'text-[#111827]'
                      : 'text-[#6B7280]'
                }`}
              />
              <span
                className={`text-[10px] tracking-tight ${
                  isActive
                    ? 'font-semibold text-[#111827]'
                    : isCreate
                      ? 'font-semibold text-[#E11D48]'
                      : 'font-medium text-[#6B7280]'
                }`}
              >
                {item.label}
              </span>
              {'badge' in item && item.badge ? (
                <span className="absolute right-5 top-2 h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Post / Story Composer Modal */}
      {composerMode && (
        <CreatePostModal
          mode={composerMode}
          onClose={() => setComposerMode(null)}
          onPublishPost={handlePublishPost}
          onPublishStory={handlePublishStory}
        />
      )}

      {/* Quiet Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#111827] px-4 py-2.5 text-xs font-medium text-white shadow-lg lg:bottom-6 animate-fade-in whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
