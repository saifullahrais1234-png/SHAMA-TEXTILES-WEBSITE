import { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../utils/format.ts';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveAssetUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (!resolved || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4EFE6] via-[#E9E0D2] to-[#DDD0BA] text-[#0F1E3A]/60 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="34"
          height="34"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-2 opacity-60"
        >
          <path d="M18 4L32 18L18 32L4 18L18 4Z" stroke="#9C7C3C" strokeWidth="1.4" />
          <path d="M11 18L18 11L25 18L18 25L11 18Z" stroke="#0F1E3A" strokeWidth="1" />
        </svg>
        {fallbackLabel ? (
          <span className="font-serif text-base text-[#0F1E3A]/75">{fallbackLabel}</span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
