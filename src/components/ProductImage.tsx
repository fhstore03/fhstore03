import React, { useEffect, useState } from 'react';
import { BedDouble, Blocks, ChefHat, Coffee, Shirt, ShoppingBag } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  category?: string;
  className?: string;
}

function getCategoryIcon(category?: string) {
  const lower = (category || '').toLocaleLowerCase('tr-TR');
  if (lower.includes('mutfak') || lower.includes('bıçak')) {
    return ChefHat;
  }
  if (lower.includes('giyim') || lower.includes('aksesuar')) {
    return Shirt;
  }
  if (lower.includes('tekstil')) {
    return BedDouble;
  }
  if (lower.includes('oyuncak')) {
    return Blocks;
  }
  if (lower.includes('züccaciye')) {
    return Coffee;
  }
  return ShoppingBag;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  category,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    const Icon = getCategoryIcon(category);
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-[#EFECE4] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#DCD6C8] bg-[#F8F6F1] text-[#242E34]">
          <Icon className="h-6 w-6 stroke-[1.6]" aria-hidden="true" />
        </div>
        {category && (
          <span className="mt-3 text-[11px] font-semibold tracking-wider text-[#A8623B] uppercase">
            {category}
          </span>
        )}
        <span className="mt-1 line-clamp-2 max-w-[200px] text-xs font-medium text-[#4B5358]">
          {alt}
        </span>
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
      loading="lazy"
    />
  );
};
