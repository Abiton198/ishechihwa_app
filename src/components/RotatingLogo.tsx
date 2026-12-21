import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface RotatingLogoProps {
  /** Primary image source (defaults to /assets/milton1.jpg) */
  imageOne: string;
  /** Secondary image source (defaults to /assets/milton2.jpg) */
  imageTwo: string;
  /** Rotation interval in milliseconds */
  intervalMs?: number;
  /** Diameter utility class */
  sizeClass?: string;
}

/**
 * Circular emblem logo that smoothly rotates/crossfades between the two artist images.
 * Styled with an obsidian background and brushed gold border to match the artist's brand.
 */
export const RotatingLogo: React.FC<RotatingLogoProps> = ({
  imageOne,
  imageTwo,
  intervalMs = 4500,
  sizeClass = 'w-12 h-12'
}) => {
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);
  const images = [imageOne, imageTwo];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev === 0 ? 1 : 0));
    }, intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return (
    <div
      className={`relative ${sizeClass} rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-[0_0_18px_rgba(212,175,55,0.35)] bg-black flex items-center justify-center shrink-0`}
      title="Ishe Chihwa - Mambo Militias The Poet"
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={activeIndex}
          src={images[activeIndex]}
          alt={activeIndex === 0 ? 'Ishe Chihwa Emblem' : 'Mambo Militias The Poet Emblem'}
          initial={{ opacity: 0, rotateY: -90, scale: 0.9 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
          exit={{ opacity: 0, rotateY: 90, scale: 0.9 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Graceful fallback badge if user hasn't placed images in public/assets/ yet
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      </AnimatePresence>
      <span className="sr-only">Ishe Chihwa Logo</span>
    </div>
  );
};
