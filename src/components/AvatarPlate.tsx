import { useState } from 'react';

interface AvatarPlateProps {
  name: string;
  image?: string;
  tone?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AvatarPlate({
  name,
  image,
  tone = '#204073',
  size = 'md',
  className = '',
}: AvatarPlateProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'lg'
        ? 'w-16 h-16 text-xl'
        : 'w-11 h-11 text-sm';

  if (image && !imgFailed) {
    return (
      <div
        className={`${dims} relative shrink-0 overflow-hidden rounded-[2px] border border-line-soft bg-sub ${className}`}
      >
        <img
          src={image}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: tone }}
      className={`${dims} font-display relative flex shrink-0 select-none items-center justify-center rounded-[2px] border border-white/10 font-semibold tracking-tight text-[#F2F4F8] ${className}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}
