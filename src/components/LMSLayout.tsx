import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  FileEdit,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  QrCode,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { BrandLogo } from './BrandLogo';
import { cn } from '../utils/cn';

interface LMSLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function LMSLayout({ title, subtitle, children }: LMSLayoutProps) {
  const {
    currentUser,
    isLmsUnlocked,
    pendingOrdersCount,
    logout,
    quickLoginAs,
    users,
    resetDemoData,
  } = useLMS();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  if (!currentUser) return null;

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      to: '/orders',
      label: currentUser.role === 'ADMIN' ? 'ACC Pembayaran QRIS' : 'Paket & Bayar QRIS',
      icon: QrCode,
      badge: currentUser.role === 'ADMIN' && pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    { to: '/competitions', label: 'Radar Lomba', icon: Award },
    { to: '/resources', label: 'Modul & Template', icon: BookOpen },
    {
      to: '/submissions',
      label: 'Ruang Esai & Revisi',
      icon: FileEdit,
      locked: currentUser.role === 'STUDENT' && !isLmsUnlocked,
    },
    {
      to: '/mentorship',
      label: 'Mentoring & Timeline',
      icon: CalendarClock,
      locked: currentUser.role === 'STUDENT' && !isLmsUnlocked,
    },
    {
      to: '/chat',
      label: 'Room Chat Mentor',
      icon: MessageCircle,
      locked: currentUser.role === 'STUDENT' && !isLmsUnlocked,
    },
    { to: '/profile', label: 'Profil Saya', icon: UserIcon },
  ];

  const mobileQuickNav = [
    { to: '/dashboard', label: 'Beranda', icon: LayoutDashboard },
    {
      to: '/orders',
      label: currentUser.role === 'ADMIN' ? 'ACC' : 'QRIS',
      icon: QrCode,
      badge: currentUser.role === 'ADMIN' && pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    {
      to: '/submissions',
      label: 'Esai',
      icon: FileEdit,
      locked: currentUser.role === 'STUDENT' && !isLmsUnlocked,
    },
    {
      to: '/chat',
      label: 'Chat',
      icon: MessageCircle,
      locked: currentUser.role === 'STUDENT' && !isLmsUnlocked,
    },
  ];

  const roleBadgeColor =
    currentUser.role === 'ADMIN'
      ? 'bg-rose-100 text-rose-700'
      : currentUser.role === 'MENTOR'
      ? 'bg-teal-100 text-teal-800'
      : 'bg-blue-100 text-blue-700';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Link to="/" onClick={() => setMobileOpen(false)}>
          <BrandLogo showTagline />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-xl p-1.5 text-[#52627A] hover:bg-[#F2F5FA] lg:hidden"
          aria-label="Tutup navigasi"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Status pill */}
      <div className="mx-4 mb-4 rounded-2xl border border-[#D5DFEE] bg-[#FAF8F3] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase', roleBadgeColor)}>
            {currentUser.role}
          </span>
          {currentUser.role === 'STUDENT' && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold',
                isLmsUnlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              )}
            >
              {isLmsUnlocked ? (
                <>
                  <CheckCircle2 className="h-3 w-3" /> LMS Aktif
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3" /> Terkunci
                </>
              )}
            </span>
          )}
        </div>
        <div className="mt-2 truncate font-display text-sm font-extrabold text-[#0B2358]">
          {currentUser.fullName}
        </div>
        <div className="truncate text-xs text-[#52627A]">
          {currentUser.institution || currentUser.adminDivision || currentUser.email}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all',
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-[#43536B] hover:bg-[#EBF2FF]/70 hover:text-[#0B2358]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        'h-4 w-4',
                        isActive ? 'text-white' : 'text-[#52627A] group-hover:text-[#2563EB]'
                      )}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[11px] font-extrabold',
                        isActive ? 'bg-[#F5B71A] text-[#0B2358]' : 'bg-[#F43F5E] text-white'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.locked && (
                    <Lock className={cn('h-3.5 w-3.5', isActive ? 'text-blue-100' : 'text-amber-500')} />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom links */}
      <div className="mt-4 space-y-1.5 border-t border-[#E4ECF8] p-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#52627A] transition hover:bg-[#F2F5FA] hover:text-[#0B2358]"
        >
          <Home className="h-4 w-4" />
          Kembali ke Landing Page
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Keluar Akun
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F3] text-[#0B2358]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-[#D5DFEE] bg-white lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-[#0B2358]/40 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 h-[100dvh] w-[min(18.5rem,85vw)] border-r border-[#D5DFEE] bg-white shadow-2xl lg:hidden"
            >
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#D5DFEE] bg-white/95 px-3.5 py-3 backdrop-blur-md sm:px-7 sm:py-3.5">
          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="shrink-0 rounded-xl border border-[#D5DFEE] p-2 text-[#0B2358] hover:bg-[#F2F5FA] lg:hidden cursor-pointer"
                aria-label="Buka menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-extrabold text-[#0B2358] sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-[11px] text-[#52627A] sm:text-sm">{subtitle}</p>
                )}
              </div>
            </div>

            {/* Demo Role Switcher for effortless testing of Student -> QRIS -> Admin ACC flow */}
            <div className="relative flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5DFEE] bg-[#FAF8F3] px-2.5 py-2 text-xs font-bold text-[#0B2358] transition hover:border-[#2563EB] hover:bg-[#EBF2FF] sm:gap-2 sm:px-3 cursor-pointer"
              >
                <Users className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                <span className="sm:hidden">Demo</span>
                <span className="hidden sm:inline">Ganti Peran Demo</span>
              </button>

              <AnimatePresence>
                {switcherOpen && (
                  <>
                    <div
                      onClick={() => setSwitcherOpen(false)}
                      className="fixed inset-0 z-40"
                      aria-hidden="true"
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      className="absolute top-12 right-0 z-50 w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border border-[#D5DFEE] bg-white p-3 shadow-xl"
                    >
                      <div className="mb-2 flex items-center justify-between px-1">
                        <span className="text-[11px] font-extrabold tracking-wider text-[#52627A] uppercase">
                          Coba Alur Multi-Peran
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            resetDemoData();
                            setSwitcherOpen(false);
                            navigate('/');
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" /> Reset Data
                        </button>
                      </div>
                      <div className="space-y-1">
                        {users.slice(0, 5).map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              quickLoginAs(u.id);
                              setSwitcherOpen(false);
                              navigate('/dashboard');
                            }}
                            className={cn(
                              'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer',
                              u.id === currentUser.id
                                ? 'bg-[#EBF2FF] font-bold text-[#1652D8]'
                                : 'hover:bg-[#F2F5FA] text-[#0B2358]'
                            )}
                          >
                            <div className="min-w-0">
                              <div className="truncate font-bold">{u.fullName}</div>
                              <div className="truncate text-[11px] text-[#52627A]">{u.email}</div>
                            </div>
                            <span className="ml-2 shrink-0 rounded-md bg-white px-2 py-0.5 text-[10px] font-extrabold ring-1 ring-[#D5DFEE]">
                              {u.role}
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-[#FAF8F3] px-2.5 py-2 text-[11px] text-[#52627A]">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0B7A6B]" />
                        <span>Tip: Ajukan QRIS sbg Raka, lalu pindah ke Admin untuk ACC!</span>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-3.5 pb-24 sm:p-6 sm:pb-24 lg:p-7 lg:pb-7">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Navigasi Cepat Mobile"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D5DFEE] bg-white/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(11,35,88,0.08)] backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
            {mobileQuickNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition',
                      isActive ? 'bg-[#EBF2FF] text-[#2563EB]' : 'text-[#52627A]'
                    )
                  }
                >
                  <span className="relative">
                    <Icon className="h-4 w-4" />
                    {item.badge !== undefined && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F43F5E] px-1 text-[9px] font-black text-white">
                        {item.badge}
                      </span>
                    )}
                    {item.locked && (
                      <Lock className="absolute -top-1 -right-2 h-2.5 w-2.5 text-amber-500" />
                    )}
                  </span>
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold text-[#52627A] transition active:bg-[#F2F5FA] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
