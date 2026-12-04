import { useState } from 'react';
import { UserProfile } from '../types';

interface AvatarProps {
  user: Pick<UserProfile, 'name' | 'avatarUrl' | 'initials'>;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
};

export function Avatar({ user, size = 'md' }: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  if (user.avatarUrl && !imgError) {
    return (
      <img
        src={user.avatarUrl}
        alt={`Portrait of ${user.name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover border border-slate-200 shrink-0 bg-slate-100`}
      />
    );
  }

  return (
    <div
      aria-label={user.name}
      className={`${SIZE_CLASSES[size]} rounded-full bg-slate-800 text-slate-50 font-display font-semibold flex items-center justify-center shrink-0 tracking-tight border border-slate-700`}
    >
      {user.initials}
    </div>
  );
}
