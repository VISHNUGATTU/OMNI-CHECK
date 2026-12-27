import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import { OmniCheckWordmark, KineticLogoCenterpiece } from '../components/brand/OmniCheckBrand';
import {
  RevealSection,
  AnimatedPanel,
  ScrollProgressBar,
  TiltSpotlightCard,
  CountUpMetric,
  KineticWordCycler,
  SmoothScrollEngine,
} from '../components/ui/MotionPrimitives';
import KineticHeroCanvas from '../components/ui/KineticHeroCanvas';
import HeroVisualStage from '../components/ui/HeroVisualStage';
import VisualModuleShowcase from '../components/ui/VisualModuleShowcase';
import TelemetryVisualShowcase from '../components/ui/TelemetryVisualShowcase';
import FounderContactHub from '../components/ui/FounderContactHub';
import OmniCheckLiveCircuit from '../components/ui/OmniCheckLiveCircuit';
import ContactAccessBox from '../components/auth/ContactAccessBox';
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  CheckCircle2,
  Layers,
  Activity,
  Building2,
  Menu,
  X,
  ChevronDown,
  Calculator,
  Globe,
  Mail,
  Phone,
  MapPin,
  Radar,
  FileCheck2,
  Lock,
} from 'lucide-react';

const OmniCheck3DCore = lazy(() => import('../components/ui/OmniCheck3DCore'));

const NAV_LINKS = [
  { label: 'Engine', href: '#live-circuit' },
  { label: 'Telemetry', href: '#platform' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Contact', href: '#contact' },
];

const MARQUEE_ITEMS = [
  '3-VALUED KLEENE SYMBOLIC ENGINE',
  'SUB-50MS PRE-WARMED TURN DELIVERY',
  'W3C PROV-O EVIDENCE GRAPHS',
  'MILESTONE 7 HONEYPOT ANTI-BLUFF',
  'REAL-TIME POLICY-TO-RULE COMPILER',
  'ISOLATED PER-TOPIC CONTEXT THREADS',
  'DUAL-TRACK READYQUEUE PRE-WARMING',
  '4 GLOBAL HR EVALUATION MODES',
];

const CURRENCY_CONFIG = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', locale: 'en-US', rate: 1, country: 'United States' },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', locale: 'en-IN', rate: 84, country: 'India' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', locale: 'de-DE', rate: 0.92, country: 'Europe' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', locale: 'en-GB', rate: 0.79, country: 'United Kingdom' },
  CAD: { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)', locale: 'en-CA', rate: 1.38, country: 'Canada' },
  AUD: { code: 'AUD', symbol: 'A$', label: 'AUD (A$)', locale: 'en-AU', rate: 1.54, country: 'Australia' },
  SGD: { code: 'SGD', symbol: 'S$', label: 'SGD (S$)', locale: 'en-SG', rate: 1.34, country: 'Singapore' },
  AED: { code: 'AED', symbol: 'AED', label: 'AED (د.إ)', locale: 'en-AE', rate: 3.67, country: 'UAE' },
  JPY: { code: 'JPY', symbol: '¥', label: 'JPY (¥)', locale: 'ja-JP', rate: 154, country: 'Japan' },
};

const EUROZONE_COUNTRIES = new Set([
  'AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR',
  'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK',
]);

const COUNTRY_TO_CURRENCY = {
  IN: 'INR',
  US: 'USD',
  GB: 'GBP',
  UK: 'GBP',
  CA: 'CAD',
  AU: 'AUD',
  SG: 'SGD',
  AE: 'AED',
  JP: 'JPY',
};

function resolveCurrencyFromCountry(countryCode, rawCurrencyCode) {
  if (rawCurrencyCode && CURRENCY_CONFIG[rawCurrencyCode]) return rawCurrencyCode;
  const cc = (countryCode || '').toUpperCase();
  if (COUNTRY_TO_CURRENCY[cc]) return COUNTRY_TO_CURRENCY[cc];
  if (EUROZONE_COUNTRIES.has(cc)) return 'EUR';
  return 'USD';
}

function detectCurrencyFromTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Kolkata') || tz.includes('Calcutta')) return { code: 'INR', region: 'India' };
    if (tz.includes('London')) return { code: 'GBP', region: 'United Kingdom' };
    if (tz.startsWith('Europe/')) return { code: 'EUR', region: 'Europe' };
    if (tz.includes('Tokyo')) return { code: 'JPY', region: 'Japan' };
    if (tz.includes('Singapore')) return { code: 'SGD', region: 'Singapore' };
    if (tz.includes('Dubai')) return { code: 'AED', region: 'UAE' };
    if (tz.startsWith('Australia/')) return { code: 'AUD', region: 'Australia' };
    if (tz.includes('Toronto') || tz.includes('Vancouver')) return { code: 'CAD', region: 'Canada' };
  } catch {
    // ignore
  }
  return { code: 'USD', region: 'Global' };
}

function formatMoney(usdAmount, currencyCode, roundToPretty = false) {
  const cfg = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  let converted = usdAmount * cfg.rate;
  if (roundToPretty) {
    if (converted >= 10000) converted = Math.round(converted / 100) * 100;
    else if (converted >= 1000) converted = Math.round(converted / 10) * 10;
    else converted = Math.round(converted);
  } else {
    converted = Math.round(converted);
  }
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      maximumFractionDigits: 0,
    }).format(converted);
  } catch {
    return `${cfg.symbol}${converted.toLocaleString()}`;
  }
}

const FOUNDER_INFO = {
  name: 'Vishnu Phani Gattu',
  role: 'Founder & Inventor — OMNI-CHECK, BioSync AI & VisOra',
  email: 'gattuvishnuphani@gmail.com',
  phoneDisplay: '+91 83414 26446',
  phoneHref: '+918341426446',
  linkedinUrl: 'https://www.linkedin.com/in/vishnu-phani-gattu-0a2881294/',
  linkedinHandle: 'vishnu-phani-gattu',
  githubUrl: 'https://github.com/VISHNUGATTU',
  githubHandle: 'github.com/VISHNUGATTU',
  location: 'Hyderabad, India • Available Worldwide',
};

const HERO_ROTATING_PHRASES = [
  'Zero Hallucinations.',
  'Instant Proof.',
  'Verified Talent.',
  'Sub-50ms Speed.',
];

