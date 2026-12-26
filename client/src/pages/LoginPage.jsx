import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  OmniCheckLogo,
  OmniCheckWordmark,
  OmniCheckLoader,
} from '../components/brand/OmniCheckBrand';
import OmniCheckVisualScenes from '../components/brand/OmniCheckVisualScenes';
import KineticHeroCanvas from '../components/ui/KineticHeroCanvas';
import { AnimatedPanel, TiltSpotlightCard } from '../components/ui/MotionPrimitives';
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
  GitBranch,
  Radar,
  Zap,
} from 'lucide-react';

const AUTH_ROLES = [
  {
    id: 'hr',
    label: 'Enterprise HR',
    shortLabel: 'HR Admin',
    visualTab: 'Unified OS',
    accent: 'emerald',
    targetRoute: '/platform',
    image: '/images/hero-enterprise.jpg',
    imageAlt: 'Enterprise teams collaborating across OMNI-CHECK HR and Compliance',
    photoTag: 'UNIFIED ENTERPRISE WORKSPACE',
    title: 'One Control Kernel for Compliance & Talent.',
    highlights: [
      { label: 'Kleene Policy Audits', icon: ShieldCheck },
      { label: '15-Milestone Proctoring', icon: Radar },
      { label: '0.0s ReadyQueue Tests', icon: Zap },
    ],
    emailPlaceholder: 'hr.director@enterprise.com',
    defaultName: 'Enterprise HR Admin',
  },
  {
    id: 'auditor',
    label: 'Compliance Auditor',
    shortLabel: 'Auditor',
    visualTab: 'Compliance Graph',
    accent: 'amber',
    targetRoute: '/compliance',
    image: '/images/module-compliance.jpg',
    imageAlt: 'Policy contract compliance review and deterministic rule audit',
    photoTag: '3-VALUED KLEENE AUDIT LAB',
    title: 'Policies Compiled Into Provable Evidence Graphs.',
    highlights: [
      { label: '3-Valued Logic {T, F, U}', icon: ShieldCheck },
      { label: 'W3C PROV-O Lineage', icon: GitBranch },
      { label: '0% Hallucinated Verdicts', icon: CheckCircle2 },
    ],
    emailPlaceholder: 'compliance.lead@enterprise.com',
    defaultName: 'Chief Compliance Auditor',
  },
  {
    id: 'candidate',
    label: 'Candidate / Employee',
    shortLabel: 'Candidate',
    visualTab: 'Zero-Wait Talent',
    accent: 'forest',
    targetRoute: '/employee',
    image: '/images/module-assessment.jpg',
    imageAlt: 'Minimalist bright engineering desk running zero-wait coding assessments',
    photoTag: '0.0s READYQUEUE CODING STUDIO',
    title: 'Resume-Grounded Assessments at Zero Latency.',
    highlights: [
      { label: '4 Questions Pre-Warmed', icon: Terminal },
      { label: 'Isolated Topic Threads', icon: ShieldCheck },
      { label: 'Interactive Coding MCQs', icon: Users },
    ],
    emailPlaceholder: 'candidate@domain.com',
    defaultName: 'Verified Candidate',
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
    }, 750);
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
      {/* LEFT STAGE: INTERACTIVE VISUAL ARCHITECTURE SHOWCASE      */}
      {/* ========================================================= */}
      <section className="lg:col-span-7 xl:col-span-7 light-hero border-b lg:border-b-0 lg:border-r border-[#E7E4DC] relative overflow-hidden flex flex-col justify-between p-6 sm:p-8 lg:p-10 xl:p-12">
        <KineticHeroCanvas className="absolute inset-0 w-full h-full opacity-80" density={24} />
        <div className="absolute inset-0 dot-grid-light opacity-40 pointer-events-none" />
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl animate-floatSlow"
          style={{
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.14) 0%, transparent 72%)',
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full blur-3xl animate-floatSlow"
          style={{
            animationDelay: '3s',
            background: 'radial-gradient(circle, rgba(245, 158, 11, 0.14) 0%, transparent 72%)',
          }}
        />

        {/* Crisp Single-Line Top Bar */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <OmniCheckWordmark to="/" size="md" />
          <Link
            to="/"
            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-full bg-white hover:bg-[#FAF9F6] border border-[#E7E4DC] text-xs font-semibold text-stone-700 hover:text-[#141311] transition-colors shadow-2xs whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>Back to Website</span>
          </Link>
        </div>

        {/* Center Visual Illustration Stage */}
        <div className="relative z-10 my-8 lg:my-auto space-y-5 max-w-2xl mx-auto w-full">
          {/* Interactive Scene Switcher Pills synced with Auth Role */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#E7E4DC] shadow-2xs">
              {AUTH_ROLES.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoleIdx(idx)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    roleIdx === idx
                      ? 'bg-[#141311] text-white shadow-2xs'
                      : 'text-stone-600 hover:text-[#141311]'
                  }`}
                >
                  {r.visualTab}
                </button>
              ))}
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              LIVE VISUAL DIAGRAM
            </span>
          </div>

          {/* Elevated 3D Tilt Visual Stage: Real Editorial Studio Photo + Live Animated Architecture */}
          <TiltSpotlightCard
            maxTilt={3}
            className="rounded-3xl bg-white border border-[#E7E4DC] shadow-lift overflow-hidden"
          >
            {/* Photographic Editorial Preview Header */}
            <div className="relative h-36 sm:h-40 w-full overflow-hidden border-b border-[#E7E4DC]">
              {AUTH_ROLES.map((r, idx) => (
                <img
                  key={r.id}
                  src={r.image}
                  alt={r.imageAlt}
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                    idx === roleIdx ? 'opacity-100 scale-100 animate-kenBurns' : 'opacity-0 scale-105'
                  }`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/70 via-[#141311]/15 to-transparent" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 h-10 animate-laserScan"
                style={{
                  background: 'linear-gradient(180deg, rgba(16,185,129,0) 0%, rgba(16,185,129,0.28) 100%)',
                  borderBottom: '2px solid rgba(16,185,129,0.85)',
                }}
              />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md font-mono text-[9.5px] font-bold uppercase tracking-wider text-emerald-800 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  {activeRole.photoTag}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#141311]/85 text-amber-300 font-mono text-[9.5px] font-bold">
                  LIVE TELEMETRY
                </span>
              </div>
            </div>

            {/* Interactive Animated Vector Architecture Diagram */}
            <div className="p-3 sm:p-4 bg-white">
              <AnimatedPanel panelKey={activeRole.id}>
                <OmniCheckVisualScenes scene={activeRole.id} />
              </AnimatedPanel>
            </div>
          </TiltSpotlightCard>

          {/* Concise Visual Caption + 3 Crisp Feature Chips (No Wall of Text) */}
          <AnimatedPanel panelKey={`cap-${activeRole.id}`} className="space-y-3">
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#141311] tracking-tight">
              {activeRole.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeRole.highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E7E4DC] text-xs font-semibold text-stone-700 shadow-2xs whitespace-nowrap"
                  >
                    <Icon className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                );
              })}
            </div>
          </AnimatedPanel>
        </div>

        {/* Bottom Live Operational Strip */}
        <div className="relative z-10 pt-5 border-t border-[#E7E4DC] flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] text-stone-500">
          <span className="inline-flex items-center gap-2 text-emerald-800 font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            ORCHESTRATED MULTI-AGENT CONTROL KERNEL
          </span>
          <span>TLS 1.3 • W3C PROV-O • 3-VALUED LOGIC</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: CRISP WHITE AUTH CARD ON #FAF9F6 CANVAS      */}
      {/* ========================================================= */}
      <section className="lg:col-span-5 xl:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#FAF9F6] relative">
        <div className="w-full max-w-md card shadow-lift overflow-hidden">
          {/* Top Emerald-to-Gold Aura Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />

          <div className="p-7 sm:p-9 space-y-6">
            {/* Compact Animated Company Mark Header */}
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex items-center justify-center shrink-0">
                <OmniCheckLogo size={34} animated />
              </div>
              <div>
                <h2 className="font-display font-extrabold text-2xl text-[#141311] leading-tight">
                  Sign in to OMNI-CHECK
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Choose your role to enter your tailored workspace.
                </p>
              </div>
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
                  className={`relative z-10 py-2 px-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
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
                <span>Sign In as {activeRole.shortLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Instant Sandbox Access Divider */}
            <div className="relative flex items-center justify-center">
              <div className="border-t border-[#E7E4DC] w-full" />
              <span className="bg-white px-3 font-mono text-[10px] uppercase tracking-wider text-stone-400 shrink-0">
                Or Instant Demo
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
