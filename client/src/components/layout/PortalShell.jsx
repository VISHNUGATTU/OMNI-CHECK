import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
  KeyRound,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  LogOut,
  Activity,
  UserCheck,
} from 'lucide-react';

const ROUTE_META = [
  { match: (p) => p === '/platform', section: 'Command OS', title: 'Overview Hub' },
  { match: (p) => p === '/analytics', section: 'Command OS', title: 'Analytics & Telemetry' },
  { match: (p) => p === '/compliance', section: 'Module 01', title: 'Compliance & Audit Kernel' },
  { match: (p) => p === '/hr-suite', section: 'Module 02', title: 'HR Interview Suite' },
  { match: (p) => p.startsWith('/interview'), section: 'Module 02', title: 'Live Proctored Interview Room' },
  { match: (p) => p.startsWith('/report'), section: 'Module 02', title: 'Candidate Audit Dossier' },
  { match: (p) => p === '/employee', section: 'Module 03', title: 'Adaptive Assessment Portal' },
  { match: (p) => p === '/hr', section: 'Command Center', title: 'HR Management Console' },
];

function readSessionUser() {
  try {
    const raw =
      localStorage.getItem('omnicheck_session') ||
      sessionStorage.getItem('omnicheck_session');
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    name: 'Vishnu Phani Gattu',
    email: 'gattuvishnuphani@gmail.com',
    roleLabel: 'Lead Architect',
  };
}

