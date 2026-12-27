import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { OmniCheckWordmark } from '../brand/OmniCheckBrand';
import { getClientModeTheme } from '../../data/modeThemes';
import ModeIcon from '../ui/ModeIcon';
import {
  LayoutDashboard,
  BarChart3,
  ShieldCheck,
  Users,
  Terminal,
  SlidersHorizontal,
  Globe,
  Lock,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  LogOut,
  Activity,
} from 'lucide-react';

const ROUTE_META = [
  { match: (p) => p === '/platform', section: 'HR Platform', title: 'Overview Hub' },
  { match: (p) => p === '/analytics', section: 'HR Platform', title: 'Analytics & Telemetry' },
  { match: (p) => p === '/compliance', section: 'Open-Source', title: 'Compliance & Audit Kernel' },
  { match: (p) => p === '/hr-suite', section: 'HR Platform', title: 'HR Interview Suite' },
  { match: (p) => p.startsWith('/interview'), section: 'HR Platform', title: 'Live Proctored Interview Room' },
  { match: (p) => p.startsWith('/report'), section: 'HR Platform', title: 'Candidate Audit Dossier' },
  { match: (p) => p === '/employee', section: 'HR Platform', title: 'Adaptive Assessment Portal' },
  { match: (p) => p === '/hr', section: 'HR Platform', title: 'HR Management Console' },
];

