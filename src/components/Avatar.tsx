import React, { useState } from 'react';
import type { UserProfile } from '../types/social';

interface AvatarProps {
  user: UserProfile;
  size?: number;
  ring?: 'none' | 'unseen' | 'seen';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  user,
  size = 40,
  ring = 'none',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const ringClass =
    ring === 'unseen'
      ? 'p-[2px] bg-gradient-to-tr from-[#E11D48] via-[#FB7185] to-[#F59E0B]'
      : ring === 'seen'
        ? 'p-[2px] bg-[#D1D5DB]'
        : '';

  const innerSize = ring === 'none' ? size : size - 4;
  const fontSize = Math.max(11, Math.round(innerSize * 0.36));

  return (
    <div
      className={`shrink-0 rounded-full flex items-center justify-center ${ringClass} ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        className={`overflow-hidden rounded-full flex items-center justify-center font-display font-semibold text-white select-none ${
          ring !== 'none' ? 'ring-2 ring-white' : ''
        }`}
        style={{
          width: innerSize,
          height: innerSize,
          backgroundColor: user.avatarBg,
          fontSize,
        }}
      >
        {user.avatarUrl && !imgError ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{user.avatarInitials}</span>
        )}
      </div>
    </div>
  );
};
