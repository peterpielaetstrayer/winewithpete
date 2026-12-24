'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMenuOpen]);

  const linkClass = isHome
    ? 'text-white/95 hover:text-white'
    : 'text-[#211d19]/75 hover:text-[#9c3d24]';

  const focusClass = isHome
    ? 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
    : 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9c3d24]';

  return (
    <header
      className={`${isHome ? 'absolute inset-x-0 top-0 border-white/15 bg-black/60 text-white' : 'relative border-black/10 bg-[#f4efe7] text-[#211d19]'} z-50 border-b`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 md:px-12 lg:px-16">
        <Link
          href="/"
          className={`font-serif text-xl font-semibold tracking-[0.02em] ${focusClass}`}
          aria-label="Wine With Pete home"
        >
          Wine With Pete
        </Link>

        <nav className="hidden items-center gap-5 md:flex lg:gap-6" aria-label="Primary navigation">
          <Link href="/gather" className={`text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${linkClass} ${focusClass}`}>
            Gather
          </Link>
          <Link href="/journal" className={`text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${linkClass} ${focusClass}`}>
            Journal
          </Link>
          <Link href="/explore" aria-current={pathname === '/explore' ? 'page' : undefined} className={`text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${linkClass} ${focusClass}`}>
            Explore
          </Link>
          <Link href="/about" className={`text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${linkClass} ${focusClass}`}>
            About
          </Link>
          <Link
            href="/join"
            className={`border-b pb-1 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${isHome ? 'border-[#ffd4b6] text-[#ffd4b6] hover:text-white' : 'border-[#9c3d24] text-[#9c3d24] hover:text-[#6f2819]'} ${focusClass}`}
          >
            Join the Founding Table<span className="hidden lg:inline"> · Free email</span>
          </Link>
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          className={`flex h-11 w-11 items-center justify-center md:hidden ${focusClass}`}
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          <span className="sr-only">Menu</span>
          <span className="relative block h-4 w-6">
            <span className={`absolute left-0 top-0 h-px w-6 bg-current transition-transform ${isMenuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
            <span className={`absolute left-0 top-[7px] h-px w-6 bg-current transition-opacity ${isMenuOpen ? 'opacity-0' : ''}`} />
            <span className={`absolute left-0 top-[14px] h-px w-6 bg-current transition-transform ${isMenuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
          </span>
        </button>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-navigation"
          ref={menuRef}
          className="absolute inset-x-0 top-[72px] border-b border-black/10 bg-[#f4efe7] px-5 py-8 text-[#211d19] shadow-[0_20px_50px_rgba(0,0,0,.12)] sm:px-8 md:hidden"
        >
          <nav className="mx-auto flex max-w-7xl flex-col" aria-label="Mobile navigation">
            <Link href="/gather" className="border-b border-black/10 py-4 font-serif text-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c3d24]" onClick={() => setIsMenuOpen(false)}>
              Gather
            </Link>
            <Link href="/journal" className="border-b border-black/10 py-4 font-serif text-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c3d24]" onClick={() => setIsMenuOpen(false)}>
              Journal
            </Link>
            <Link href="/explore" aria-current={pathname === '/explore' ? 'page' : undefined} className="border-b border-black/10 py-4 font-serif text-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c3d24]" onClick={() => setIsMenuOpen(false)}>
              Explore
            </Link>
            <Link href="/about" className="border-b border-black/10 py-4 font-serif text-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c3d24]" onClick={() => setIsMenuOpen(false)}>
              About
            </Link>
            <Link href="/join" className="mt-3 inline-flex min-h-12 items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#9c3d24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c3d24]" onClick={() => setIsMenuOpen(false)}>
              <span>Join the Founding Table <span className="block text-sm font-normal normal-case tracking-normal">Free email</span></span>
              <span aria-hidden="true">→</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
