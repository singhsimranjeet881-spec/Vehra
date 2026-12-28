import React, { useState } from 'react';
import {
  Bookmark,
  Heart,
  MessageCircle,
  Send,
  Share2,
  Trash2,
} from 'lucide-react';
import type { SocialPost, UserProfile } from '../types/social';
import { formatRelativeTime } from '../data/seed';
import { Avatar } from './Avatar';

interface PostCardProps {
  post: SocialPost;
  author: UserProfile;
  users: Record<string, UserProfile>;
  currentUserId: string;
  isFollowing: boolean;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onToggleFollow: (userId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onShare: (post: SocialPost) => void;
  onDelete?: (postId: string) => void;
  onTagClick: (tag: string) => void;
  defaultShowComments?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  author,
  users,
  currentUserId,
  isFollowing,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onAddComment,
  onShare,
  onDelete,
  onTagClick,
  defaultShowComments = false,
}) => {
  const [showComments, setShowComments] = useState(defaultShowComments);
  const [commentText, setCommentText] = useState('');
  const [popHeart, setPopHeart] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const isOwnPost = post.authorId === currentUserId;

  const triggerLikeWithPop = () => {
    onToggleLike(post.id);
    if (!post.isLiked) {
      setPopHeart(true);
      setTimeout(() => setPopHeart(false), 320);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setCommentText('');
    setShowComments(true);
  };

  const renderCaption = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('#')) {
        return (
          <button
            key={`${part}-${idx}`}
            type="button"
            onClick={() => onTagClick(part.slice(1))}
            className="font-medium text-[#E11D48] hover:underline cursor-pointer"
          >
            {part}
          </button>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <article className="border-b border-[#E5E7EB] bg-white sm:rounded-2xl sm:border animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar user={author} size={40} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="truncate font-display text-sm font-semibold text-[#111827]">
                {author.name}
              </span>
              <span className="text-xs text-[#6B7280] shrink-0">·</span>
              <span className="text-xs text-[#6B7280] tabular-nums shrink-0">
                {formatRelativeTime(post.createdAt)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#6B7280] truncate">
              <span className="truncate">@{author.handle}</span>
              {post.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{post.location}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {isOwnPost && onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(post.id)}
            aria-label="Delete post"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onToggleFollow(author.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFollowing
                ? 'bg-[#F3F4F6] text-[#111827] hover:bg-[#E5E7EB]'
                : 'text-[#E11D48] hover:bg-[#FFF1F2]'
            }`}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </button>
        )}
      </div>

      {/* Media */}
      {post.imageUrl && !imgFailed && (
        <div
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6] select-none"
          onDoubleClick={() => {
            if (!post.isLiked) triggerLikeWithPop();
          }}
        >
          <img
            src={post.imageUrl}
            alt={post.caption}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between px-3 pt-2 pb-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={triggerLikeWithPop}
            aria-label={post.isLiked ? 'Unlike post' : 'Like post'}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors hover:bg-[#F3F4F6] cursor-pointer"
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                post.isLiked ? 'fill-[#E11D48] text-[#E11D48]' : 'text-[#374151]'
              } ${popHeart ? 'animate-like-pop' : ''}`}
            />
            <span
              className={`text-xs tabular-nums ${
                post.isLiked ? 'text-[#E11D48] font-semibold' : 'text-[#4B5563]'
              }`}
            >
              {post.likes}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            aria-label="Toggle comments"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F3F4F6] cursor-pointer"
          >
            <MessageCircle className="h-5 w-5" />
            <span className="text-xs text-[#4B5563] tabular-nums">
              {post.comments.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onShare(post)}
            aria-label="Share post"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F3F4F6] cursor-pointer"
          >
            <Share2 className="h-5 w-5" />
            <span className="text-xs text-[#4B5563] tabular-nums">{post.shares}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(post.id)}
          aria-label={post.isSaved ? 'Remove bookmark' : 'Save post'}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-[#374151] transition-colors hover:bg-[#F3F4F6] cursor-pointer"
        >
          <Bookmark
            className={`h-5 w-5 ${
              post.isSaved ? 'fill-[#111827] text-[#111827]' : ''
            }`}
          />
        </button>
      </div>

      {/* Caption */}
      <div className="px-4 pb-3.5">
        <p className="text-[14px] leading-relaxed text-[#1F2937]">
          <span className="mr-1.5 font-display font-semibold text-[#111827]">
            {author.handle}
          </span>
          {renderCaption(post.caption)}
        </p>

        <div className="mt-2 flex items-center gap-2 text-xs text-[#6B7280]">
          <span>{post.category}</span>
          {post.comments.length > 0 && !showComments && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setShowComments(true)}
                className="font-medium text-[#4B5563] hover:text-[#111827] cursor-pointer"
              >
                View {post.comments.length}{' '}
                {post.comments.length === 1 ? 'comment' : 'comments'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Comments Drawer */}
      {showComments && (
        <div className="border-t border-[#F3F4F6] px-4 py-3.5 space-y-3">
          {post.comments.length > 0 ? (
            <div className="space-y-2.5">
              {post.comments.map((comment) => {
                const cAuthor = users[comment.authorId];
                if (!cAuthor) return null;
                return (
                  <div key={comment.id} className="flex items-start gap-2.5 text-sm">
                    <Avatar user={cAuthor} size={26} />
                    <div className="min-w-0 flex-1">
                      <p className="leading-snug text-[#1F2937]">
                        <span className="mr-1.5 font-display text-xs font-semibold text-[#111827]">
                          {cAuthor.handle}
                        </span>
                        <span className="text-[13px]">{comment.text}</span>
                      </p>
                      <span className="text-[11px] text-[#6B7280] tabular-nums">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[#6B7280]">No comments yet. Start the conversation.</p>
          )}

          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment…"
              aria-label="Write a comment"
              className="h-10 flex-1 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#E11D48] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              aria-label="Post comment"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white hover:bg-[#1F2937] disabled:opacity-35 transition-colors cursor-pointer shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
