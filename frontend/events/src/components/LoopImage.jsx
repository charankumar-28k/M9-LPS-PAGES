import { useEffect, useState } from 'react';

export default function LoopImage({ images = [], alt = '', aspectRatio = '16/10' }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    if (images.length <= 1) return;
    const id = setInterval(() => {
      setIndex(prev => (prev + 1) % images.length);
    }, 2600);
    return () => clearInterval(id);
  }, [images]);

  if (!images || images.length === 0) return null;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio,
        borderRadius: 8,
        overflow: 'hidden',
        background: '#F9FAFB',
        border: '1px solid #F3F4F6',
      }}
    >
      {images.map((src, i) => {
        const active = i === index;
        return (
          <img
            key={src}
            src={src}
            alt={alt}
            loading="lazy"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 25%',
              opacity: active ? 1 : 0,
              transform: active ? 'scale(1.04)' : 'scale(1)',
              transition: 'opacity 700ms ease, transform 2600ms ease-out',
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {images.length > 1 && (
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 8px',
            borderRadius: 999,
            background: 'rgba(17, 24, 39, 0.42)',
            backdropFilter: 'blur(6px)',
            zIndex: 2,
          }}
        >
          {images.map((_, i) => (
            <span
              key={i}
              style={{
                width: i === index ? 14 : 6,
                height: 6,
                borderRadius: 999,
                background: i === index ? '#FFFFFF' : 'rgba(255, 255, 255, 0.5)',
                transition: 'width 300ms ease, background 300ms ease',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