const ROLLOUT_STEPS = [
  {
    step: '01',
    title: 'Ingest Policies, Roles & Resumes',
    subtitle: 'Drop regulatory rulebooks (PDF, DOCX, XLSX), job requisitions, or Excel rosters into the kernel.',
    badge: 'INGESTION LAYER',
    duration: '< 1.2s Parse',
    progress: 34,
    image: '/images/module-compliance.jpg',
    imageAlt: 'Policy documents and contracts being compiled into formal rules',
    visualTitle: 'Structured Rule & Competency Extraction',
    items: [
      { key: 'Policy Input', val: 'GDPR, SOC2 & Procurement Rulebooks (PDF/DOCX)', tone: 'text-emerald-800' },
      { key: 'Resume Parse', val: 'Project spans extracted & pre-warmed into readyQueue', tone: 'text-amber-800' },
      { key: 'Schema Output', val: 'Validated rules r = (t, e, c, τ, q, x, a, γ, s)', tone: 'text-[#141311]' },
    ],
    route: '/compliance',
    cta: 'Try Document Ingestion',
  },
  {
    step: '02',
    title: 'Multi-Agent Deterministic Execution',
    subtitle: 'Kleene 3-valued rule evaluation runs alongside proctored live interviews and ~38ms adaptive turns.',
    badge: 'EXECUTION KERNEL',
    duration: '~38ms Serve',
    progress: 68,
    image: '/images/module-proctor.jpg',
    imageAlt: 'Live proctored AI interview and deterministic parallel verification',
    visualTitle: 'Parallel Verification & Proctoring Engine',
    items: [
      { key: 'Kleene Logic', val: 'Evaluates TRUE / FALSE / INDETERMINATE with zero guesses', tone: 'text-emerald-800' },
      { key: 'Live Proctor', val: 'WebSocket 15-milestone session & Milestone 7 Honeypot', tone: 'text-amber-800' },
      { key: 'Dual-Track AI', val: 'Background follow-ups pre-buffered two turns ahead', tone: 'text-[#141311]' },
    ],
    route: '/hr-suite',
    cta: 'Explore Execution Suite',
  },
  {
    step: '03',
    title: 'Cryptographic Provenance & Executive Scorecards',
    subtitle: 'Inspect W3C PROV-O evidence graphs, download executive PDF reports, and track org-wide analytics.',
    badge: 'AUDIT & REPORTING',
    duration: '100% Traceable',
    progress: 100,
    image: '/images/founder-studio.jpg',
    imageAlt: 'Executive analytics desk reviewing W3C PROV-O scorecards and reports',
    visualTitle: 'Board-Ready Evidence Bundles & Analytics',
    items: [
      { key: 'W3C PROV-O', val: 'Interactive Document → Policy → Claim lineage graph', tone: 'text-emerald-800' },
      { key: 'HR Scorecards', val: '4-competency verdict & Coding MCQ accuracy PDF', tone: 'text-amber-800' },
      { key: 'Analytics OS', val: 'Live compliance rate, hire ratio & telemetry KPIs', tone: 'text-[#141311]' },
    ],
    route: '/analytics',
    cta: 'Open Analytics Dashboard',
  },
];

const PRICING_TIERS = [
  {
    name: 'Starter',
    tagline: 'Affordable entry for growing hiring teams, startups, and boutique compliance audits.',
    monthlyUsd: 49,
    annualUsd: 39,
    popular: false,
    ctaLabel: 'Launch Platform',
    ctaAction: 'platform',
    paramsSummary: 'Up to 60 assessments • 150 document audits / mo',
    features: [
      'Up to 60 adaptive AI assessments / month (~38ms queue)',
      '150 deterministic compliance document audits / month',
      'Resume PDF parsing & distinct coding MCQ verification',
      'Downloadable executive PDF scorecards',
      'Up to 5 team seats & standard email support',
    ],
  },
  {
    name: 'Business Pro',
    tagline: 'Full multi-agent compliance, proctored AI interviews, and global HR Command Console.',
    monthlyUsd: 149,
    annualUsd: 119,
    popular: true,
    ctaLabel: 'Start in Platform',
    ctaAction: 'platform',
    paramsSummary: 'Up to 300 assessments • 1,000 audits / mo • Unlimited seats',
    features: [
      'Up to 300 adaptive assessments / month (pre-warmed readyQueue)',
      '1,000 compliance audits + full W3C PROV-O graph explorer',
      'Live browser AI interviews & Milestone 7 Honeypot proctoring',
      'All 4 HR Modes (Hiring, Appraisal, Retention, Layoff)',
      'Bulk Excel roster imports, analytics hub & unlimited seats',
    ],
  },
  {
    name: 'Enterprise Kernel',
    tagline: 'Dedicated VPC / Docker on-premise deployment for high-volume regulated organizations.',
    monthlyUsd: null,
    annualUsd: null,
    popular: false,
    ctaLabel: 'Contact for Custom Quote',
    ctaAction: 'demo',
    paramsSummary: 'Unlimited volume • Private VPC / On-Prem Docker • SLA',
    features: [
      'Unlimited assessments, interviews & compliance document runs',
      'Isolated Docker / Kubernetes on-prem deployment',
      'Custom regulatory rule compilers (SOC 2, HIPAA, GDPR)',
      'Zero external data retention & SSO / SAML integration',
      '99.99% uptime SLA & dedicated architecture engineering',
    ],
  },
];

