import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Play, Sparkles } from 'lucide-react';
import { RotatingLogo } from './RotatingLogo';
import { SiteSettings } from '../types';

interface HeroProps {
  settings: SiteSettings;
  logoOne: string;
  logoTwo: string;
  onOpenBooking: () => void;
}

/**
 * Classy hero section displaying the dynamic featured banner, large rotating artist emblem,
 * editable title/tagline (controlled live from the Admin Portal), and main CTAs.
 */
export const Hero: React.FC<HeroProps> = ({ settings, logoOne, logoTwo, onOpenBooking }) => {
  return (
    <section
      id="top"
      className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#D4AF37]/15"
    >
      {/* Subtle gold radial aura */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.14),_transparent_55%)]" />

      <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7 text-center lg:text-left"
        >
          {settings.featuredBanner && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#B59024] dark:text-[#F3D27A] text-xs font-medium tracking-wider uppercase mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{settings.featuredBanner}</span>
            </div>
          )}

          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight leading-tight">
            <span className="bg-gradient-to-r from-[#B59024] via-[#D4AF37] to-[#8F6F16] dark:from-[#F3D27A] dark:via-[#D4AF37] dark:to-[#B59024] bg-clip-text text-transparent">
              {settings.heroTitle}
            </span>
          </h1>

          <p className="mt-2 text-lg sm:text-2xl font-serif italic text-neutral-700 dark:text-neutral-300">
            {settings.heroSubtitle}
          </p>

          <p className="mt-6 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
            {settings.heroTagline}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <button
              onClick={onOpenBooking}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B59024] text-black font-semibold hover:brightness-110 transition shadow-lg shadow-[#D4AF37]/20"
            >
              <Calendar className="w-5 h-5" />
              Check Dates & Book
            </button>

            <a
              href="#videos"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-[#D4AF37]/50 text-[#B59024] dark:text-[#F3D27A] hover:bg-[#D4AF37]/10 transition font-medium"
            >
              <Play className="w-4 h-4 fill-current" />
              Watch Performances
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-5 flex justify-center"
        >
          <div className="relative p-3 rounded-full border border-[#D4AF37]/30 bg-gradient-to-b from-[#D4AF37]/15 to-transparent">
            <RotatingLogo
              imageOne={logoOne}
              imageTwo={logoTwo}
              intervalMs={5000}
              sizeClass="w-60 h-60 sm:w-72 sm:h-72"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
