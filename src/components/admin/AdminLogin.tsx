import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Moon, Sun } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { Grainient } from '../Grainient';
import { useSiteStore } from '../../store/siteStore';

interface AdminLoginProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBackToSite: () => void;
}

export function AdminLogin({
  theme,
  onToggleTheme,
  onBackToSite,
}: AdminLoginProps) {
  const { signIn } = useSiteStore();
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await signIn(email, passcode);
      if (!res.ok) {
        setError(res.error ?? 'Unable to sign in.');
        return;
      }
      setError('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F4EFE5] dark:bg-[#0D0B0A] text-[#1A1A1A] dark:text-[#F4EFE5] grid grid-cols-1 lg:grid-cols-12 transition-colors duration-300">
      {/* Left Architectural Brand Stage (Desktop) */}
      <section className="relative hidden lg:flex lg:col-span-7 xl:col-span-7 overflow-hidden bg-[#0E0B09] text-[#F4EFE5] flex-col justify-between p-12 xl:p-16">
        {/* Live animated Grainient backdrop matching the homepage hero */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Grainient
            colors={['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa']}
            angle={165}
            flow={0.55}
            silk={0.4}
            grainAmount={0.07}
            stir={1.6}
          />
          <img
            src="/assets/bella/exec_suite_warm.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-28 mix-blend-luminosity scale-[1.03]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(155deg, rgba(12, 9, 8, 0.72) 0%, rgba(12, 9, 8, 0.34) 48%, rgba(12, 9, 8, 0.86) 100%)',
            }}
          />
        </div>

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBackToSite}
            className="group inline-flex items-center gap-2.5 font-geo text-[11px] font-medium tracking-[0.22em] uppercase text-[#F4EFE5]/80 hover:text-[#F4EFE5] transition-colors cursor-pointer"
          >
            <ArrowLeft
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
              strokeWidth={1.8}
            />
            <span>Back to Website</span>
          </button>

          <div className="inline-flex items-center gap-2.5">
            <BrandMark className="w-6 h-6 shrink-0" tone="orange" />
            <span className="font-geo text-xs font-semibold tracking-[0.28em]">
              BOLD
            </span>
          </div>
        </div>

        {/* Editorial Center Statement */}
        <div className="relative z-10 max-w-xl space-y-6 my-auto py-12">
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-10 bg-[#EA5B0C]" aria-hidden="true" />
            <span className="font-geo text-[11px] font-medium tracking-[0.32em] uppercase text-[#F2813C]">
              Studio Console
            </span>
          </div>

          <h2 className="font-hero text-[clamp(2.4rem,4.2vw,4.1rem)] font-black leading-[0.98] tracking-[-0.03em] text-[#F4EFE5]">
            The Art of
            <br />
            Bold Living.
          </h2>

          <p className="font-geo text-base leading-relaxed text-[#F4EFE5]/78 max-w-md">
            Curate the showroom collection, update Five Rooms of Form, manage catalogues, and review client quote requests from one calm workspace.
          </p>
        </div>

        {/* Grounded Bottom Metadata */}
        <div className="relative z-10 flex items-center justify-between gap-6 border-t border-[#F4EFE5]/15 pt-6 font-geo text-[11px] tracking-[0.2em] uppercase text-[#F4EFE5]/58">
          <span>Addis Ababa · Ethiopia</span>
          <span className="tabular-nums">Edition 2027</span>
        </div>
      </section>

      {/* Right Sign-In Panel */}
      <section className="relative lg:col-span-5 xl:col-span-5 flex flex-col justify-between min-h-screen lg:min-h-0 px-5 sm:px-10 lg:px-12 xl:px-16 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-10 bg-[#F4EFE5] dark:bg-[#110F0E]">
        {/* Mobile subtle ambient top glow */}
        <div
          className="pointer-events-none lg:hidden absolute inset-x-0 top-0 h-56 opacity-40 dark:opacity-55"
          style={{
            background:
              'radial-gradient(ellipse 90% 100% at 50% -20%, rgba(234, 91, 12, 0.45) 0%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        {/* Top Utility Row */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSite}
            className="lg:hidden inline-flex h-11 items-center gap-2 pr-2 font-geo text-[11px] font-medium tracking-[0.18em] uppercase text-[#544B43] dark:text-[#C5BAA8] hover:text-[#EA5B0C] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Website</span>
          </button>

          <div className="hidden lg:flex items-center gap-2 font-geo text-[11px] tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8]">
            <Lock className="w-3.5 h-3.5 text-[#EA5B0C]" strokeWidth={1.8} />
            <span>Private Access</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/18 hover:border-[#EA5B0C] hover:text-[#EA5B0C] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.75} />
            )}
          </button>
        </div>

        {/* Form Container */}
        <div className="relative z-10 w-full max-w-sm mx-auto my-auto py-8 sm:py-12">
          {/* Mobile Brand Lockup */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <BrandMark className="w-8 h-8 shrink-0" tone="orange" />
            <div>
              <p className="font-geo text-xs font-semibold tracking-[0.28em] uppercase">
                BOLD Furniture
              </p>
              <p className="font-geo text-[11px] text-[#544B43] dark:text-[#C5BAA8]">
                Studio Console
              </p>
            </div>
          </div>

          <p className="font-geo text-[10px] font-medium tracking-[0.28em] uppercase text-[#6B2208] dark:text-[#F2813C]">
            Authorized Team Only
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-[34px] font-normal leading-tight tracking-[-0.02em]">
            Sign in
          </h1>
          <p className="mt-2.5 font-geo text-sm leading-relaxed text-[#544B43] dark:text-[#C5BAA8]">
            Enter your studio email and passcode to access the dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-geo text-[10px] font-medium tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-2"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="name@boldfurniture.et"
                autoComplete="username"
                className="w-full h-12 px-4 bg-[#FFFFFF] dark:bg-[#191614] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm text-[#1A1A1A] dark:text-[#F4EFE5] placeholder:text-[#544B43]/50 dark:placeholder:text-[#C5BAA8]/40 focus:outline-none focus:border-[#EA5B0C] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="admin-passcode"
                className="block font-geo text-[10px] font-medium tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-2"
              >
                Passcode
              </label>
              <div className="relative">
                <input
                  id="admin-passcode"
                  type={showPasscode ? 'text' : 'password'}
                  required
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your passcode"
                  autoComplete="current-password"
                  className="w-full h-12 pl-4 pr-12 bg-[#FFFFFF] dark:bg-[#191614] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm text-[#1A1A1A] dark:text-[#F4EFE5] placeholder:text-[#544B43]/50 dark:placeholder:text-[#C5BAA8]/40 focus:outline-none focus:border-[#EA5B0C] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-0 top-0 h-12 w-11 inline-flex items-center justify-center text-[#544B43] dark:text-[#C5BAA8] hover:text-[#EA5B0C] transition-colors cursor-pointer"
                >
                  {showPasscode ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="border border-[#DC2626]/30 bg-[#DC2626]/8 px-3.5 py-2.5 font-geo text-xs text-[#DC2626]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="group w-full h-12 inline-flex items-center justify-center gap-2.5 bg-[#EA5B0C] hover:bg-[#6B2208] disabled:opacity-65 text-[#FFFFFF] font-geo text-xs font-semibold tracking-[0.22em] uppercase transition-colors duration-200 cursor-pointer disabled:cursor-wait"
            >
              <span>{submitting ? 'Signing in...' : 'Enter Dashboard'}</span>
              {!submitting && (
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              )}
            </button>
          </form>
        </div>

        {/* Minimal Footer */}
        <div className="relative z-10 flex items-center justify-between gap-4 border-t border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 pt-5 font-geo text-[11px] text-[#544B43]/80 dark:text-[#C5BAA8]/65">
          <span>© {new Date().getFullYear()} BOLD Furniture</span>
          <span className="truncate">Studio Admin</span>
        </div>
      </section>
    </div>
  );
}
