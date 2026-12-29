import { useState } from 'react';
import { motion } from 'motion/react';
import nanoLogoImg from '../assets/images/setu_nano_logo_1797428526116.jpg';

interface BrandMarkProps {
  size?: 'sm' | 'md';
}

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const [imgError, setImgError] = useState(false);
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-8 w-8 sm:h-9 sm:w-9';

  return (
    <motion.span
      whileHover={{ scale: 1.07, rotate: -2 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm border border-slate-300/90 bg-[#07090E] shadow-xs dark:border-amber-500/40 ${boxSize}`}
    >
      {!imgError ? (
        <img
          src={nanoLogoImg}
          alt=""
          aria-hidden="true"
          width={36}
          height={36}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full scale-[1.55] object-cover object-center"
        />
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-amber-500"
        >
          <path
            d="M4 16H20M6 16V8M18 16V8M6 8C8.5 11.5 10.5 13 12 13C13.5 13 15.5 11.5 18 8M6 12H18"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="square"
          />
        </svg>
      )}
    </motion.span>
  );
}
