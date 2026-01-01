'use client';

import Image from 'next/image';
import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  priority?: boolean;
  fill?: boolean;
}

export default function ProductImage({ src, alt, priority = false, fill = true }: ProductImageProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="relative w-full h-full overflow-hidden bg-gray-100">
      <Image
        src={src}
        alt={alt}
        fill={fill}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        priority={priority}
        quality={85}
        className={`
          object-cover duration-700 ease-in-out
          ${isLoading ? 'scale-105 blur-lg grayscale' : 'scale-100 blur-0 grayscale-0'}
        `}
        onLoad={() => setIsLoading(false)}
      />
    </div>
  );
}
