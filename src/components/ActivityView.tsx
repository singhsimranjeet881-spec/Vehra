import React, { useMemo, useState } from 'react';
import { CheckCheck, Heart, MessageCircle, UserPlus } from 'lucide-react';
import type { NotificationItem, UserProfile } from '../types/social';
import { formatRelativeTime } from '../data/seed';
import { Avatar } from './Avatar';

interface ActivityViewProps {
  notifications: NotificationItem[];
  users: Record<string, UserProfile>;
  onMarkAllRead: () => void;
}

type ActivityFilter = 'all' | 'like' | 'comment' | 'follow';

export const ActivityView: React.FC<ActivityViewProps> = ({
  notifications,
  users,
  onMarkAllRead,
}) => {
  const [filter, setFilter] = useState<ActivityFilter>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.type === filter);
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="border-y border-[#E5E7EB] bg-white sm:rounded-2xl sm:border animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#111827]">
            Activity
          </h2>
          <p className="text-xs text-[#6B7280] tabular-nums">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] cursor-pointer whitespace-nowrap"
          >
            <CheckCheck className="h-3.5 w-3.5 text-[#E11D48]" />
            Mark all read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="border-b border-[#F3F4F6] px-5 py-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#F3F4F6] p-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'like', label: 'Likes' },
              { id: 'comment', label: 'Comments' },
              { id: 'follow', label: 'Follows' },
            ] as Array<{ id: ActivityFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="divide-y divide-[#F3F4F6]">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#6B7280]">
            No activity in this category yet.
          </div>
        ) : (
          filtered.map((item) => {
            const actor = users[item.actorId];
            if (!actor) return null;
            const Icon =
              item.type === 'like'
                ? Heart
                : item.type === 'comment'
                  ? MessageCircle
                  : UserPlus;

            return (
              <div
                key={item.id}
                className={`flex items-start gap-3.5 px-5 py-4 ${
                  !item.read ? 'bg-[#FFF1F2]/35' : ''
                }`}
              >
                <div className="relative">
                  <Avatar user={actor} size={42} />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white ${
                      item.type === 'like'
                        ? 'bg-[#E11D48] text-white'
                        : item.type === 'comment'
                          ? 'bg-[#111827] text-white'
                          : 'bg-[#0F766E] text-white'
                    }`}
                  >
                    <Icon className="h-2.5 w-2.5" />
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-[#374151]">
                    <span className="mr-1 font-display font-semibold text-[#111827]">
                      {actor.name}
                    </span>
                    {item.text}
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                    {formatRelativeTime(item.createdAt)} ago
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
