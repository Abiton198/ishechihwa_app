import React from 'react';
import { Lock } from 'lucide-react';
import { SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  unreadCount: number;
  onOpenAdmin: () => void;
}

/**
 * Footer with clickable links to all artist social media streams and the
 * Artist Admin Portal trigger link at the bottom.
 */
export const Footer: React.FC<FooterProps> = ({ settings, unreadCount, onOpenAdmin }) => {
  const socials = [
    { label: 'YouTube', href: settings.socialLinks.youtube },
    { label: 'Instagram', href: settings.socialLinks.instagram },
    { label: 'Facebook', href: settings.socialLinks.facebook },
    { label: 'TikTok', href: settings.socialLinks.tiktok },
    { label: 'Spotify', href: settings.socialLinks.spotify }
  ];

  return (
    <footer
      id="social"
      className="border-t border-[#D4AF37]/20 bg-white dark:bg-[#080808] py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto flex flex-col items-center text-center gap-6">
        <div>
          <p className="font-serif text-xl font-bold text-[#B59024] dark:text-[#D4AF37]">
            {settings.heroTitle}
          </p>
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-500 mt-1">
            {settings.heroSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {socials.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full border border-[#D4AF37]/30 hover:border-[#D4AF37] hover:bg-[#D4AF37]/10 text-xs font-medium transition"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="w-full pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>&copy; {new Date().getFullYear()} Ishe Chihwa. All rights reserved.</p>

          <button
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-neutral-500 hover:text-[#D4AF37] transition"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Artist Admin Portal</span>
            {unreadCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#D4AF37] text-black font-bold text-[10px]">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
};
