import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sprout,
  Globe,
  Menu,
  X,
  LayoutDashboard,
  Search,
  ClipboardCheck,
  Bot,
  BookmarkCheck,
  User,
  ShieldCheck,
  LogOut,
  LogIn,
  Settings,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { lang, toggleLanguage, t } = useLanguage();
  const { user, profile, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold transition-all ${
      isActive
        ? 'bg-[#0f3d24] text-white shadow-sm'
        : 'text-stone-600 hover:bg-emerald-950/5 hover:text-[#0f3d24]'
    }`;

  const authLinks = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/schemes', label: t('nav.schemes'), icon: Search },
    { to: '/checklist', label: t('nav.checklist'), icon: ClipboardCheck },
    { to: '/assistant', label: t('nav.assistant'), icon: Bot },
    { to: '/saved', label: t('nav.saved'), icon: BookmarkCheck },
  ];

  const initials = (profile?.fullName || 'F')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 bg-[#f8f7f2]/85 backdrop-blur-xl border-b border-stone-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <Link
            to={user && profile?.profileCompleted ? '/dashboard' : '/'}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#072314] to-[#165b36] text-yellow-300 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="font-display font-extrabold text-[#072314] text-base sm:text-lg tracking-tight block">
                {t('appName')}
              </span>
              <span className="text-[11px] font-medium text-stone-500 hidden sm:block">
                {t('tagline')}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/80 border border-stone-200/80 rounded-full p-1 shadow-[0_2px_10px_rgba(15,61,36,0.03)]">
            {!user ? (
              <>
                <NavLink to="/" className={navLinkClass}>
                  {t('nav.home')}
                </NavLink>
                <NavLink to="/schemes" className={navLinkClass}>
                  <Search className="w-4 h-4" />
                  {t('nav.schemes')}
                </NavLink>
              </>
            ) : (
              <>
                {authLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink key={item.to} to={item.to} className={navLinkClass}>
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
                {isAdmin && (
                  <NavLink to="/admin" className={navLinkClass}>
                    <ShieldCheck className="w-4 h-4" />
                    {t('nav.admin')}
                  </NavLink>
                )}
              </>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language between English and Telugu"
              className="btn-press inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-emerald-900/15 bg-white hover:bg-emerald-50 text-[#0f3d24] text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700" />
              <span>{lang === 'en' ? 'తెలుగు' : 'English'}</span>
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-1.5 pl-1">
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white border border-stone-200/80 hover:border-emerald-300 text-sm font-semibold text-stone-800 shadow-xs transition-colors"
                  title={t('nav.profile')}
                >
                  <span className="w-7 h-7 rounded-full bg-emerald-900 text-yellow-300 text-xs font-extrabold flex items-center justify-center">
                    {initials}
                  </span>
                  <span className="max-w-[100px] truncate">
                    {profile?.fullName || t('nav.profile')}
                  </span>
                </Link>
                <Link
                  to="/settings"
                  className="p-2 rounded-full text-stone-500 hover:bg-white hover:text-stone-900 transition-colors"
                  title={t('nav.settings')}
                >
                  <Settings className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-full text-stone-500 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                  title={t('nav.logout')}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="btn-press hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f3d24] hover:bg-[#165b36] text-white text-sm font-bold shadow-sm transition-colors"
              >
                <LogIn className="w-4 h-4 text-yellow-300" />
                <span>{t('nav.login')}</span>
              </Link>
            )}

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white/95 backdrop-blur-xl px-4 py-4 space-y-1.5 animate-fade-in">
          {!user ? (
            <>
              <NavLink
                to="/"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {t('nav.home')}
              </NavLink>
              <NavLink
                to="/schemes"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <Search className="w-4 h-4" />
                {t('nav.schemes')}
              </NavLink>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full mt-3 px-4 py-3 rounded-2xl bg-[#0f3d24] text-white text-sm font-bold"
              >
                <LogIn className="w-4 h-4 text-yellow-300" />
                {t('nav.login')}
              </Link>
            </>
          ) : (
            <>
              {authLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={navLinkClass}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </NavLink>
                );
              })}
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <User className="w-4 h-4" />
                {t('nav.profile')}
              </NavLink>
              <NavLink
                to="/settings"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <Settings className="w-4 h-4" />
                {t('nav.settings')}
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {t('nav.admin')}
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3.5 py-2.5 rounded-full text-sm font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {t('nav.logout')}
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
