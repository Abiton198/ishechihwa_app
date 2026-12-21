import React from 'react';
import { Moon, Sun, Calendar, Ticket } from 'lucide-react';
import { RotatingLogo } from './RotatingLogo';
import { ThemeMode } from '../types';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenBooking: () => void;
  logoOne: string;
  logoTwo: string;
}

/**
 * Sticky glassmorphic top navigation bar containing the rotating dual-image logo,
 * quick navigation links, dark/light theme switch, and primary booking CTA.
 */
export const Navbar: React.FC<NavbarProps> = ({
  theme,
  onToggleTheme,
  onOpenBooking,
  logoOne,
  logoTwo
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D4AF37]/20 bg-[#FAF8F4]/85 dark:bg-[#0A0A0A]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-3 group">
          <RotatingLogo imageOne={logoOne} imageTwo={logoTwo} sizeClass="w-12 h-12" />
          <div className="leading-tight">
            <p className="font-serif text-lg sm:text-xl font-bold tracking-wide text-[#B59024] dark:text-[#D4AF37]">
              Ishe Chihwa
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-600 dark:text-neutral-400">
              Mambo Militias The Poet
            </p>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <a href="#videos" className="hover:text-[#D4AF37] transition-colors">
            Performances
          </a>
          <a href="#events" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-[#D4AF37]" />
            Events & Tickets
          </a>
          <a href="#social" className="hover:text-[#D4AF37] transition-colors">
            Connect
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleTheme}
            aria-label="Toggle dark and light mode"
            className="p-2.5 rounded-full border border-[#D4AF37]/30 hover:border-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#D4AF37]" />
            ) : (
              <Moon className="w-4 h-4 text-[#B59024]" />
            )}
          </button>

          <button
            onClick={onOpenBooking}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B59024] text-black font-semibold text-sm hover:brightness-110 transition-all shadow-md shadow-[#D4AF37]/20"
          >
            <Calendar className="w-4 h-4" />
            <span className="hidden sm:inline">Book Artist</span>
            <span className="sm:hidden">Book</span>
          </button>
        </div>
      </div>
    </header>
  );
};
