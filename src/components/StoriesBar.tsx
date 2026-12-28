import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Send, X } from 'lucide-react';
import type { StoryItem, UserProfile } from '../types/social';
import { formatRelativeTime } from '../data/seed';
import { Avatar } from './Avatar';

interface StoriesBarProps {
  stories: StoryItem[];
  users: Record<string, UserProfile>;
  currentUser: UserProfile;
  onMarkSeen: (storyId: string) => void;
  onAddStory: () => void;
  onReplyStory: (authorId: string, text: string) => void;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({
  stories,
  users,
  currentUser,
  onMarkSeen,
  onAddStory,
  onReplyStory,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  const activeStory = activeIndex !== null ? stories[activeIndex] : null;
  const activeAuthor = activeStory ? users[activeStory.authorId] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const current = stories[activeIndex];
    if (!current) {
      setActiveIndex(null);
      return;
    }
    if (!current.seen) {
      onMarkSeen(current.id);
    }

    const timer = window.setTimeout(() => {
      if (activeIndex < stories.length - 1) {
        setActiveIndex(activeIndex + 1);
      } else {
        setActiveIndex(null);
      }
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [activeIndex, stories, onMarkSeen]);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || !activeStory) return;
    onReplyStory(activeStory.authorId, trimmed);
    setReplyText('');
  };

  return (
    <>
      <div className="no-scrollbar flex items-center gap-4 overflow-x-auto border-b border-[#E5E7EB] bg-white px-4 py-4 sm:rounded-2xl sm:border">
        {/* Add Story Button */}
        <button
          type="button"
          onClick={onAddStory}
          className="group flex flex-col items-center gap-1.5 shrink-0 cursor-pointer min-w-[64px]"
        >
          <div className="relative">
            <Avatar user={currentUser} size={58} />
            <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#E11D48] text-white ring-2 ring-white transition-transform group-hover:scale-105">
              <Plus className="h-3.5 w-3.5" />
            </span>
          </div>
          <span className="text-[11px] font-medium text-[#4B5563] whitespace-nowrap">
            Add story
          </span>
        </button>

        {/* Creator Stories */}
        {stories.map((story, idx) => {
          const author = users[story.authorId];
          if (!author) return null;
          const label =
            author.id === currentUser.id
              ? 'You'
              : author.name.split(' ')[0];

          return (
            <button
              key={story.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer min-w-[64px]"
            >
              <Avatar
                user={author}
                size={58}
                ring={story.seen ? 'seen' : 'unseen'}
              />
              <span
                className={`max-w-[64px] truncate text-[11px] ${
                  story.seen
                    ? 'font-normal text-[#6B7280]'
                    : 'font-medium text-[#111827]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Fullscreen Story Viewer Modal */}
      {activeStory && activeAuthor && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeAuthor.name}'s story`}
        >
          <div className="relative flex h-full w-full max-w-[420px] flex-col overflow-hidden bg-[#111827] sm:h-[90vh] sm:max-h-[760px] sm:rounded-3xl">
            {/* Progress Bars */}
            <div className="absolute inset-x-0 top-0 z-20 flex gap-1 p-3">
              {stories.map((s, i) => (
                <div
                  key={s.id}
                  className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30"
                >
                  {i < activeIndex && <div className="h-full w-full bg-white" />}
                  {i === activeIndex && (
                    <div
                      key={s.id}
                      className="h-full w-full bg-white animate-story-progress"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute inset-x-0 top-5 z-20 flex items-center justify-between px-4 pt-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar user={activeAuthor} size={34} />
                <div className="min-w-0 text-white">
                  <p className="truncate text-sm font-semibold leading-tight">
                    {activeAuthor.name}
                  </p>
                  <p className="text-[11px] text-white/75 tabular-nums">
                    {formatRelativeTime(activeStory.createdAt)} ago
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close story"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/55 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Visual Body */}
            <div
              className="relative flex flex-1 items-center justify-center"
              style={{ backgroundColor: activeStory.bgColor }}
            >
              {activeStory.imageUrl ? (
                <img
                  src={activeStory.imageUrl}
                  alt={activeStory.text}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : null}

              {/* Contrast Scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/75"
              />

              {/* Caption */}
              <p className="absolute inset-x-6 bottom-24 z-10 text-center font-display text-base font-medium leading-snug text-white drop-shadow-sm">
                {activeStory.text}
              </p>

              {/* Tap Navigation */}
              <button
                type="button"
                aria-label="Previous story"
                onClick={() =>
                  setActiveIndex((i) => (i !== null && i > 0 ? i - 1 : 0))
                }
                className="absolute inset-y-20 left-0 z-10 w-1/3 cursor-pointer"
              />
              <button
                type="button"
                aria-label="Next story"
                onClick={() =>
                  setActiveIndex((i) =>
                    i !== null && i < stories.length - 1 ? i + 1 : null
                  )
                }
                className="absolute inset-y-20 right-0 z-10 w-1/3 cursor-pointer"
              />
            </div>

            {/* Desktop Arrows */}
            {activeIndex > 0 && (
              <button
                type="button"
                aria-label="Previous"
                onClick={() => setActiveIndex(activeIndex - 1)}
                className="hidden sm:flex absolute left-2 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            {activeIndex < stories.length - 1 && (
              <button
                type="button"
                aria-label="Next"
                onClick={() => setActiveIndex(activeIndex + 1)}
                className="hidden sm:flex absolute right-2 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}

            {/* Reply Input */}
            {activeStory.authorId !== currentUser.id && (
              <form
                onSubmit={handleSendReply}
                className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-2 p-4"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${activeAuthor.name.split(' ')[0]}…`}
                  className="h-11 flex-1 rounded-full border border-white/30 bg-black/35 px-4 text-sm text-white placeholder:text-white/65 backdrop-blur-sm focus:border-white focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send reply"
                  disabled={!replyText.trim()}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E11D48] text-white disabled:opacity-45 cursor-pointer shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
