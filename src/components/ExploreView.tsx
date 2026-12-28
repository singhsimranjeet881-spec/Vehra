import React, { useMemo, useState } from 'react';
import { Heart, MessageCircle, Search, X } from 'lucide-react';
import type { PostCategory, SocialPost, UserProfile } from '../types/social';
import { POST_CATEGORIES } from '../data/seed';
import { PostCard } from './PostCard';

interface ExploreViewProps {
  posts: SocialPost[];
  users: Record<string, UserProfile>;
  currentUserId: string;
  followingIds: string[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onToggleFollow: (userId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onShare: (post: SocialPost) => void;
  onDelete: (postId: string) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  posts,
  users,
  currentUserId,
  followingIds,
  searchQuery,
  onSearchChange,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onAddComment,
  onShare,
  onDelete,
}) => {
  const [category, setCategory] = useState<PostCategory>('All');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');
    return posts.filter((post) => {
      if (category !== 'All' && post.category !== category) return false;
      if (!q) return true;
      const author = users[post.authorId];
      return (
        post.caption.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        (post.location || '').toLowerCase().includes(q) ||
        (author?.name || '').toLowerCase().includes(q) ||
        (author?.handle || '').toLowerCase().includes(q)
      );
    });
  }, [posts, users, category, searchQuery]);

  const selectedPost = posts.find((p) => p.id === selectedPostId) || null;
  const selectedAuthor = selectedPost ? users[selectedPost.authorId] : null;

  return (
    <div className="space-y-4 animate-fade-in px-4 sm:px-0">
      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search posts, creators, places, or #hashtags…"
          aria-label="Search Vehra"
          className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-10 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#E11D48] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-[#ECEEF2] p-1">
        {POST_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Discovery Grid */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white px-6 py-14 text-center">
          <p className="font-display text-sm font-semibold text-[#111827]">
            No matching posts found
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            Try clearing your search filter or picking another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {filteredPosts.map((post) => {
            const author = users[post.authorId];
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => setSelectedPostId(post.id)}
                className="group relative aspect-square overflow-hidden rounded-xl bg-[#E5E7EB] text-left cursor-pointer"
              >
                {post.imageUrl ? (
                  <img
                    src={post.imageUrl}
                    alt={post.caption}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between bg-[#111827] p-4 text-white">
                    <p className="line-clamp-4 font-display text-xs font-medium leading-relaxed">
                      {post.caption}
                    </p>
                    <span className="text-[11px] text-white/70">@{author?.handle}</span>
                  </div>
                )}

                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <div className="flex items-center gap-3 text-xs font-medium text-white tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5 fill-white" />
                      {post.likes}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="h-3.5 w-3.5 fill-white" />
                      {post.comments.length}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Post Detail Modal */}
      {selectedPost && selectedAuthor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedPostId(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPostId(null)}
              aria-label="Close post"
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-sm hover:bg-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <PostCard
              post={selectedPost}
              author={selectedAuthor}
              users={users}
              currentUserId={currentUserId}
              isFollowing={followingIds.includes(selectedAuthor.id)}
              onToggleLike={onToggleLike}
              onToggleSave={onToggleSave}
              onToggleFollow={onToggleFollow}
              onAddComment={onAddComment}
              onShare={onShare}
              onDelete={(id) => {
                onDelete(id);
                setSelectedPostId(null);
              }}
              onTagClick={(tag) => {
                onSearchChange(tag);
                setSelectedPostId(null);
              }}
              defaultShowComments
            />
          </div>
        </div>
      )}
    </div>
  );
};
