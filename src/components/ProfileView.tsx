import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Grid3X3,
  Heart,
  MapPin,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { SocialPost, UserProfile } from '../types/social';
import { SOURCE_SITE_URL } from '../data/seed';
import { Avatar } from './Avatar';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  user: UserProfile;
  posts: SocialPost[];
  followingCount: number;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onResetAppData: () => void;
}

type ProfileTab = 'posts' | 'saved' | 'liked';

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  posts,
  followingCount,
  onUpdateProfile,
  onResetAppData,
}) => {
  const [tab, setTab] = useState<ProfileTab>('posts');
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [handleDraft, setHandleDraft] = useState(user.handle);
  const [bioDraft, setBioDraft] = useState(user.bio);
  const [locationDraft, setLocationDraft] = useState(user.location);
  const avatarFileRef = useRef<HTMLInputElement>(null);

  const myPosts = useMemo(
    () => posts.filter((p) => p.authorId === user.id),
    [posts, user.id]
  );
  const savedPosts = useMemo(() => posts.filter((p) => p.isSaved), [posts]);
  const likedPosts = useMemo(() => posts.filter((p) => p.isLiked), [posts]);

  const activePosts =
    tab === 'posts' ? myPosts : tab === 'saved' ? savedPosts : likedPosts;

  const openEditor = () => {
    setNameDraft(user.name);
    setHandleDraft(user.handle);
    setBioDraft(user.bio);
    setLocationDraft(user.location);
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: nameDraft.trim() || user.name,
      handle: handleDraft.trim().replace(/^@/, '') || user.handle,
      bio: bioDraft.trim(),
      location: locationDraft.trim(),
    });
    setEditing(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <section className="overflow-hidden border-y border-[#E5E7EB] bg-white sm:rounded-2xl sm:border">
        <div className="h-24 bg-gradient-to-r from-[#111827] via-[#1F2937] to-[#881337]" />

        <div className="px-5 pb-5">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="rounded-full ring-4 ring-white">
              <Avatar user={user} size={80} />
            </div>

            <div className="flex items-center gap-2 pb-1">
              <button
                type="button"
                onClick={openEditor}
                className="rounded-xl border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F9FAFB] transition-colors cursor-pointer whitespace-nowrap"
              >
                Edit profile
              </button>
              <a
                href={SOURCE_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs font-medium text-[#4B5563] hover:text-[#111827] whitespace-nowrap"
              >
                Original site
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="mt-4">
            <h2 className="font-display text-xl font-bold text-[#111827]">
              {user.name}
            </h2>
            <p className="text-sm text-[#6B7280]">@{user.handle}</p>
            {user.bio && (
              <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">
                {user.bio}
              </p>
            )}
            {user.location && (
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-[#6B7280]">
                <MapPin className="h-3.5 w-3.5" />
                {user.location}
              </p>
            )}
          </div>

          {/* Real Dynamic Stats */}
          <div className="mt-5 flex items-center gap-6 border-t border-[#F3F4F6] pt-4 text-sm">
            <div>
              <span className="font-display font-bold text-[#111827] tabular-nums">
                {myPosts.length}
              </span>{' '}
              <span className="text-[#6B7280]">Posts</span>
            </div>
            <div>
              <span className="font-display font-bold text-[#111827] tabular-nums">
                {user.followersCount.toLocaleString()}
              </span>{' '}
              <span className="text-[#6B7280]">Followers</span>
            </div>
            <div>
              <span className="font-display font-bold text-[#111827] tabular-nums">
                {followingCount}
              </span>{' '}
              <span className="text-[#6B7280]">Following</span>
            </div>
          </div>
        </div>
      </section>

      {/* Install & Reset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#E5E7EB] bg-white px-5 py-3.5 sm:rounded-2xl sm:border">
        <div className="text-xs text-[#4B5563]">
          <span className="font-semibold text-[#111827]">Vehra App</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>Installable on Android, iOS & Desktop</span>
        </div>
        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onResetAppData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset feed
          </button>
        </div>
      </div>

      {/* Tabs */}
      <section className="overflow-hidden border-y border-[#E5E7EB] bg-white sm:rounded-2xl sm:border">
        <div className="grid grid-cols-3 border-b border-[#E5E7EB]">
          {(
            [
              { id: 'posts', label: 'Posts', icon: Grid3X3 },
              { id: 'saved', label: 'Saved', icon: Bookmark },
              { id: 'liked', label: 'Liked', icon: Heart },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`relative flex h-12 items-center justify-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                tab === id
                  ? 'text-[#111827] after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-[#E11D48]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {activePosts.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#6B7280]">
            {tab === 'posts'
              ? 'Publish your first photo or note to see it here.'
              : tab === 'saved'
                ? 'Bookmark posts from the feed to save them here.'
                : 'Posts you like will show up in this collection.'}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1 p-1">
            {activePosts.map((post) => (
              <div
                key={post.id}
                className="relative aspect-square overflow-hidden bg-[#F3F4F6]"
              >
                {post.imageUrl ? (
                  <img
                    src={post.imageUrl}
                    alt={post.caption}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#111827] p-3 text-center text-[11px] font-medium text-white">
                    <span className="line-clamp-4">{post.caption}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Profile Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Edit profile"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#111827]">
                Edit profile
              </h3>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <Avatar user={user} size={60} />
              <input
                ref={avatarFileRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] px-3 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Change photo
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                Name
              </label>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D1D5DB] px-3 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                Handle
              </label>
              <input
                type="text"
                value={handleDraft}
                onChange={(e) => setHandleDraft(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D1D5DB] px-3 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                Bio
              </label>
              <textarea
                rows={2}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="w-full resize-none rounded-xl border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                Location
              </label>
              <input
                type="text"
                value={locationDraft}
                onChange={(e) => setLocationDraft(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D1D5DB] px-3 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl px-4 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#E11D48] px-5 py-2 text-sm font-semibold text-white hover:bg-[#BE123C] cursor-pointer"
              >
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
