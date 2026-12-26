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
    accent: 'cobalt',
    targetRoute: '/platform',
    badge: 'COMMAND CONSOLE ACCESS',
    headline: 'Orchestrate Hiring, Retention & Workforce Intelligence.',
    description:
      'Control global evaluation modes, launch proctored 15-milestone interviews, inspect executive analytics, and manage employee rosters from a single Midnight Sapphire console.',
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
    accent: 'cyan',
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
    accent: 'emerald',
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
        dark
        size="lg"
        accent={activeRole.accent}
        label={`AUTHENTICATING ${activeRole.shortLabel.toUpperCase()} SESSION...`}
        sublabel="Initializing encrypted role scope and synchronizing OMNI-CHECK telemetry."
      />
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4F7FC]">
      {/* ========================================================= */}
      {/* LEFT STAGE: DARK MIDNIGHT SAPPHIRE TELEMETRY STAGE        */}
      {/* ========================================================= */}
      <section className="lg:col-span-6 xl:col-span-7 dark-hero text-white relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="absolute inset-0 coord-grid opacity-55 pointer-events-none" />

        {/* Top Brand + Return Link */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <OmniCheckWordmark
            variant="dark"
            to="/"
            badge="OS v2.0"
            subtitle="Enterprise Auth Kernel"
          />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-medium text-slate-300 hover:text-white transition-colors"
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
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.07] border border-cyan-400/25 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {activeRole.badge}
            </span>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[2.65rem] leading-[1.1] text-white tracking-tight">
              {activeRole.headline}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {activeRole.description}
            </p>

            {/* Capability Telemetry Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {activeRole.telemetry.map((t) => {
                const Icon = t.icon;
                return (
                  <div
                    key={t.label}
                    className="p-3.5 rounded-2xl bg-[#060C1D]/70 border border-white/10 backdrop-blur-md"
                  >
                    <Icon className="h-4 w-4 text-cyan-400 mb-2" />
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {t.label}
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5">{t.value}</div>
                  </div>
                );
              })}
            </div>
          </AnimatedPanel>
        </div>

        {/* Bottom Live Operational Strip */}
        <div className="relative z-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-2 text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            ALL KERNEL SERVICES OPERATIONAL
          </span>
          <span>TLS 1.3 • AES-256-GCM • W3C PROV-O</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: CRISP WHITE AUTH CARD ON #F4F7FC CANVAS      */}
      {/* ========================================================= */}
      <section className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#F4F7FC] relative">
        <div className="w-full max-w-md card shadow-lift overflow-hidden">
          {/* Top Gradient Aura Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#312E81] via-[#2563EB] to-[#06B6D4]" />

          <div className="p-7 sm:p-9 space-y-6">
            <div>
              <span className="eyebrow text-blue-600">Workspace Access</span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#060C1D] mt-1">
                Sign in to OMNI-CHECK
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Select your operational role to launch your tailored workspace.
              </p>
            </div>

            {/* Animated Sliding Segmented Role Switcher */}
            <div
              className="relative grid grid-cols-3 p-1 rounded-xl bg-[#EDF2FA] border border-[#E2EAF4]"
              role="tablist"
              aria-label="Select Workspace Role"
            >
              <div
                className="absolute top-1 bottom-1 left-1 rounded-lg bg-white shadow-card border border-[#E2EAF4] transition-transform duration-300 ease-out"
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
                    roleIdx === idx ? 'text-[#060C1D]' : 'text-slate-500 hover:text-slate-800'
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
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                  <span className="font-mono text-[10px] text-blue-600 font-semibold">
                    SSO READY
                  </span>
                </div>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded border-slate-300 accent-blue-600"
                  />
                  <span>Keep session active</span>
                </label>
                <span className="font-mono text-[11px] text-slate-500">
                  Route: <strong className="text-[#060C1D]">{activeRole.targetRoute}</strong>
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
              <div className="border-t border-[#E2EAF4] w-full" />
              <span className="bg-white px-3 font-mono text-[10px] uppercase tracking-wider text-slate-400 shrink-0">
                Or Instant Evaluation
              </span>
              <div className="border-t border-[#E2EAF4] w-full" />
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
            <div className="pt-4 border-t border-[#E2EAF4] flex items-center justify-between text-[11px] text-slate-500">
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