export default function PortalShell({ activeMode = 'retention', children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const user = readSessionUser();
  const modeTheme = getClientModeTheme(activeMode);
  const currentMeta =
    ROUTE_META.find((r) => r.match(location.pathname)) || {
      section: 'Command OS',
      title: 'Workspace',
    };

  useEffect(() => {
    setSidebarOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const navGroups = [
    {
      heading: 'Command OS',
      items: [
        { to: '/platform', label: 'Overview Hub', icon: LayoutDashboard, active: location.pathname === '/platform' },
        { to: '/analytics', label: 'Analytics Hub', icon: BarChart3, badge: 'LIVE', active: location.pathname === '/analytics' },
      ],
    },
    {
      heading: 'Intelligence Kernels',
      items: [
        { to: '/compliance', label: 'Compliance Kernel', icon: ShieldCheck, badge: 'M1', active: location.pathname === '/compliance' },
        {
          to: '/hr-suite',
          label: 'HR Interview Suite',
          icon: Users,
          badge: 'M2',
          active:
            location.pathname.startsWith('/hr-suite') ||
            location.pathname.startsWith('/interview') ||
            location.pathname.startsWith('/report'),
        },
        { to: '/employee', label: 'Adaptive Assessment', icon: Terminal, badge: 'M3', active: location.pathname === '/employee' },
        {
          to: '/hr',
          label: 'HR Command Console',
          icon: SlidersHorizontal,
          badge: (modeTheme.shortTitle || 'HR').toUpperCase(),
          active: location.pathname === '/hr',
        },
      ],
    },
    {
      heading: 'External & Access',
      items: [
        { to: '/', label: 'Public SaaS Site', icon: Globe, active: false },
        { to: '/login', label: 'Role Auth Portal', icon: KeyRound, active: false },
      ],
    },
  ];

  const handleSignOut = () => {
    try {
      localStorage.removeItem('omnicheck_session');
      sessionStorage.removeItem('omnicheck_session');
    } catch {
      // ignore
    }
    navigate('/login');
  };

  const initials = (user.name || 'OC')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#060C1D] text-slate-200 relative overflow-hidden">
      {/* Soft Top Chromatic Wash */}
      <div
        className="pointer-events-none absolute -top-20 -left-16 w-72 h-56 rounded-full blur-3xl opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.34) 0%, rgba(6, 182, 212, 0.16) 55%, transparent 75%)',
        }}
      />

      {/* Brand Header */}
      <div className="relative z-10 h-16 px-5 flex items-center justify-between border-b border-white/[0.08]">
        <OmniCheckWordmark variant="dark" size="sm" to="/platform" badge="OS" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="relative z-10 flex-1 overflow-y-auto scrollbar-thin px-3.5 py-5 space-y-6" aria-label="Workspace Navigation">
        {navGroups.map((group) => (
          <div key={group.heading}>
            <div className="px-3 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {group.heading}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`group flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      item.active
                        ? 'bg-gradient-to-r from-[#312E81] via-[#2563EB] to-[#0891B2] text-white shadow-cobalt'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          item.active ? 'text-cyan-200' : 'text-slate-400 group-hover:text-cyan-300'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold tracking-wider shrink-0 ${
                          item.active
                            ? 'bg-white/20 text-white'
                            : item.badge === 'LIVE'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25'
                            : 'bg-white/[0.06] text-slate-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Kernel Status Card */}
      <div className="relative z-10 p-3.5 border-t border-white/[0.08]">
        <div className="p-3.5 rounded-2xl bg-[#0B152E] border border-white/[0.08] space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              KERNEL OPERATIONAL
            </span>
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span className="text-slate-400">Active Mode</span>
            <span className="font-mono font-bold text-white uppercase">
              {modeTheme.shortTitle || activeMode}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-slate-800 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-slate-900">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#060C1D]/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean White Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/[0.92] backdrop-blur-xl border-b border-[#E2EAF4] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E2EAF4] bg-[#F4F7FC] text-slate-700 hover:text-[#060C1D]"
              aria-label="Open workspace sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 min-w-0 text-xs sm:text-sm">
              <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-slate-400">
                {currentMeta.section}
              </span>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-slate-300 shrink-0" />
              <h1 className="font-display font-bold text-sm sm:text-base text-[#060C1D] truncate">
                {currentMeta.title}
              </h1>
            </div>
          </div>

          {/* Right Controls: Active Mode Pill + Profile Menu */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/hr"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F4F7FC] hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-[#E2EAF4] transition-colors"
              title="Configure active HR mode"
            >
              <ModeIcon mode={activeMode} className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-slate-500">Mode:</span>
              <span className="font-mono font-bold text-[#060C1D]">
                {modeTheme.shortTitle || modeTheme.name}
              </span>
            </Link>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white hover:bg-[#F4F7FC] border border-[#E2EAF4] transition-colors"
                aria-expanded={profileOpen}
              >
                <span className="h-7 w-7 rounded-full bg-gradient-to-br from-[#312E81] via-[#2563EB] to-[#06B6D4] text-white font-mono text-[11px] font-bold flex items-center justify-center">
                  {initials}
                </span>
                <span className="hidden md:flex flex-col text-left leading-tight">
                  <span className="text-xs font-bold text-[#060C1D] max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <span className="font-mono text-[9.5px] text-slate-500 uppercase">
                    {user.roleLabel}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#E2EAF4] shadow-lift py-2 z-50 animate-fadeIn">
                  <div className="px-4 py-2.5 border-b border-[#E2EAF4]">
                    <div className="text-xs font-bold text-[#060C1D] truncate">{user.name}</div>
                    <div className="font-mono text-[10px] text-slate-500 truncate">{user.email}</div>
                  </div>
                  <div className="p-1.5 space-y-0.5 text-xs">
                    <Link
                      to="/analytics"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-[#F4F7FC] font-medium"
                    >
                      <BarChart3 className="h-3.5 w-3.5 text-blue-600" />
                      <span>Analytics Hub</span>
                    </Link>
                    <Link
                      to="/login"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-[#F4F7FC] font-medium"
                    >
                      <UserCheck className="h-3.5 w-3.5 text-cyan-600" />
                      <span>Switch Workspace Role</span>
                    </Link>
                    <Link
                      to="/"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-[#F4F7FC] font-medium"
                    >
                      <Globe className="h-3.5 w-3.5 text-slate-500" />
                      <span>Public SaaS Website</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold"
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