export default function PortalShell({ activeMode = 'retention', children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    activeUser,
    complianceQuota,
    hrAuthenticated,
    signOutAll,
    lockHrPortal,
  } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const user = activeUser || {
    name: 'OMNI-CHECK User',
    email: '',
    roleLabel: hrAuthenticated ? 'HR Portal Admin' : 'Open-Source Compliance',
  };

  const modeTheme = getClientModeTheme(activeMode);
  const currentMeta =
    ROUTE_META.find((r) => r.match(location.pathname)) || {
      section: 'OMNI-CHECK',
      title: 'Workspace',
    };

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const closeMenus = () => {
    setSidebarOpen(false);
    setProfileOpen(false);
  };

  const navGroups = [
    {
      heading: 'Open-Source Module',
      items: [
        {
          to: '/compliance',
          label: 'Compliance Kernel',
          icon: ShieldCheck,
          badge: hrAuthenticated
            ? 'ADMIN'
            : complianceQuota?.canRun === false
            ? '1/1'
            : 'FREE',
          locked: false,
          active: location.pathname === '/compliance',
        },
      ],
    },
    {
      heading: hrAuthenticated ? 'HR Platform (Unlocked)' : 'HR Platform (Passcode)',
      items: [
        {
          to: hrAuthenticated ? '/platform' : '/hr-access',
          label: 'Overview Hub',
          icon: LayoutDashboard,
          locked: !hrAuthenticated,
          active: location.pathname === '/platform',
        },
        {
          to: hrAuthenticated ? '/analytics' : '/hr-access',
          label: 'Analytics Hub',
          icon: BarChart3,
          badge: hrAuthenticated ? 'LIVE' : null,
          locked: !hrAuthenticated,
          active: location.pathname === '/analytics',
        },
        {
          to: hrAuthenticated ? '/hr-suite' : '/hr-access',
          label: 'HR Interview Suite',
          icon: Users,
          locked: !hrAuthenticated,
          active:
            location.pathname.startsWith('/hr-suite') ||
            location.pathname.startsWith('/interview') ||
            location.pathname.startsWith('/report'),
        },
        {
          to: hrAuthenticated ? '/employee' : '/hr-access',
          label: 'Adaptive Assessment',
          icon: Terminal,
          locked: !hrAuthenticated,
          active: location.pathname === '/employee',
        },
        {
          to: hrAuthenticated ? '/hr' : '/hr-access',
          label: 'HR Command Console',
          icon: SlidersHorizontal,
          badge: hrAuthenticated ? (modeTheme.shortTitle || 'HR').toUpperCase() : null,
          locked: !hrAuthenticated,
          active: location.pathname === '/hr',
        },
      ],
    },
    {
      heading: 'External',
      items: [
        { to: '/', label: 'Public Website', icon: Globe, locked: false, active: false },
      ],
    },
  ];

  const handleSignOut = () => {
    closeMenus();
    signOutAll();
    navigate('/', { replace: true });
  };

  const handleLockHr = () => {
    closeMenus();
    lockHrPortal();
    navigate('/hr-access', { replace: true });
  };

  const initials = (user.name || 'OC')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-stone-800 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-20 -left-14 w-64 h-48 rounded-full blur-3xl opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.16) 0%, rgba(245, 158, 11, 0.10) 55%, transparent 78%)',
        }}
      />

      {/* Brand Header */}
      <div className="relative z-10 h-16 px-5 flex items-center justify-between border-b border-[#E7E4DC]">
        <OmniCheckWordmark size="sm" to={hrAuthenticated ? '/platform' : '/compliance'} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:text-[#141311] hover:bg-stone-100"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav
        className="relative z-10 flex-1 overflow-y-auto scrollbar-thin px-3.5 py-5 space-y-6"
        aria-label="Workspace Navigation"
      >
        {navGroups.map((group) => (
          <div key={group.heading}>
            <div className="px-3 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
              {group.heading}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={closeMenus}
                    className={`group flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      item.active
                        ? 'bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white shadow-emerald'
                        : item.locked
                        ? 'text-stone-400 hover:text-[#141311] hover:bg-[#FAF9F6]'
                        : 'text-stone-600 hover:text-[#141311] hover:bg-[#F4F1EA]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          item.active
                            ? 'text-emerald-200'
                            : item.locked
                            ? 'text-stone-400'
                            : 'text-stone-400 group-hover:text-emerald-700'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.locked ? (
                      <Lock className="h-3.5 w-3.5 text-amber-600/80 shrink-0" />
                    ) : item.badge ? (
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold tracking-wider shrink-0 ${
                          item.active
                            ? 'bg-white/20 text-white'
                            : item.badge === 'LIVE' || item.badge === 'FREE'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-[#FAF9F6] text-stone-500 border border-[#E7E4DC]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Access Status Card */}
      <div className="relative z-10 p-3.5 border-t border-[#E7E4DC]">
        <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-2">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {hrAuthenticated ? 'HR ADMIN UNLOCKED' : 'GOOGLE TRIAL SESSION'}
            </span>
            <Activity className="h-3.5 w-3.5 text-amber-600" />
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-600">
            <span className="text-stone-500">
              {hrAuthenticated ? 'Active Mode' : 'Compliance Quota'}
            </span>
            <span className="font-mono font-bold text-[#141311] uppercase">
              {hrAuthenticated
                ? modeTheme.shortTitle || activeMode
                : complianceQuota?.canRun === false
                ? '1 / 1 USED'
                : '1 FREE LEFT'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800 flex">
      {/* Desktop Fixed Light Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-[#E7E4DC]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-stone-900/25 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full shadow-lift border-r border-[#E7E4DC]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Crisp Single-Line Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/[0.92] backdrop-blur-xl border-b border-[#E7E4DC] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] text-stone-700 hover:text-[#141311]"
              aria-label="Open workspace sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 min-w-0 text-xs sm:text-sm">
              <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-emerald-700 font-semibold whitespace-nowrap">
                {currentMeta.section}
              </span>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-stone-300 shrink-0" />
              <h1 className="font-display font-bold text-sm sm:text-base text-[#141311] truncate">
                {currentMeta.title}
              </h1>
            </div>
          </div>

          {/* Right Controls: Single-Line Uniform-Height Pills */}
          <div className="flex items-center gap-2.5 shrink-0">
            {hrAuthenticated ? (
              <Link
                to="/hr"
                className="hidden sm:inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-xs font-semibold bg-[#FAF9F6] hover:bg-emerald-50 text-stone-700 hover:text-emerald-800 border border-[#E7E4DC] hover:border-emerald-300 transition-colors whitespace-nowrap"
                title="Configure active HR mode"
              >
                <ModeIcon mode={activeMode} className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span className="font-mono font-bold text-[#141311]">
                  {modeTheme.shortTitle || modeTheme.name}
                </span>
              </Link>
            ) : (
              <Link
                to="/hr-access"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>HR Portal</span>
              </Link>
            )}

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full bg-white hover:bg-[#FAF9F6] border border-[#E7E4DC] transition-colors whitespace-nowrap cursor-pointer"
                aria-expanded={profileOpen}
              >
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-full object-cover shrink-0 border border-[#E7E4DC]"
                  />
                ) : (
                  <span className="h-6 w-6 rounded-full bg-gradient-to-br from-[#141311] via-[#065F46] to-[#059669] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                )}
                <span className="hidden md:inline text-xs font-bold text-[#141311] max-w-[140px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-stone-400 shrink-0" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#E7E4DC] shadow-lift py-2 z-50 animate-fadeIn">
                  <div className="px-4 py-2.5 border-b border-[#E7E4DC]">
                    <div className="text-xs font-bold text-[#141311] truncate">{user.name}</div>
                    <div className="font-mono text-[10px] text-emerald-700 uppercase font-semibold mt-0.5">
                      {user.roleLabel}
                    </div>
                    {user.email && (
                      <div className="font-mono text-[10px] text-stone-500 truncate mt-0.5">
                        {user.email}
                      </div>
                    )}
                  </div>
                  <div className="p-1.5 space-y-0.5 text-xs">
                    {hrAuthenticated ? (
                      <button
                        type="button"
                        onClick={handleLockHr}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-amber-800 hover:bg-amber-50 font-semibold cursor-pointer"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Lock HR Portal</span>
                      </button>
                    ) : (
                      <Link
                        to="/hr-access"
                        onClick={closeMenus}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 hover:bg-[#FAF9F6] font-medium"
                      >
                        <Lock className="h-3.5 w-3.5 text-amber-600" />
                        <span>Unlock HR Portal</span>
                      </Link>
                    )}
                    <Link
                      to="/"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 hover:bg-[#FAF9F6] font-medium"
                    >
                      <Globe className="h-3.5 w-3.5 text-stone-500" />
                      <span>Public Website</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Canvas */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
