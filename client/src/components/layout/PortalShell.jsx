import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { OmniCheckWordmark } from '../brand/OmniCheckBrand';
import {
  BarChart3,
  ShieldCheck,
  SlidersHorizontal,
  Rocket,
  FolderKanban,
  Award,
  Lock,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  LogOut,
  Activity,
} from 'lucide-react';

function resolveRouteMeta(pathname, search) {
  const params = new URLSearchParams(search || '');
  const view = params.get('view') || 'launch';

  if (pathname === '/hr') {
    if (view === 'drives') {
      return { section: 'HR Command Centre', title: 'My Drives' };
    }
    if (view === 'results') {
      return { section: 'HR Command Centre', title: 'Score Analysis & Results' };
    }
    return { section: 'HR Command Centre', title: 'Launch Drive' };
  }
  if (pathname === '/analytics') {
    return { section: 'HR Command Centre', title: 'Real-Time Analytics Hub' };
  }
  if (pathname === '/compliance') {
    return { section: 'Compliance', title: 'Document Compliance Audit' };
  }
  if (pathname.startsWith('/report')) {
    return { section: 'HR Command Centre', title: 'Candidate Audit Dossier' };
  }
  return { section: 'OMNI-CHECK', title: 'Workspace' };
}

export default function PortalShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    activeUser,
    hrAuthenticated,
    signOutAll,
    lockHrPortal,
  } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [hrMenuOpen, setHrMenuOpen] = useState(true);
  const profileRef = useRef(null);

  const user = activeUser || {
    name: 'OMNI-CHECK User',
    email: '',
    roleLabel: hrAuthenticated ? 'HR Admin' : 'Compliance User',
  };

  const currentMeta = resolveRouteMeta(location.pathname, location.search);
  const activeHrView =
    location.pathname === '/hr'
      ? new URLSearchParams(location.search).get('view') || 'launch'
      : '';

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

  const hrCommandSubItems = [
    {
      to: '/hr?view=launch',
      label: 'Launch Drive',
      icon: Rocket,
      active: location.pathname === '/hr' && activeHrView === 'launch',
    },
    {
      to: '/hr?view=drives',
      label: 'My Drives',
      icon: FolderKanban,
      active: location.pathname === '/hr' && activeHrView === 'drives',
    },
    {
      to: '/hr?view=results',
      label: 'Score Analysis & Results',
      icon: Award,
      active: location.pathname === '/hr' && activeHrView === 'results',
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
    navigate('/portal', { replace: true });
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
        <OmniCheckWordmark size="sm" to={hrAuthenticated ? '/hr?view=launch' : '/compliance'} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:text-[#141311] hover:bg-stone-100"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav
        className="relative z-10 flex-1 overflow-y-auto scrollbar-thin px-3.5 py-5 space-y-6"
        aria-label="Workspace Navigation"
      >
        {hrAuthenticated && (
          <div>
            <div className="px-3 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
              HR OPERATIONS
            </div>

            <div className="space-y-1.5">
              {/* Collapsible HR Command Centre Dropdown */}
              <div className="rounded-2xl border border-[#E7E4DC]/90 bg-[#FAF9F6]/70 p-1.5 space-y-1">
                <button
                  type="button"
                  onClick={() => setHrMenuOpen((v) => !v)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    location.pathname === '/hr'
                      ? 'text-[#141311] bg-white shadow-2xs border border-[#E7E4DC]'
                      : 'text-stone-700 hover:text-[#141311] hover:bg-white/80'
                  }`}
                  aria-expanded={hrMenuOpen}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <SlidersHorizontal className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span className="truncate">HR Command Centre</span>
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-stone-400 shrink-0 transition-transform duration-200 ${
                      hrMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {hrMenuOpen && (
                  <div className="pl-2 pr-0.5 pt-1 pb-0.5 space-y-1">
                    {hrCommandSubItems.map((sub) => {
                      const SubIcon = sub.icon;
                      return (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          onClick={closeMenus}
                          className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                            sub.active
                              ? 'bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white shadow-emerald'
                              : 'text-stone-600 hover:text-[#141311] hover:bg-white'
                          }`}
                        >
                          <SubIcon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              sub.active
                                ? 'text-emerald-200'
                                : 'text-stone-400 group-hover:text-emerald-700'
                            }`}
                          />
                          <span className="truncate">{sub.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Analytics Hub */}
              <Link
                to="/analytics"
                onClick={closeMenus}
                className={`group flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  location.pathname === '/analytics'
                    ? 'bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white shadow-emerald'
                    : 'text-stone-600 hover:text-[#141311] hover:bg-[#F4F1EA]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <BarChart3
                    className={`h-4 w-4 shrink-0 ${
                      location.pathname === '/analytics'
                        ? 'text-emerald-200'
                        : 'text-stone-400 group-hover:text-emerald-700'
                    }`}
                  />
                  <span className="truncate">Analytics Hub</span>
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold tracking-wider shrink-0 ${
                    location.pathname === '/analytics'
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  LIVE
                </span>
              </Link>
            </div>
          </div>
        )}

        {/* Compliance Section */}
        <div>
          <div className="px-3 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
            COMPLIANCE
          </div>
          <div className="space-y-1">
            <Link
              to="/compliance"
              onClick={closeMenus}
              className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                location.pathname === '/compliance'
                  ? 'bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white shadow-emerald'
                  : 'text-stone-600 hover:text-[#141311] hover:bg-[#F4F1EA]'
              }`}
            >
              <ShieldCheck
                className={`h-4 w-4 shrink-0 ${
                  location.pathname === '/compliance'
                    ? 'text-emerald-200'
                    : 'text-stone-400 group-hover:text-emerald-700'
                }`}
              />
              <span className="truncate">Compliance Audit</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Bottom HR Session Status (Clean — No Misleading Mode/Layoff Icon) */}
      {hrAuthenticated && (
        <div className="relative z-10 p-3.5 border-t border-[#E7E4DC]">
          <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-700 font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              HR ADMIN ACTIVE
            </span>
            <Activity className="h-3.5 w-3.5 text-emerald-700" />
          </div>
        </div>
      )}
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
        {/* Crisp Single-Line Top Header Bar (Clean — No Mode / LayOff Symbol) */}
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

          {/* Right Controls: Clean Profile Dropdown ONLY */}
          <div className="flex items-center gap-2.5 shrink-0">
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
                    {user.email && (
                      <div className="font-mono text-[10px] text-stone-500 truncate mt-0.5">
                        {user.email}
                      </div>
                    )}
                  </div>
                  <div className="p-1.5 space-y-0.5 text-xs">
                    {hrAuthenticated && (
                      <button
                        type="button"
                        onClick={handleLockHr}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-amber-800 hover:bg-amber-50 font-semibold cursor-pointer"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Lock HR Session</span>
                      </button>
                    )}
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
