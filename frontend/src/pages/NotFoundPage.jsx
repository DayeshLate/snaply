import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import Button from '../components/common/Button';
import SnaplyLogo from '../components/common/SnaplyLogo';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col justify-center items-center px-6 text-center transition-colors">
      <div className="max-w-md w-full space-y-6">
        <div className="flex justify-center">
          <SnaplyLogo size="md" showWordmark={false} />
        </div>
        <div className="space-y-2">
          <p className="text-[12px] font-mono uppercase tracking-[0.08em] text-[#1D72C8] dark:text-[#38BDF8] font-semibold">
            Error 404
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.03em]">
            Page not found
          </h1>
          <p className="text-[15px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            The page or album you are looking for doesn’t exist, has been moved, or requires group access.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/dashboard" className="w-full sm:w-auto">
            <Button className="w-full flex items-center justify-center gap-2">
              <Home className="w-4 h-4" />
              <span>Go to overview</span>
            </Button>
          </Link>
          <Link to="/" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              <span>Back home</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
