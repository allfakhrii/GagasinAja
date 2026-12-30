import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Menu, Sparkles, X } from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { BrandLogo } from './BrandLogo';
import { cn } from '../utils/cn';

const NAV_LINKS = [
  { id: 'nilai-gaga', href: '#nilai-gaga', label: '4 Nilai Gaga' },
  { id: 'paket-layanan', href: '#paket-layanan', label: 'Paket' },
  { id: 'alur-pendaftaran', href: '#alur-pendaftaran', label: 'Alur QRIS' },
  { id: 'radar-lomba', href: '#radar-lomba', label: 'Lomba' },
  { id: 'faq', href: '#faq', label: 'FAQ' },
];

interface DynamicIslandNavProps {
  selectedPackageCount?: number;
}

export function DynamicIslandNav({ selectedPackageCount = 0 }: DynamicIslandNavProps) {
  const { currentUser } = useLMS();
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [glare, setGlare] = useState({ x: 50, y: 0, active: false });

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 56);

      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180) {
            current = link.id;
          }
        }
      }
      if (y < 260) current = '';
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMouseMove: React.MouseEventHandler<HTMLElement> = (e) => {
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setGlare({ x, y, active: true });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-2.5 z-50 flex justify-center px-2.5 sm:top-4 sm:px-6">
      <motion.nav
        ref={navRef}
        layout
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setGlare((g) => ({ ...g, active: false }))}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        className={cn(
          'pointer-events-auto relative overflow-hidden text-[#0B2358] transition-all duration-300',
          mobileExpanded ? 'w-full max-w-md rounded-[26px] sm:rounded-[30px]' : 'rounded-full',
          scrolled
            ? 'liquid-glass-island-scrolled w-full max-w-[820px]'
            : 'liquid-glass-island w-full max-w-[1040px]'
        )}
        aria-label="Navigasi Utama Gagasin.Aja"
      >
        {/* Top optical specular glass rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0 h-[44%] rounded-full bg-gradient-to-b from-white/75 via-white/20 to-transparent"
        />

        {/* Interactive liquid cursor glare refraction */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: glare.active ? 1 : 0,
            background: `radial-gradient(240px circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.75) 0%, rgba(37,99,235,0.09) 42%, transparent 72%)`,
          }}
        />

        {/* Top Row */}
        <div
          className={cn(
            'relative z-10 flex items-center justify-between gap-1.5 sm:gap-2 transition-all duration-300',
            scrolled ? 'px-3 py-1.5 sm:px-4 sm:py-2' : 'px-3 py-2 sm:px-5 sm:py-2.5'
          )}
        >
          {/* Left: Brand Pill */}
          <div className="flex min-w-0 shrink items-center gap-1.5 sm:gap-2">
            <Link
              to="/"
              onClick={() => {
                setMobileExpanded(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex shrink-0 items-center"
            >
              <BrandLogo showTagline={false} className="origin-left scale-[0.82] sm:scale-90" />
            </Link>
            {scrolled && selectedPackageCount > 0 && (
              <motion.a
                href="#paket-layanan"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="hidden items-center gap-1 rounded-full bg-[#F5B71A]/90 px-2.5 py-0.5 text-[10px] font-black text-[#0B2358] shadow-[inset_0_1px_1px_rgba(255,255,255,0.75)] backdrop-blur-md sm:inline-flex"
              >
                <Sparkles className="h-3 w-3" />
                {selectedPackageCount} Paket
              </motion.a>
            )}
          </div>

          {/* Center: Desktop Links with Liquid Glass Active Pill */}
          <div className="hidden items-center gap-0.5 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  className={cn(
                    'relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors',
                    isActive
                      ? 'text-white'
                      : 'text-[#0B2358]/80 hover:bg-white/45 hover:text-[#2563EB]'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="island-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_4px_12px_rgba(37,99,235,0.3)]"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}
          </div>

          {/* Right: Glass Auth Buttons + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-1.5">
            {currentUser ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#1652D8] to-[#0B2358] px-3 py-2 text-[11px] font-extrabold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_6px_16px_rgba(11,35,88,0.22)] transition hover:brightness-110 sm:px-4 sm:text-xs"
              >
                Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden rounded-full border border-white/75 bg-white/45 px-3.5 py-2 text-xs font-bold text-[#0B2358] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-md transition hover:bg-white/75 hover:text-[#2563EB] sm:inline-block"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] px-3 py-2 text-[11px] font-extrabold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_6px_16px_rgba(37,99,235,0.28)] transition hover:brightness-110 sm:gap-1.5 sm:px-4 sm:text-xs"
                >
                  Daftar
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileExpanded((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/75 bg-white/50 text-[#0B2358] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-md transition hover:bg-white/80 md:hidden cursor-pointer"
              aria-label={mobileExpanded ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            >
              {mobileExpanded ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Dynamic Island Expanded Panel (Mobile) */}
        <AnimatePresence>
          {mobileExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 border-t border-white/55 px-3.5 pb-4 pt-3 md:hidden"
            >
              <div className="grid grid-cols-2 gap-2">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={() => setMobileExpanded(false)}
                    className={cn(
                      'rounded-2xl border px-3 py-2.5 text-center text-xs font-extrabold backdrop-blur-md transition',
                      activeSection === link.id
                        ? 'border-[#2563EB]/30 bg-[#2563EB] text-white shadow-sm'
                        : 'border-white/70 bg-white/55 text-[#0B2358] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] hover:bg-white/80 hover:text-[#2563EB]'
                    )}
                  >
                    {link.label}
                  </a>
                ))}
                {!currentUser && (
                  <Link
                    to="/login"
                    onClick={() => setMobileExpanded(false)}
                    className="rounded-2xl border border-[#2563EB]/25 bg-[#2563EB]/12 px-3 py-2.5 text-center text-xs font-extrabold text-[#1652D8] backdrop-blur-md"
                  >
                    Masuk Akun
                  </Link>
                )}
              </div>
              {selectedPackageCount > 0 && (
                <a
                  href="#paket-layanan"
                  onClick={() => setMobileExpanded(false)}
                  className="mt-2.5 flex items-center justify-center gap-1.5 rounded-2xl bg-[#F5B71A]/90 px-3 py-2 text-xs font-black text-[#0B2358]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {selectedPackageCount} Paket Dipilih — Lihat Estimasi
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Bottom Prismatic Scroll Progress Line */}
        {scrolled && (
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
            className="relative z-10 h-[2.5px] w-full bg-gradient-to-r from-[#2563EB] via-[#14B8A6] to-[#F5B71A]"
          />
        )}
      </motion.nav>
    </div>
  );
}