const FAQS = [
  {
    q: 'How does OMNI-CHECK prevent AI hallucinations in compliance audits?',
    a: 'Instead of asking a probabilistic LLM to guess "pass" or "fail", OMNI-CHECK compiles policy clauses into formal symbolic rules and evaluates documents under 3-valued Kleene logic (TRUE, FALSE, INDETERMINATE). Missing evidence is strictly flagged as INDETERMINATE and linked via a W3C PROV-O evidence graph—never guessed.',
  },
  {
    q: 'How do proctored AI interviews detect cheating and technical bluffing?',
    a: 'Live browser interviews combine continuous gaze, tab-focus, and fullscreen telemetry with structured 15-milestone technical questioning—including a Milestone 7 Honeypot probe that introduces a subtle synthetic concept to test honesty before generating a 4-axis hiring scorecard.',
  },
  {
    q: 'How do adaptive assessments keep candidate turn latency under 50ms?',
    a: 'While a candidate completes onboarding or answers the current question, our dual-track readyQueue asynchronously pre-warms upcoming resume-grounded topics and distinct coding MCQs in the background. When the candidate clicks Next, the cached turn serves in ~35–45ms instead of stalling 5–10 seconds.',
  },
  {
    q: 'What parameters determine OMNI-CHECK pricing and ROI?',
    a: 'Pricing scales transparently on two usage parameters—monthly candidate/employee assessments and monthly compliance document audits—with zero hidden per-seat surcharges on Business Pro. Prices localize automatically by IP currency (USD, INR, EUR, GBP, and more).',
  },
  {
    q: 'Is organizational data secure, and can we self-host on-premise?',
    a: 'Yes. OMNI-CHECK runs as decoupled Docker microservices (React Client, Node/Express API, and Python FastAPI AI Engine). Enterprise teams can deploy entirely inside their own private cloud or on-premise VPC with zero external data retention.',
  },
  {
    q: 'What research and intellectual property backs OMNI-CHECK?',
    a: 'OMNI-CHECK is backed by peer-reviewed architecture published at IEEE IC4-2027 (Paper ID 1131, IEEE Xplore & Scopus) and Indian Patent Application No. 202641016876.',
  },
];

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function MarketingLanding() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRollout, setActiveRollout] = useState(0);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  // IP-Based Multi-Currency State
  const [currency, setCurrency] = useState('USD');
  const [geoInfo, setGeoInfo] = useState({ country: 'Global', source: 'detecting' });

  // Real-Time Live Telemetry State
  const [clock, setClock] = useState(() => formatTime(new Date()));
  const [serverStatus, setServerStatus] = useState({
    online: false,
    latencyMs: null,
    activeMode: 'retention',
  });
  const [liveCounters, setLiveCounters] = useState({
    auditsCompleted: 14820,
    interviewsVerified: 6394,
    avgTurnLatencyMs: 12,
  });

  // Interactive ROI Calculator (Transparent Parameter-Driven Model)
  const [monthlyCandidates, setMonthlyCandidates] = useState(40);
  const [monthlyAudits, setMonthlyAudits] = useState(60);
  const [hourlyRateUsd, setHourlyRateUsd] = useState(25);

  // Native <dialog> Enterprise Demo Modal
  const demoDialogRef = useRef(null);
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: '',
    email: '',
    company: '',
    teamSize: '50-250',
    focus: 'Full Operating System (Compliance & HR)',
  });

  // IP-based currency detection
  useEffect(() => {
    let active = true;
    const detectGeoCurrency = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/', {
          signal: AbortSignal.timeout ? AbortSignal.timeout(3500) : undefined,
        });
        if (res.ok) {
          const data = await res.json();
          if (active && (data.country_code || data.currency)) {
            const resolved = resolveCurrencyFromCountry(data.country_code, data.currency);
            setCurrency(resolved);
            setGeoInfo({
              country: data.country_name || CURRENCY_CONFIG[resolved].country,
              source: 'ip',
            });
            return;
          }
        }
      } catch {
        // fallback
      }

      try {
        const res2 = await fetch('https://ipwho.is/', {
          signal: AbortSignal.timeout ? AbortSignal.timeout(3500) : undefined,
        });
        if (res2.ok) {
          const data2 = await res2.json();
          if (active && data2.success) {
            const resolved = resolveCurrencyFromCountry(data2.country_code, data2.currency?.code);
            setCurrency(resolved);
            setGeoInfo({
              country: data2.country || CURRENCY_CONFIG[resolved].country,
              source: 'ip',
            });
            return;
          }
        }
      } catch {
        // fallback
      }

      if (active) {
        const tz = detectCurrencyFromTimezone();
        setCurrency(tz.code);
        setGeoInfo({ country: tz.region, source: 'timezone' });
      }
    };
    detectGeoCurrency();
    return () => {
      active = false;
    };
  }, []);

  // Scroll state
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Live backend health probe
  useEffect(() => {
    let mounted = true;
    const probe = async () => {
      const start = performance.now();
      try {
        const res = await axios.get(`${API_BASE_URL}/settings/mode`, { timeout: 3000 });
        const elapsed = Math.max(1, Math.round(performance.now() - start));
        if (mounted) {
          setServerStatus({
            online: true,
            latencyMs: elapsed,
            activeMode: res.data?.activeMode || 'retention',
          });
        }
      } catch {
        if (mounted) {
          setServerStatus((prev) => ({ ...prev, online: false, latencyMs: null }));
        }
      }
    };
    probe();
    const poll = setInterval(probe, 10000);
    return () => {
      mounted = false;
      clearInterval(poll);
    };
  }, []);

  // Live clock & telemetry ticker
  useEffect(() => {
    const t = setInterval(() => setClock(formatTime(new Date())), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const ticker = setInterval(() => {
      setLiveCounters((prev) => ({
        auditsCompleted: prev.auditsCompleted + Math.floor(Math.random() * 3) + 1,
        interviewsVerified: prev.interviewsVerified + (Math.random() > 0.55 ? 1 : 0),
        avgTurnLatencyMs: 9 + Math.floor(Math.random() * 7),
      }));
    }, 2800);
    return () => clearInterval(ticker);
  }, []);

  const handleManualCurrencyChange = (newCode) => {
    setCurrency(newCode);
    setGeoInfo({ country: CURRENCY_CONFIG[newCode]?.country || 'Global', source: 'manual' });
  };

  const openDemoModal = () => {
    setDemoSubmitted(false);
    setMobileMenuOpen(false);
    const dialog = demoDialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  };

  const closeDemoModal = () => {
    const dialog = demoDialogRef.current;
    if (dialog && dialog.open) dialog.close();
  };

  const currentRollout = ROLLOUT_STEPS[activeRollout] || ROLLOUT_STEPS[0];

  // Transparent ROI & Recommended Plan Math
  const HRS_PER_CANDIDATE = 1.2;
  const HRS_PER_AUDIT = 0.6;
  const hoursSavedPerMonth = Math.round(
    monthlyCandidates * HRS_PER_CANDIDATE + monthlyAudits * HRS_PER_AUDIT
  );
  const manualMonthlyCostUsd = Math.round(hoursSavedPerMonth * hourlyRateUsd);
  const fitsStarter = monthlyCandidates <= 60 && monthlyAudits <= 150;
  const recommendedPlanName = fitsStarter ? 'Starter' : 'Business Pro';
  const recommendedPlanUsd = fitsStarter
    ? annualBilling
      ? 39
      : 49
    : annualBilling
    ? 119
    : 149;
  const netMonthlySavingsUsd = Math.max(0, manualMonthlyCostUsd - recommendedPlanUsd);
  const annualSavingsUsd = netMonthlySavingsUsd * 12;
  const roiMultiple =
    recommendedPlanUsd > 0 ? Math.max(1, Math.round(manualMonthlyCostUsd / recommendedPlanUsd)) : 1;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800 font-sans antialiased overflow-x-clip">
      <SmoothScrollEngine />
      <ScrollProgressBar />
      {/* ========================================================= */}
      {/* CRISP SINGLE-LINE LIGHT STICKY NAVBAR                     */}
      {/* ========================================================= */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/[0.95] backdrop-blur-xl border-b border-[#E7E4DC] shadow-card'
            : 'bg-white/85 backdrop-blur-md border-b border-[#E7E4DC]/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-[72px]">
            {/* Left: Single-line Company Logo + Wordmark */}
            <div className="shrink-0">
              <OmniCheckWordmark to="/" size="md" />
            </div>

            {/* Center: Concise 1-word Single-Line Pill Navigation */}
            <nav
              className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-[#FAF9F6] border border-[#E7E4DC]"
              aria-label="Marketing Navigation"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="h-9 inline-flex items-center px-4 rounded-full text-sm font-medium text-stone-600 hover:text-[#141311] hover:bg-white transition-all whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Right: Uniform-Height Single-Line Action Controls */}
            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <Link
                to="/hr-access"
                className="h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-sm font-semibold border border-[#E7E4DC] bg-white text-[#141311] hover:bg-amber-50 hover:border-amber-300 transition-colors whitespace-nowrap"
              >
                <Lock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                <span>HR Portal</span>
              </Link>

              <Link
                to="/login"
                className="btn-primary btn-primary-shimmer h-10 px-5 text-sm whitespace-nowrap"
              >
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-xl border bg-[#FAF9F6] border-[#E7E4DC] text-[#141311] shrink-0"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E7E4DC] bg-white px-4 py-5 space-y-4 shadow-lift">
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-stone-700 hover:bg-[#FAF9F6]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 border-t border-[#E7E4DC] flex flex-col gap-2.5">
              <Link
                to="/hr-access"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-secondary w-full"
              >
                <Lock className="h-4 w-4 text-amber-700" />
                <span>HR Portal (Passcode)</span>
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full"
              >
                <span>Sign In with Google</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* ========================================================= */}
        {/* FLAGSHIP VISUAL HERO: LIVE CANVAS + INTERACTIVE STUDIO    */}
        {/* ========================================================= */}
        <section className="relative light-hero pt-28 pb-20 sm:pt-32 sm:pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-[#E7E4DC]">
          {/* Interactive 60fps Warm-Ivory Multi-Agent Constellation Canvas */}
          <KineticHeroCanvas className="absolute inset-0 w-full h-full opacity-90" />

          {/* Floating Soft Ambient Mint & Warm Champagne Blobs */}
          <div
            className="pointer-events-none absolute -top-24 left-6 h-[28rem] w-[28rem] rounded-full blur-3xl animate-floatSlow"
            style={{
              background: 'radial-gradient(circle, rgba(16, 185, 129, 0.16) 0%, transparent 72%)',
            }}
          />
          <div
            className="pointer-events-none absolute top-20 right-4 h-[26rem] w-[26rem] rounded-full blur-3xl animate-floatSlow"
            style={{
              animationDelay: '4s',
              background: 'radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, transparent 72%)',
            }}
          />

          <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* LEFT: Executive Headline with Live Kinetic Word Cycler & Count-Up KPIs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-emerald-200 shadow-2xs">
                <Radar className="h-3.5 w-3.5 text-emerald-700" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                  Deterministic Compliance &amp; Talent Intelligence OS
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-[3.65rem] font-extrabold font-display tracking-tight text-[#141311] leading-[1.06]">
                Verify Every Policy.
                <br />
                Evaluate Every Talent.
                <br />
                <KineticWordCycler words={HERO_ROTATING_PHRASES} />
              </h1>

              <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
                The visual enterprise operating system uniting{' '}
                <strong className="text-[#141311] font-semibold">3-valued Kleene compliance auditing</strong>,{' '}
                <strong className="text-[#141311] font-semibold">proctored AI interviews with honeypot traps</strong>, and{' '}
                <strong className="text-[#141311] font-semibold">sub-50ms pre-warmed adaptive assessments</strong>.
              </p>

              {/* Clean Two-Track CTA Row */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/login"
                  className="btn-primary btn-primary-shimmer px-7 py-3.5 text-sm sm:text-base rounded-xl"
                >
                  <span>Try Free Compliance Audit</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/hr-access"
                  className="btn-secondary px-5 py-3.5 text-sm sm:text-base rounded-xl"
                >
                  <Lock className="h-4 w-4 text-amber-700" />
                  <span>HR Portal</span>
                </Link>
              </div>

              {/* Animated Count-Up Executive Metrics Strip */}
              <div className="pt-5 grid grid-cols-3 gap-4 border-t border-[#E7E4DC] max-w-lg">
                <div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#141311]">
                    <CountUpMetric end={99.98} decimals={2} suffix="%" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 mt-0.5">
                    Kleene Determinism
                  </div>
                </div>
                <div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-700">
                    ~38ms
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 mt-0.5">
                    Cached Turn Serve
                  </div>
                </div>
                <div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-amber-600">
                    <CountUpMetric end={14820} suffix="+" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500 mt-0.5">
                    PROV-O Audits Run
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Interactive Photographic + Laser-Scan Multi-Scene Product Studio */}
            <div className="lg:col-span-6">
              <HeroVisualStage clock={clock} />
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* INFINITE HORIZONTAL ENTERPRISE TELEMETRY MARQUEE RIBBON   */}
        {/* ========================================================= */}
        <section
          aria-label="Core Platform Highlights"
          className="py-3.5 bg-[#F4F1EA] border-b border-[#E7E4DC] overflow-hidden select-none marquee-pause"
        >
          <div className="flex w-max animate-marquee">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-3 px-6 font-mono text-[11px] font-semibold tracking-[0.14em] text-stone-700 shrink-0"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </section>

        {/* ========================================================= */}
        {/* FLAGSHIP 3D ARCHITECTURE & ENTERPRISE STUDIO PANORAMA     */}
        {/* ========================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-[#E7E4DC]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left: Live Interactive Three.js 3D Control Kernel */}
              <div className="lg:col-span-5 rounded-3xl light-hero border border-[#E7E4DC] p-6 shadow-soft relative overflow-hidden">
                <div className="absolute inset-0 dot-grid-light opacity-50 pointer-events-none" />
                <div className="relative z-10 flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800 shadow-2xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    INTERACTIVE 3D KERNEL
                  </span>
                  <span className="font-mono text-[10px] text-stone-500">MOVE CURSOR</span>
                </div>

                <Suspense
                  fallback={
                    <div className="w-full h-[290px] sm:h-[320px] flex items-center justify-center relative z-10">
                      <KineticLogoCenterpiece size="md" accent="emerald" />
                    </div>
                  }
                >
                  <OmniCheck3DCore className="w-full h-[290px] sm:h-[320px] relative z-10" />
                </Suspense>

                <div className="relative z-10 pt-3 border-t border-[#E7E4DC] flex items-center justify-between text-xs">
                  <span className="font-display font-bold text-[#141311]">Multi-Agent Provenance Core</span>
                  <span className="font-mono text-[10px] font-bold text-amber-700">KLEENE {`{T, F, U}`}</span>
                </div>
              </div>

              {/* Right: Sunlit Enterprise Visual Panorama + Live Proof Metrics */}
              <div className="lg:col-span-7 space-y-6">
                <div className="relative rounded-3xl overflow-hidden border border-[#E7E4DC] shadow-soft aspect-[16/9] group">
                  <img
                    src="/images/hero-enterprise.jpg"
                    alt="Enterprise engineering, legal, and HR teams working in unison on OMNI-CHECK"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/80 via-[#141311]/15 to-transparent" />
                  <div className="absolute bottom-5 inset-x-5 flex flex-wrap items-end justify-between gap-4">
                    <div className="max-w-md">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800 mb-2">
                        <Building2 className="h-3 w-3" /> BUILT FOR REGULATED ENTERPRISES
                      </span>
                      <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                        One Unified Workspace for Legal, Security &amp; People Leaders.
                      </h2>
                    </div>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-[#141311] font-semibold text-xs shadow-md transition-colors shrink-0"
                    >
                      <span>Try Compliance Free</span>
                      <ArrowRight className="h-3.5 w-3.5 text-emerald-700" />
                    </Link>
                  </div>
                </div>

                {/* Regulated Verticals Strip */}
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    'FinTech & Banking',
                    'Enterprise Legal & GRC',
                    'Healthcare & Pharma',
                    'Global Tech Hiring',
                    'GovTech & Defense',
                  ].map((industry) => (
                    <span
                      key={industry}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] text-xs font-semibold text-stone-700 hover:border-emerald-400 transition-colors"
                    >
                      <Building2 className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{industry}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* BESPOKE INTERACTIVE KINETIC ENGINE SHOWCASE (LIGHT)       */}
        {/* ========================================================= */}
        <section id="live-circuit" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF9F6]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200 text-emerald-800 eyebrow mb-3 shadow-2xs">
                <Cpu className="h-3.5 w-3.5" />
                <span>Interactive Proof &amp; Proctoring Lab</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#141311] tracking-tight mb-4">
                Watch Deterministic Intelligence in Motion
              </h2>
              <p className="text-stone-600 text-base leading-relaxed">
                Click any Kleene logic state below to test live policy routing, observe our rotating honeypot radar, and watch the sub-50ms dual-track queue in action.
              </p>
            </div>

            <OmniCheckLiveCircuit />
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* SINGLE-SCREEN LIVE ANIMATED BENTO TELEMETRY DECK          */}
        {/* ========================================================= */}
        <section id="platform" className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E7E4DC]">
          <div className="max-w-7xl mx-auto">
            <RevealSection className="max-w-2xl mx-auto text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] text-emerald-800 eyebrow mb-3 shadow-2xs">
                <Activity className="h-3.5 w-3.5" />
                <span>Live OS Telemetry</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#141311] tracking-tight mb-3">
                Real-Time Signals at a Glance
              </h2>
              <p className="text-stone-600 text-sm sm:text-base">
                Proof throughput, proctoring integrity, queue latency, and workforce pulse—live.
              </p>
            </RevealSection>

            <TelemetryVisualShowcase
              clock={clock}
              auditsCompleted={liveCounters.auditsCompleted}
              avgTurnLatencyMs={liveCounters.avgTurnLatencyMs}
            />
          </div>
        </section>

        {/* ========================================================= */}
        {/* VISUAL PRODUCT CAPABILITIES SHOWCASE (100% LIGHT CARDS)   */}
        {/* ========================================================= */}
        <section id="capabilities" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF9F6] border-t border-[#E7E4DC]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 eyebrow mb-3">
                <Layers className="h-3.5 w-3.5" />
                <span>Visual Architecture Capabilities</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#141311] tracking-tight mb-4">
                One Operating System. Four Autonomous Kernels.
              </h2>
              <p className="text-stone-600 text-base leading-relaxed">
                Every workflow pairs formal symbolic determinism with real-time visual telemetry so legal, security, and HR leaders act on evidence.
              </p>
            </div>

            <VisualModuleShowcase activeServerMode={serverStatus.activeMode} />
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* INTERACTIVE 3-STEP "HOW IT WORKS" ROLLOUT (LIGHT STUDIO)  */}
        {/* ========================================================= */}
        <section id="rollout" className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E7E4DC]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] text-emerald-800 eyebrow mb-3 shadow-2xs">
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>3-Step Operational Rollout</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#141311] tracking-tight mb-4">
                From Policy &amp; Resume to Verifiable Proof
              </h2>
              <p className="text-stone-600 text-base">
                Click any stage to inspect how OMNI-CHECK orchestrates end-to-end compliance and talent evaluation.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Clickable 3-Step Selector */}
              <div className="lg:col-span-5 space-y-3.5">
                {ROLLOUT_STEPS.map((st, idx) => {
                  const active = idx === activeRollout;
                  return (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setActiveRollout(idx)}
                      className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-white border-emerald-500 shadow-soft ring-2 ring-emerald-500/15'
                          : 'bg-[#FAF9F6] border-[#E7E4DC] hover:bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            active
                              ? 'bg-[#141311] text-white'
                              : 'bg-[#F4F1EA] text-stone-600'
                          }`}
                        >
                          STEP {st.step}
                        </span>
                        <span className="font-mono text-[11px] text-emerald-700 font-semibold">{st.duration}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#141311] mb-1">
                        {st.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                        {st.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right: Synced Interactive Light Execution Preview with Curated Stage Visual */}
              <div className="lg:col-span-7">
                <AnimatedPanel
                  panelKey={currentRollout.step}
                  className="rounded-3xl bg-white border border-[#E7E4DC] shadow-lift relative overflow-hidden"
                >
                  {/* Visual Photographic Header Banner for Each Rollout Step */}
                  <div className="relative h-48 sm:h-56 w-full overflow-hidden border-b border-[#E7E4DC]">
                    <img
                      src={currentRollout.image}
                      alt={currentRollout.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover animate-kenBurns"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/75 via-[#141311]/15 to-transparent" />
                    <div className="absolute top-4 left-5 right-5 flex items-center justify-between gap-3">
                      <span className="px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider bg-white/95 text-emerald-800 border border-emerald-200 shadow-sm">
                        {currentRollout.badge}
                      </span>
                      <span className="px-3 py-1 rounded-full font-mono text-[10px] font-bold bg-[#141311]/90 text-amber-300 shadow-sm">
                        STAGE {currentRollout.step} / 03 • {currentRollout.duration}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-5 right-5">
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                        {currentRollout.visualTitle}
                      </h3>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-5 bg-[#FAF9F6]/60">
                    {/* Smooth Stage Progress Bar */}
                    <div className="w-full h-1.5 rounded-full bg-[#E7E4DC] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706] transition-all duration-500"
                        style={{ width: `${currentRollout.progress}%` }}
                      />
                    </div>

                    <div className="space-y-2.5">
                      {currentRollout.items.map((row) => (
                        <div
                          key={row.key}
                          className="p-3.5 rounded-2xl bg-white border border-[#E7E4DC] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-stone-500">
                            {row.key}
                          </span>
                          <span className={`font-mono text-xs font-bold ${row.tone}`}>
                            {row.val}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <span className="font-mono text-[11px] text-stone-500">
                        Microservices • MongoDB • FastAPI • React
                      </span>
                      <Link
                        to={currentRollout.route}
                        className="btn-primary px-5 py-2.5 text-xs"
                      >
                        <span>{currentRollout.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </AnimatedPanel>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* REAL-TIME TRANSPARENT ROI & PLAN COST ESTIMATOR           */}
        {/* ========================================================= */}
        <section id="roi" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF9F6] border-t border-[#E7E4DC]">
          <RevealSection className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 eyebrow">
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Transparent ROI &amp; Cost Model</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-[#141311] tracking-tight">
                  See Exactly How Pricing &amp; Savings Scale
                </h2>
                <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                  Adjust the 3 cost parameters below to compare manual team hours against an affordable OMNI-CHECK plan in{' '}
                  <strong className="text-[#141311]">{CURRENCY_CONFIG[currency]?.label}</strong>.
                </p>

                <div className="space-y-3.5 pt-2">
                  <div className="p-4 rounded-2xl bg-white border border-[#E7E4DC] shadow-2xs">
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="roi-candidates" className="text-xs font-semibold text-stone-700">
                        1. Candidates Assessed / Month
                      </label>
                      <span className="text-sm font-mono font-bold text-emerald-700">
                        {monthlyCandidates} / mo
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 mb-2">
                      Saves ~{HRS_PER_CANDIDATE} hrs per candidate (screening, coding Q&amp;A &amp; report)
                    </div>
                    <input
                      id="roi-candidates"
                      type="range"
                      min="10"
                      max="300"
                      step="10"
                      value={monthlyCandidates}
                      onChange={(e) => setMonthlyCandidates(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-[#E7E4DC] shadow-2xs">
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="roi-audits" className="text-xs font-semibold text-stone-700">
                        2. Compliance Docs Audited / Month
                      </label>
                      <span className="text-sm font-mono font-bold text-amber-700">
                        {monthlyAudits} / mo
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 mb-2">
                      Saves ~{HRS_PER_AUDIT} hrs per document (clause check &amp; evidence mapping)
                    </div>
                    <input
                      id="roi-audits"
                      type="range"
                      min="10"
                      max="500"
                      step="10"
                      value={monthlyAudits}
                      onChange={(e) => setMonthlyAudits(Number(e.target.value))}
                      className="w-full accent-amber-600 cursor-pointer"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-[#E7E4DC] shadow-2xs">
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="roi-rate" className="text-xs font-semibold text-stone-700">
                        3. Avg. Reviewer Hourly Cost
                      </label>
                      <span className="text-sm font-mono font-bold text-[#141311]">
                        {formatMoney(hourlyRateUsd, currency, false)} / hr
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 mb-2">
                      Blended engineering, HR &amp; legal review rate in your region
                    </div>
                    <input
                      id="roi-rate"
                      type="range"
                      min="10"
                      max="80"
                      step="5"
                      value={hourlyRateUsd}
                      onChange={(e) => setHourlyRateUsd(Number(e.target.value))}
                      className="w-full accent-stone-800 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 card p-7 sm:p-9 shadow-soft space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E7E4DC]">
                  <div>
                    <span className="font-mono text-xs uppercase tracking-wider text-stone-500">
                      Net Annual Savings After Plan Cost ({currency})
                    </span>
                    <div className="text-4xl sm:text-5xl font-extrabold font-display gradient-text mt-1">
                      {formatMoney(annualSavingsUsd, currency, false)}
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full font-mono text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    ~{roiMultiple}× ROI
                  </span>
                </div>

                {/* Transparent Side-by-Side Cost Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <div className="text-xs text-stone-500 font-medium">Current Manual Review Cost</div>
                    <div className="font-display text-2xl font-extrabold text-[#141311] mt-1">
                      {formatMoney(manualMonthlyCostUsd, currency, false)}
                      <span className="text-xs font-mono font-normal text-stone-500"> / mo</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      {hoursSavedPerMonth.toLocaleString()} hrs × {formatMoney(hourlyRateUsd, currency, false)}/hr
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                    <div className="text-xs text-emerald-900 font-semibold">
                      Recommended: {recommendedPlanName} Plan
                    </div>
                    <div className="font-display text-2xl font-extrabold text-emerald-800 mt-1">
                      {formatMoney(recommendedPlanUsd, currency, true)}
                      <span className="text-xs font-mono font-normal text-emerald-700"> / mo</span>
                    </div>
                    <div className="text-[11px] text-emerald-800 font-medium mt-0.5">
                      Covers {monthlyCandidates} assessments &amp; {monthlyAudits} audits
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <div className="text-xs text-stone-500 font-medium">Team Hours Saved</div>
                    <div className="font-display text-xl font-extrabold text-[#141311] mt-0.5">
                      {hoursSavedPerMonth.toLocaleString()} hrs / mo
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <div className="text-xs text-stone-500 font-medium">Cached Turn Speed</div>
                    <div className="font-display text-xl font-extrabold text-[#141311] mt-0.5">
                      ~38 ms
                    </div>
                  </div>
                </div>

                {/* Explicit Formula Transparency Bar */}
                <div className="px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[11px] text-stone-600">
                  <strong className="text-[#141311]">Formula:</strong> ({monthlyCandidates} × {HRS_PER_CANDIDATE}h + {monthlyAudits} × {HRS_PER_AUDIT}h) × {formatMoney(hourlyRateUsd, currency, false)}/hr − {formatMoney(recommendedPlanUsd, currency, true)}/mo plan
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-stone-500 max-w-sm">
                    Test 1 Compliance audit free with Google, or request HR Portal access.
                  </p>
                  <Link to="/login" className="btn-primary px-5 py-3 text-sm">
                    <span>Try Free Compliance Audit</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* LOCALIZED IP MULTI-CURRENCY PRICING                       */}
        {/* ========================================================= */}
        <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E7E4DC]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] text-emerald-800 eyebrow mb-3 shadow-2xs">
                <Globe className="h-3.5 w-3.5" />
                <span>Localized Enterprise Pricing</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#141311] tracking-tight mb-4">
                Scale Compliance &amp; Hiring Predictably
              </h2>
              <p className="text-stone-600 text-base mb-7">
                Automatically localized via IP address. Switch billing cycle or currency anytime below.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="inline-flex items-center gap-2 p-1.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setAnnualBilling(false)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      !annualBilling ? 'bg-[#141311] text-white' : 'text-stone-600 hover:text-[#141311]'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnnualBilling(true)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                      annualBilling ? 'bg-[#141311] text-white' : 'text-stone-600 hover:text-[#141311]'
                    }`}
                  >
                    <span>Annual</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900">
                      Save 17%
                    </span>
                  </button>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-600 shadow-2xs">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                  <label htmlFor="pricing-currency" className="sr-only">
                    Pricing Currency
                  </label>
                  <select
                    id="pricing-currency"
                    value={currency}
                    onChange={(e) => handleManualCurrencyChange(e.target.value)}
                    className="bg-transparent font-mono text-xs font-semibold text-[#141311] focus:outline-none cursor-pointer pr-1"
                    title={geoInfo.source === 'ip' ? `Auto-detected from IP (${geoInfo.country})` : geoInfo.country}
                  >
                    {Object.values(CURRENCY_CONFIG).map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {PRICING_TIERS.map((tier) => {
                const usdPrice = annualBilling ? tier.annualUsd : tier.monthlyUsd;
                return (
                  <TiltSpotlightCard
                    key={tier.name}
                    maxTilt={3}
                    spotlightColor={tier.popular ? 'rgba(5, 150, 105, 0.14)' : 'rgba(217, 119, 6, 0.09)'}
                    className={`relative rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all ${
                      tier.popular
                        ? 'bg-white border-2 border-emerald-600 shadow-lift'
                        : 'card bg-[#FAF9F6]/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <h3 className="text-xl font-bold font-display text-[#141311]">
                          {tier.name}
                        </h3>
                        {tier.popular && (
                          <span className="px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white shadow-xs shrink-0 whitespace-nowrap">
                            Most Popular
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed mb-4">{tier.tagline}</p>

                      {tier.paramsSummary && (
                        <div className="mb-5 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[10.5px] font-semibold text-emerald-800">
                          {tier.paramsSummary}
                        </div>
                      )}

                      <div className="mb-7 pb-6 border-b border-[#E7E4DC]">
                        {usdPrice !== null ? (
                          <div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-4xl font-extrabold font-display text-[#141311]">
                                {formatMoney(usdPrice, currency, true)}
                              </span>
                              <span className="text-xs text-stone-500 font-mono">/ month</span>
                            </div>
                            <div className="text-[11px] text-stone-500 mt-1 font-mono">
                              {annualBilling ? 'Billed annually' : 'Billed monthly'} • {currency}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="text-4xl font-extrabold font-display text-[#141311]">
                              Custom
                            </div>
                            <div className="text-[11px] text-stone-500 mt-1 font-mono">
                              Dedicated VPC / SLA
                            </div>
                          </div>
                        )}
                      </div>

                      <ul className="space-y-3 mb-8 text-sm text-stone-700">
                        {tier.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {tier.ctaAction === 'platform' ? (
                      <Link
                        to="/login"
                        className={`w-full py-3.5 px-5 rounded-xl text-sm font-bold ${
                          tier.popular ? 'btn-primary btn-primary-shimmer' : 'btn-secondary'
                        }`}
                      >
                        <span>Sign In to Start</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={openDemoModal}
                        className="w-full py-3.5 px-5 rounded-xl text-sm font-bold bg-[#141311] hover:bg-emerald-900 text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <span>{tier.ctaLabel}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    )}
                  </TiltSpotlightCard>
                );
              })}
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* CONTACT FOUNDER & ARCHITECT (VISHNU PHANI GATTU)          */}
        {/* ========================================================= */}
        <section id="contact" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF9F6] border-t border-[#E7E4DC]">
          <div className="max-w-7xl mx-auto">
            <FounderContactHub founder={FOUNDER_INFO} onOpenDemo={openDemoModal} />
          </div>
        </section>

        {/* ========================================================= */}
        {/* FAQ ACCORDION                                             */}
        {/* ========================================================= */}
        <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E7E4DC]">
          <RevealSection className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <span className="eyebrow text-emerald-700">Frequently Asked Questions</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-[#141311] mt-2">
                Architecture &amp; Deployment Answers
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] open:bg-white open:border-emerald-300 open:shadow-card transition-all"
                >
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 text-sm sm:text-base font-semibold text-[#141311]">
                    <span>{item.q}</span>
                    <ChevronDown className="h-4 w-4 text-stone-500 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <div className="px-6 pb-5 text-sm text-stone-600 leading-relaxed border-t border-[#E7E4DC] pt-4">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </RevealSection>
        </section>
      </main>

      {/* ========================================================= */}
      {/* ENTERPRISE LIGHT FOOTER                                   */}
      {/* ========================================================= */}
      <footer className="border-t border-[#E7E4DC] bg-[#FAF9F6] py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-[#E7E4DC]">
          <div className="md:col-span-2 space-y-3">
            <OmniCheckWordmark to="/" subtitle="Compliance & Talent OS" />
            <p className="text-xs sm:text-sm text-stone-600 max-w-md leading-relaxed">
              Orchestrated Multi-agent Network for Intelligence, Compliance, HR Evaluation, and Control Kernel.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-stone-600">
              <a href={`mailto:${FOUNDER_INFO.email}`} className="inline-flex items-center gap-1.5 hover:text-emerald-700 font-medium">
                <Mail className="h-3.5 w-3.5" />
                <span>{FOUNDER_INFO.email}</span>
              </a>
              <a href={`tel:${FOUNDER_INFO.phoneHref}`} className="inline-flex items-center gap-1.5 hover:text-emerald-700 font-medium">
                <Phone className="h-3.5 w-3.5" />
                <span>{FOUNDER_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="eyebrow text-[#141311] mb-3.5">Operating System</h3>
            <ul className="space-y-2.5 text-sm text-stone-600">
              <li><Link to="/platform" className="hover:text-emerald-700 font-medium">Command Overview</Link></li>
              <li><Link to="/analytics" className="hover:text-emerald-700">Analytics Dashboard</Link></li>
              <li><Link to="/compliance" className="hover:text-emerald-700">Compliance Kernel</Link></li>
              <li><Link to="/hr-suite" className="hover:text-emerald-700">HR Interview Suite</Link></li>
              <li><Link to="/employee" className="hover:text-emerald-700">Adaptive Assessment</Link></li>
              <li><Link to="/hr" className="hover:text-emerald-700">HR Command Console</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-[#141311] mb-3.5">Access</h3>
            <ul className="space-y-2.5 text-sm text-stone-600">
              <li><Link to="/login" className="hover:text-emerald-700 font-medium">Sign In (Compliance Trial)</Link></li>
              <li><Link to="/hr-access" className="hover:text-emerald-700 font-medium">HR Portal (Passcode)</Link></li>
              <li><a href={FOUNDER_INFO.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-700">LinkedIn ({FOUNDER_INFO.linkedinHandle})</a></li>
              <li><a href={FOUNDER_INFO.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-700">GitHub ({FOUNDER_INFO.githubHandle})</a></li>
              <li>
                <button type="button" onClick={openDemoModal} className="hover:text-emerald-700">
                  Request Access / Buy Plan
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} OMNI-CHECK. All rights reserved.</p>
          <p className="font-mono">Deterministic Enterprise OS • W3C PROV-O Verified</p>
        </div>
      </footer>

      {/* ========================================================= */}
      {/* NATIVE HTML <dialog> — BOOK ENTERPRISE DEMO MODAL         */}
      {/* ========================================================= */}
      <dialog
        ref={demoDialogRef}
        onClick={(e) => {
          if (e.target === demoDialogRef.current) closeDemoModal();
        }}
        className="w-full max-w-lg rounded-3xl border border-[#E7E4DC] bg-white text-[#141311] p-0 shadow-lift backdrop:bg-stone-900/35 backdrop:backdrop-blur-sm overflow-hidden"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <span className="eyebrow text-emerald-700">Enterprise Walkthrough</span>
              <h2 className="text-2xl font-bold font-display text-[#141311] mt-1">
                Book an OMNI-CHECK Demo
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Direct line: {FOUNDER_INFO.email} • {FOUNDER_INFO.phoneDisplay}
              </p>
            </div>
            <button
              type="button"
              onClick={closeDemoModal}
              className="p-2 rounded-xl bg-[#FAF9F6] hover:bg-[#F4F1EA] text-stone-600 hover:text-[#141311]"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {demoSubmitted ? (
            <div className="py-6 text-center space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold font-display text-[#141311]">Request Received</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Thanks, <strong className="text-[#141311]">{demoForm.name}</strong>! {FOUNDER_INFO.name} will reach out at{' '}
                <strong className="text-emerald-700">{demoForm.email}</strong> shortly.
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                <Link to="/login" onClick={closeDemoModal} className="btn-primary px-5 py-2.5 text-sm">
                  <span>Try Free Compliance Audit</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" onClick={closeDemoModal} className="btn-secondary px-4 py-2.5 text-sm">
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setDemoSubmitted(true);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="demo-name" className="field-label">Full Name</label>
                  <input
                    id="demo-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Alex Rivera"
                    value={demoForm.name}
                    onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="demo-email" className="field-label">Work Email</label>
                  <input
                    id="demo-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="alex@company.com"
                    value={demoForm.email}
                    onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                    className="field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="demo-company" className="field-label">Company</label>
                  <input
                    id="demo-company"
                    type="text"
                    required
                    autoComplete="organization"
                    placeholder="Acme Corp"
                    value={demoForm.company}
                    onChange={(e) => setDemoForm({ ...demoForm, company: e.target.value })}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="demo-size" className="field-label">Team Size</label>
                  <select
                    id="demo-size"
                    value={demoForm.teamSize}
                    onChange={(e) => setDemoForm({ ...demoForm, teamSize: e.target.value })}
                    className="field"
                  >
                    <option value="1-50">1–50 employees</option>
                    <option value="50-250">50–250 employees</option>
                    <option value="250-1000">250–1,000 employees</option>
                    <option value="1000+">1,000+ employees</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="demo-focus" className="field-label">Primary Interest</label>
                <select
                  id="demo-focus"
                  value={demoForm.focus}
                  onChange={(e) => setDemoForm({ ...demoForm, focus: e.target.value })}
                  className="field"
                >
                  <option>Full Operating System (Compliance &amp; HR)</option>
                  <option>Deterministic Document Compliance Auditing</option>
                  <option>Live Proctored AI Interviews</option>
                  <option>OMNI-CHECK Adaptive Talent Assessments</option>
                  <option>On-Premise Docker / Enterprise Kernel</option>
                </select>
              </div>

              <div className="pt-2">
                <ContactAccessBox
                  compact
                  title="Or Reach Out Immediately"
                  subtitle="Choose Call, Mail, or WhatsApp:"
                  subject="OMNI-CHECK Plan / Access Request"
                  message="Hi Vishnu, I would like to discuss OMNI-CHECK pricing or request HR Portal access."
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button type="button" onClick={closeDemoModal} className="btn-ghost text-sm">
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-5 py-2.5 text-sm">
                  <span>Request Demo</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
