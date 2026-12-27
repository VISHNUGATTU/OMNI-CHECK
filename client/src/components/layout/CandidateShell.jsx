import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { OmniCheckWordmark } from '../brand/OmniCheckBrand';
import {
  CalendarClock,
  ClipboardList,
  ShieldCheck,
  Video,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Mail,
} from 'lucide-react';

function resolveCandidateHeader(pathname, search) {
  const tab = new URLSearchParams(search || '').get('tab') || 'upcoming';
  if (pathname === '/candidate') {
    return tab === 'history'
      ? { section: 'Candidate Portal', title: 'My Tests & Results' }
      : { section: 'Candidate Portal', title: 'Upcoming Tests & Interviews' };
  }
  if (pathname === '/employee') {
    return { section: 'Proctored Session', title: 'Live Proctored Assessment' };
  }
  if (pathname.startsWith('/interview')) {
    return { section: 'Proctored Session', title: 'Live Proctored AI Interview' };
  }
  return { section: 'Candidate Portal', title: 'Workspace' };
}

export default function CandidateShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { candidateUser, exitCandidateSession } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeTab =
    location.pathname === '/candidate'
      ? new URLSearchParams(location.search).get('tab') || 'upcoming'
      : '';
  const isInLiveExam =
    location.pathname === '/employee' || location.pathname.startsWith('/interview');

  const meta = resolveCandidateHeader(location.pathname, location.search);

  const handleSignOut = () => {
    setSidebarOpen(false);
    exitCandidateSession();
    navigate('/portal', { replace: true });
  };

  const navItems = [
    {
      to: '/candidate?tab=upcoming',
      label: 'Upcoming Tests',
      icon: CalendarClock,
      active: location.pathname === '/candidate' && activeTab === 'upcoming',
    },
    {
      to: '/candidate?tab=history',
      label: 'My Tests',
      icon: ClipboardList,
      active: location.pathname === '/candidate' && activeTab === 'history',
    },
  ];

  const initials = (candidateUser?.name || candidateUser?.email || 'C')
    .split(/[\s@]+/)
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

      {/* Brand */}
      <div className="relative z-10 h-16 px-5 flex items-center justify-between border-b border-[#E7E4DC]">
        <OmniCheckWordmark size="sm" to="/candidate?tab=upcoming" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:text-[#141311] hover:bg-stone-100"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Candidate Sidebar Navigation (ZERO HR or Compliance links) */}
      <nav
        className="relative z-10 flex-1 overflow-y-auto px-3.5 py-5 space-y-6"
        aria-label="Candidate Portal Navigation"
      >
        <div>
          <div className="px-3 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
            CANDIDATE PORTAL
          </div>
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    item.active
                      ? 'bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white shadow-emerald'
                      : 'text-stone-600 hover:text-[#141311] hover:bg-[#F4F1EA]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      item.active
                        ? 'text-emerald-200'
                        : 'text-stone-400 group-hover:text-emerald-700'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {isInLiveExam && (
          <div className="mx-1 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
              <span>PROCTORING ACTIVE</span>
            </div>
            <p className="text-[11px] text-emerald-900/80 leading-relaxed">
              Webcam feed, tab focus, and session integrity are being monitored in real time.
            </p>
          </div>
        )}
      </nav>

      {/* Bottom Candidate Identity & Proctoring Status */}
      <div className="relative z-10 p-3.5 border-t border-[#E7E4DC] space-y-2.5">
        <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-2">
          <div className="flex items-center justify-between font-mono text-[9.5px] font-bold text-emerald-800">
            <span className="inline-flex items-center gap-1.5">
              <Video className="h-3 w-3" />
              PROCTORED PORTAL
            </span>
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
          <div className="flex items-center gap-2.5">
            {candidateUser?.picture ? (
              <img
                src={candidateUser.picture}
                alt={candidateUser.name || 'Candidate'}
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-full object-cover border border-[#E7E4DC] shrink-0"
              />
            ) : (
              <span className="h-7 w-7 rounded-full bg-gradient-to-br from-[#141311] via-[#065F46] to-[#059669] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#141311] truncate">
                {candidateUser?.name || 'Candidate'}
              </div>
              <div className="font-mono text-[10px] text-stone-500 truncate">
                {candidateUser?.email || ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-[#E7E4DC]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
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

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xl border-b border-[#E7E4DC] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] text-stone-700"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0 text-xs sm:text-sm">
              <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-emerald-700 font-semibold whitespace-nowrap">
                {meta.section}
              </span>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-stone-300 shrink-0" />
              <h1 className="font-display font-bold text-sm sm:text-base text-[#141311] truncate">
                {meta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {candidateUser?.email && (
              <span className="hidden md:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[11px] text-stone-700">
                <Mail className="h-3.5 w-3.5 text-emerald-700" />
                <span className="max-w-[200px] truncate">{candidateUser.email}</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-full bg-[#FAF9F6] hover:bg-rose-50 border border-[#E7E4DC] hover:border-rose-200 text-xs font-semibold text-stone-700 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
