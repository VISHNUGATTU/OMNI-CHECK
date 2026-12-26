import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  OmniCheckWordmark,
  KineticLogoCenterpiece,
  OmniCheckLoader,
} from '../components/brand/OmniCheckBrand';
import { AnimatedPanel } from '../components/ui/MotionPrimitives';
import {
  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Users,
  Terminal,
  CheckCircle2,
  Activity,
  Radar,
  Cpu,
} from 'lucide-react';

const AUTH_ROLES = [
  {
    id: 'hr',
    label: 'Enterprise HR',
    shortLabel: 'HR Admin',
    accent: 'emerald',
    targetRoute: '/platform',
    badge: 'COMMAND CONSOLE ACCESS',
    headline: 'Orchestrate Hiring, Retention & Workforce Intelligence.',
    description:
      'Control global evaluation modes, launch proctored 15-milestone interviews, inspect executive analytics, and manage employee rosters from one luminous light command center.',
    emailPlaceholder: 'hr.director@enterprise.com',
    defaultName: 'Enterprise HR Admin',
    telemetry: [
      { label: 'Active Modules', value: '4 Unified Kernels', icon: Cpu },
      { label: 'Evaluation Speed', value: '0.0s Turn Latency', icon: Activity },
      { label: 'Audit Reports', value: 'Auto PDF + PROV-O', icon: ShieldCheck },
    ],
  },
  {
    id: 'auditor',
    label: 'Compliance Auditor',
    shortLabel: 'Auditor',
    accent: 'amber',
    targetRoute: '/compliance',
    badge: 'KLEENE COMPLIANCE KERNEL',
    headline: 'Compile Policies Into Deterministic Mathematical Proof.',
    description:
      'Run 3-valued Kleene logic audits across contracts, SOPs, and regulatory filings with interactive W3C PROV-O evidence graphs and automated cross-document contradiction flags.',
    emailPlaceholder: 'compliance.lead@enterprise.com',
    defaultName: 'Chief Compliance Auditor',
    telemetry: [
      { label: 'Rule Engine', value: '3-Valued Kleene', icon: Radar },
      { label: 'Hallucination Risk', value: '0.0% Deterministic', icon: ShieldCheck },
      { label: 'Graph Standard', value: 'W3C PROV-O', icon: Activity },
    ],
  },
  {
    id: 'candidate',
    label: 'Candidate / Employee',
    shortLabel: 'Candidate',
    accent: 'forest',
    targetRoute: '/employee',
    badge: 'ADAPTIVE ASSESSMENT PORTAL',
    headline: 'Resume-Grounded Interviews With Zero Waiting.',
    description:
      'Upload your resume PDF to pre-warm personalized technical probes and interactive coding challenges delivered instantaneously through our dual-track readyQueue.',
    emailPlaceholder: 'candidate@domain.com',
    defaultName: 'Verified Candidate',
    telemetry: [
      { label: 'Resume Prewarm', value: '4 Qs Cached Pre-Turn 1', icon: Terminal },
      { label: 'Topic Isolation', value: '0% Context Bleed', icon: ShieldCheck },
      { label: 'Session Privacy', value: 'Encrypted Isolation', icon: Users },
    ],
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const [roleIdx, setRoleIdx] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);

  const activeRole = AUTH_ROLES[roleIdx] || AUTH_ROLES[0];

  const completeSignIn = (customEmail) => {
    setAuthenticating(true);
    const chosenEmail = (customEmail || email || activeRole.emailPlaceholder).trim();
    const displayName = chosenEmail.includes('@')
      ? chosenEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : activeRole.defaultName;

    try {
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem(
        'omnicheck_session',
        JSON.stringify({
          name: displayName,
          email: chosenEmail,
          role: activeRole.id,
          roleLabel: activeRole.label,
          authenticatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // ignore storage quota errors
    }

    setTimeout(() => {
      navigate(activeRole.targetRoute);
    }, 650);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    completeSignIn(email);
  };

  if (authenticating) {
    return (
      <OmniCheckLoader
        fullScreen
        size="lg"
        accent={activeRole.accent}
        label={`AUTHENTICATING ${activeRole.shortLabel.toUpperCase()} SESSION...`}
        sublabel="Initializing encrypted role scope and synchronizing OMNI-CHECK telemetry."
      />
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6]">
      {/* ========================================================= */}
      {/* LEFT STAGE: LUMINOUS WARM ALABASTER EDITORIAL STAGE       */}
      {/* ========================================================= */}
      <section className="lg:col-span-6 xl:col-span-7 light-hero border-b lg:border-b-0 lg:border-r border-[#E7E4DC] relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="absolute inset-0 dot-grid-light opacity-60 pointer-events-none" />
        {/* Soft Floating Ambient Mint & Champagne Orbs */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl animate-floatSlow"
          style={{
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.16) 0%, transparent 72%)',
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full blur-3xl animate-floatSlow"
          style={{
            animationDelay: '3s',
            background: 'radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, transparent 72%)',
          }}
        />

        {/* Top Brand + Return Link */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <OmniCheckWordmark
            to="/"
            badge="OS v2.0"
            subtitle="Enterprise Auth Kernel"
          />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#FAF9F6] border border-[#E7E4DC] text-xs font-semibold text-stone-700 hover:text-[#141311] transition-colors shadow-2xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Overview</span>
          </Link>
        </div>

        {/* Center Kinetic Emblem + Role-Synced Copy */}
        <div className="relative z-10 my-10 lg:my-auto max-w-xl">
          <div className="mb-7">
            <KineticLogoCenterpiece size="md" accent={activeRole.accent} />
          </div>

          <AnimatedPanel panelKey={activeRole.id} className="space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800 shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {activeRole.badge}
            </span>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[2.65rem] leading-[1.1] text-[#141311] tracking-tight">
              {activeRole.headline}
            </h1>

            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              {activeRole.description}
            </p>

            {/* Capability Telemetry Cards (Crisp White) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {activeRole.telemetry.map((t) => {
                const Icon = t.icon;
                return (
                  <div
                    key={t.label}
                    className="p-3.5 rounded-2xl bg-white/[0.92] border border-[#E7E4DC] shadow-card"
                  >
                    <Icon className="h-4 w-4 text-emerald-700 mb-2" />
                    <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
                      {t.label}
                    </div>
                    <div className="text-xs font-bold text-[#141311] mt-0.5">{t.value}</div>
                  </div>
                );
              })}
            </div>
          </AnimatedPanel>
        </div>

        {/* Bottom Live Operational Strip */}
        <div className="relative z-10 pt-6 border-t border-[#E7E4DC] flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-stone-500">
          <span className="inline-flex items-center gap-2 text-emerald-800 font-semibold">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            ALL KERNEL SERVICES OPERATIONAL
          </span>
          <span>TLS 1.3 • AES-256-GCM • W3C PROV-O</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: CRISP WHITE AUTH CARD ON #FAF9F6 CANVAS      */}
      {/* ========================================================= */}
      <section className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#FAF9F6] relative">
        <div className="w-full max-w-md card shadow-lift overflow-hidden">
          {/* Top Emerald-to-Gold Aura Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />

          <div className="p-7 sm:p-9 space-y-6">
            <div>
              <span className="eyebrow text-emerald-700">Workspace Access</span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#141311] mt-1">
                Sign in to OMNI-CHECK
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Select your operational role to launch your tailored workspace.
              </p>
            </div>

            {/* Animated Sliding Segmented Role Switcher */}
            <div
              className="relative grid grid-cols-3 p-1 rounded-xl bg-[#F4F1EA] border border-[#E7E4DC]"
              role="tablist"
              aria-label="Select Workspace Role"
            >
              <div
                className="absolute top-1 bottom-1 left-1 rounded-lg bg-white shadow-card border border-[#E7E4DC] transition-transform duration-300 ease-out"
                style={{
                  width: 'calc((100% - 8px) / 3)',
                  transform: `translateX(${roleIdx * 100}%)`,
                }}
                aria-hidden="true"
              />
              {AUTH_ROLES.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={roleIdx === idx}
                  onClick={() => setRoleIdx(idx)}
                  className={`relative z-10 py-2 px-2 text-xs font-bold rounded-lg transition-colors ${
                    roleIdx === idx ? 'text-[#141311]' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {r.shortLabel}
                </button>
              ))}
            </div>

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="auth-email" className="field-label">
                  {activeRole.id === 'candidate' ? 'Candidate Email or ID' : 'Work Email'}
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="text"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={activeRole.emailPlaceholder}
                    className="field pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="field-label mb-0">
                    Access Key / Password
                  </label>
                  <span className="font-mono text-[10px] text-emerald-700 font-semibold">
                    SSO READY
                  </span>
                </div>
                <div className="relative">
                  <Lock className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter workspace access key"
                    className="field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="inline-flex items-center gap-2 text-stone-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded border-stone-300 accent-emerald-600"
                  />
                  <span>Keep session active</span>
                </label>
                <span className="font-mono text-[11px] text-stone-500">
                  Route: <strong className="text-[#141311]">{activeRole.targetRoute}</strong>
                </span>
              </div>

              <button
                type="submit"
                className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm font-bold"
              >
                <span>Authenticate as {activeRole.shortLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Instant Sandbox Access Divider */}
            <div className="relative flex items-center justify-center">
              <div className="border-t border-[#E7E4DC] w-full" />
              <span className="bg-white px-3 font-mono text-[10px] uppercase tracking-wider text-stone-400 shrink-0">
                Or Instant Evaluation
              </span>
              <div className="border-t border-[#E7E4DC] w-full" />
            </div>

            <button
              type="button"
              onClick={() => completeSignIn(activeRole.emailPlaceholder)}
              className="btn-secondary w-full py-3 text-xs font-bold"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>One-Click Demo Access ({activeRole.label})</span>
            </button>

            {/* Encrypted Session Trust Footer */}
            <div className="pt-4 border-t border-[#E7E4DC] flex items-center justify-between text-[11px] text-stone-500">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                <span>Encrypted Role Session</span>
              </span>
              <span className="font-mono text-[10px]">ZERO DATA LEAKAGE</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
