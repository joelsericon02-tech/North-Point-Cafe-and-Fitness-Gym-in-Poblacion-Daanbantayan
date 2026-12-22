import { useState } from 'react';
import { Coffee, Dumbbell } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: 'gym' | 'cafe';
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'gym',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E7E9E6] text-[#1E4D3B] ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackIcon === 'cafe' ? (
          <Coffee className="h-7 w-7 opacity-60" strokeWidth={1.5} />
        ) : (
          <Dumbbell className="h-7 w-7 opacity-60" strokeWidth={1.5} />
        )}
        {fallbackLabel && (
          <span className="mt-2 text-xs font-medium tracking-wide text-[#525B58]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
