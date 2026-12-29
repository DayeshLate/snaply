import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import SnaplyLogo from '../common/SnaplyLogo';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Quality', href: '#quality' },
  { label: 'Albums', href: '#albums' },
  { label: 'App', href: '#app' },
];

export default function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 56);

      if (currentY <= 80) {
        setHidden(false);
        lastScrollY.current = currentY;
        return;
      }

      const delta = currentY - lastScrollY.current;
      if (Math.abs(delta) > 8) {
        setHidden(delta > 0);
        lastScrollY.current = currentY;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHidden = hidden && !mobileOpen;

  const linkClass = scrolled
    ? 'text-[#334155] hover:text-[#0F172A]'
    : 'text-white/85 hover:text-white';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ease-out ${
        isHidden ? '-translate-y-full' : 'translate-y-0'
      } ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 flex items-center justify-between gap-6">
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap focus:outline-none"
          aria-label="Snaply home"
        >
          <SnaplyLogo size="sm" showWordmark={false} forceLight={true} />
          <span
            className={`text-[18px] font-bold tracking-[-0.03em] leading-none transition-colors duration-300 ${
              scrolled ? 'text-[#0F172A]' : 'text-white'
            }`}
          >
            Snaply
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${linkClass}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-5 shrink-0">
          <Link
            to="/login"
            className={`text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${linkClass}`}
          >
            Sign in
          </Link>
          <Link
            to="/login"
            className={`inline-flex items-center justify-center rounded-full px-5 py-2 text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
              scrolled
                ? 'bg-[#1D72C8] text-white hover:bg-[#155FA8]'
                : 'bg-white text-[#0F172A] hover:bg-[#F1F5F9]'
            }`}
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
            scrolled
              ? 'text-[#0F172A] hover:bg-[#F1F5F9]'
              : 'text-white hover:bg-white/10'
          }`}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#E2E8F0] px-6 py-5 mt-2 shadow-lg">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-[16px] font-medium text-[#0F172A] py-1"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-3">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-[15px] font-medium text-[#334155] py-1"
              >
                Sign in
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-full bg-[#1D72C8] text-white px-5 py-2.5 text-[15px] font-semibold"
              >
                Get started
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
