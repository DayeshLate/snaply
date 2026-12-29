import React from 'react';
import { Link } from 'react-router-dom';
import SnaplyLogo from '../common/SnaplyLogo';

export default function LandingFooter() {
  return (
    <footer className="w-full bg-[#FFFFFF] text-[#0F172A] border-t border-[#E2E8F0] py-14 px-6 md:px-10">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="flex flex-col gap-2">
          <SnaplyLogo size="sm" showWordmark={true} forceLight={true} />
          <p className="text-[13px] text-[#64748B]">
            Private collaborative photo albums at original resolution.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[14px] font-medium text-[#475569]">
          <a href="#features" className="hover:text-[#0F172A] transition-colors">
            Features
          </a>
          <a href="#quality" className="hover:text-[#0F172A] transition-colors">
            Quality
          </a>
          <a href="#albums" className="hover:text-[#0F172A] transition-colors">
            Albums
          </a>
          <a href="#app" className="hover:text-[#0F172A] transition-colors">
            App
          </a>
          <Link to="/login" className="hover:text-[#1D72C8] transition-colors">
            Sign in
          </Link>
        </nav>

        <p className="text-[13px] text-[#94A3B8]">
          © {new Date().getFullYear()} Snaply
        </p>
      </div>
    </footer>
  );
}
