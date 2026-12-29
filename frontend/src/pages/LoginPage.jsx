import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import SnaplyLogo from '../components/common/SnaplyLogo';
import { HERO_PHOTOS } from '../components/landing/landingData';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'register' ? 'register' : 'login';
  const isVerified = searchParams.get('verified') === 'true';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [devLoading, setDevLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, register, devLogin } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      if (activeTab === 'login') {
        await login(email.trim(), password);
        success('Welcome back to Snaply.');
        navigate('/dashboard');
      } else {
        if (!name.trim()) {
          setError('Please enter your full name.');
          setLoading(false);
          return;
        }
        await register(name.trim(), email.trim(), password);
        success('Account created. Sign in below to continue.');
        setActiveTab('login');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDevLogin = async (emailToUse, nameToUse) => {
    setDevLoading(true);
    setError('');
    try {
      await devLogin(emailToUse, nameToUse);
      success(`Signed in as ${emailToUse}.`);
      navigate('/dashboard');
    } catch (err) {
      showError(err.message || 'Failed to sign in.');
    } finally {
      setDevLoading(false);
    }
  };

  return (
    <div
      style={{ colorScheme: 'light' }}
      className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white text-[#0F172A]"
    >
      {/* Left: Crisp Light Authentication Form */}
      <div className="lg:col-span-6 flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-9">
        <div>
          <Link to="/" className="inline-flex">
            <SnaplyLogo size="sm" forceLight />
          </Link>
        </div>

        <div className="w-full max-w-sm mx-auto py-10 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-[#0F172A]">
              {activeTab === 'login' ? 'Sign in to Snaply' : 'Create your account'}
            </h1>
            <p className="text-sm text-[#475569]">
              {activeTab === 'login'
                ? 'Access your private groups and shared photo albums.'
                : 'Start collecting full-resolution group photos in seconds.'}
            </p>
          </div>

          {isVerified && (
            <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#065F46] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Email verified. You can sign in below.</span>
            </div>
          )}

          {/* Segmented Mode Selector */}
          <div className="flex p-1 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setError('');
              }}
              className={`flex-1 h-8 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setError('');
              }}
              className={`flex-1 h-8 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {activeTab === 'register' && (
              <Input
                label="Full name"
                placeholder="Jane Doe"
                icon={User}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="!bg-white !text-[#0F172A] !border-[#CBD5E1]"
              />
            )}

            <Input
              label="Email address"
              type="email"
              placeholder="name@example.com"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="!bg-white !text-[#0F172A] !border-[#CBD5E1]"
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter password"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="!bg-white !text-[#0F172A] !border-[#CBD5E1]"
            />

            <Button
              type="submit"
              className="w-full mt-2"
              loading={loading}
              icon={ArrowRight}
              variant="primary"
              size="lg"
            >
              {activeTab === 'login' ? 'Continue' : 'Create Account'}
            </Button>
          </form>

          {/* Quick Local Preview Accounts */}
          <div className="pt-5 border-t border-[#E2E8F0] space-y-2.5">
            <p className="text-xs font-medium text-[#64748B]">
              Quick preview accounts
            </p>
            <button
              type="button"
              onClick={() => handleDevLogin('dayeshlaptop@gmail.com', 'Dayesh')}
              disabled={devLoading}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <span className="font-semibold text-[#0F172A] truncate">
                dayeshlaptop@gmail.com
              </span>
              <span className="text-[#1D72C8] font-semibold shrink-0 ml-2">
                Sign in →
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleDevLogin('rob857210@gmail.com', 'Rob')}
              disabled={devLoading}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <span className="font-semibold text-[#0F172A] truncate">
                rob857210@gmail.com
              </span>
              <span className="text-[#1D72C8] font-semibold shrink-0 ml-2">
                Sign in →
              </span>
            </button>
          </div>
        </div>

        <p className="text-xs text-[#64748B]">
          Invite-only private photo library · No ads or tracking
        </p>
      </div>

      {/* Right: Product Context Photography Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#0F172A] items-end p-10">
        <img
          src={HERO_PHOTOS.alpine.url}
          alt={HERO_PHOTOS.alpine.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/25 to-[#0F172A]/10" />
        <div className="relative z-10 max-w-md w-full rounded-2xl bg-white/95 backdrop-blur-md p-6 border border-white/60 shadow-xl space-y-3">
          <SnaplyLogo size="xs" forceLight showBadge badgeText="Original Quality" />
          <p className="text-[18px] font-bold text-[#0F172A] leading-snug tracking-[-0.02em]">
            Every photo stays sharp from camera roll to group archive.
          </p>
          <p className="text-[12.5px] font-mono text-[#475569]">
            {HERO_PHOTOS.alpine.album} · 5472 × 3648 · 11.8 MB
          </p>
        </div>
      </div>
    </div>
  );
}
