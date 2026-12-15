import React, { useState } from 'react';

function getInitials(name) {
  const parts = String(name || 'Customer')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CustomerAvatar({
  src,
  name,
  sizeClass = 'w-10 h-10',
  textSizeClass = 'text-label-md',
  className = '',
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!src || imgFailed) {
    return (
      <div
        role="img"
        aria-label={name || 'Customer avatar'}
        className={`${sizeClass} rounded-full bg-accent-tint text-on-accent-tint border border-accent/35 flex items-center justify-center font-semibold tracking-wide select-none shrink-0 ${textSizeClass} ${className}`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name || 'Customer avatar'}
      onError={() => setImgFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-border-beige shrink-0 ${className}`}
    />
  );
}
