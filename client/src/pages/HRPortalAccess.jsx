import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  OmniCheckLogo,
  OmniCheckWordmark,
  OmniCheckLoader,
} from '../components/brand/OmniCheckBrand';
import OmniCheckVisualScenes from '../components/brand/OmniCheckVisualScenes';
import KineticHeroCanvas from '../components/ui/KineticHeroCanvas';
import { TiltSpotlightCard } from '../components/ui/MotionPrimitives';
import ContactAccessBox from '../components/auth/ContactAccessBox';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  Mail,
  CheckCircle2,
  Video,
} from 'lucide-react';

export default function HRPortalAccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const urlCode = (searchParams.get('code') || '').trim();
  const {
    loading: sessionLoading,
    hrAuthenticated,
    candidateAuthenticated,
    unlockWithPasscode,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState(urlCode);
  const [showPasscode, setShowPasscode] = useState(Boolean(urlCode));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-redirect already authenticated HR or Candidate users strictly to their own isolated workspace
  useEffect(() => {
    if (sessionLoading) return;
    if (hrAuthenticated) {
      const from = location.state?.from;
      const hrSafeTarget =
        from && (from.startsWith('/hr') || from.startsWith('/analytics') || from.startsWith('/report'))
          ? from
          : '/hr?view=launch';
      navigate(hrSafeTarget, { replace: true });
      return;
    }
    if (candidateAuthenticated) {
      navigate('/candidate?tab=upcoming', { replace: true });
    }
  }, [sessionLoading, hrAuthenticated, candidateAuthenticated, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setErrorMsg('Please enter the passcode sent by HR.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const result = await unlockWithPasscode(passcode.trim(), email.trim());
      if (result.portal === 'hr') {
        navigate('/hr?view=launch', { replace: true });
      } else {
        navigate(result.redirectTo || '/candidate?tab=upcoming', { replace: true });
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'No scheduled test matches this email and passcode. Please verify your registered email and HR code.'
      );
      setSubmitting(false);
    }
  };

  if (sessionLoading || submitting) {
    return (
      <OmniCheckLoader
        fullScreen
        size="lg"
        accent="emerald"
        label={submitting ? 'VERIFYING REGISTERED EMAIL & PASSCODE...' : 'CHECKING SESSION...'}
        sublabel="Matching your email identity and routing you to your isolated OMNI-CHECK portal."
      />
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6]">
      {/* ========================================================= */}
      {/* LEFT STAGE: REAL-TIME PROCTORED ASSESSMENT PREVIEW        */}
      {/* ========================================================= */}
      <section className="lg:col-span-7 light-hero border-b lg:border-b-0 lg:border-r border-[#E7E4DC] relative overflow-hidden flex flex-col justify-between p-6 sm:p-8 lg:p-10 xl:p-12">
        <KineticHeroCanvas className="absolute inset-0 w-full h-full opacity-80" density={22} />
        <div className="absolute inset-0 dot-grid-light opacity-40 pointer-events-none" />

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

        <div className="relative z-10 my-8 lg:my-auto space-y-5 max-w-2xl mx-auto w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-800 shadow-2xs">
            <Video className="h-3 w-3 text-emerald-700" />
            <span>PROCTORED CANDIDATE &amp; ACCESS PORTAL</span>
          </div>

          <TiltSpotlightCard
            maxTilt={3}
            spotlightColor="rgba(5, 150, 105, 0.12)"
            className="rounded-3xl bg-white border border-[#E7E4DC] shadow-lift overflow-hidden p-3 sm:p-4"
          >
            <OmniCheckVisualScenes scene="assessment" />
          </TiltSpotlightCard>

          <div className="space-y-3">
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#141311] tracking-tight">
              Verify Your Registered Email &amp; Passcode to Enter.
            </h1>

            <div className="flex flex-wrap items-center gap-2.5">
              {[
                { label: 'Strict Email Identity Lock', icon: Mail },
                { label: 'Real-Time Webcam & Tab Proctoring', icon: ShieldCheck },
                { label: 'Upcoming Tests & Results History', icon: CheckCircle2 },
              ].map((item) => {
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
          </div>
        </div>

        <div className="relative z-10 pt-5 border-t border-[#E7E4DC] flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] text-stone-500">
          <span className="inline-flex items-center gap-2 text-emerald-800 font-semibold">
            <Lock className="h-3.5 w-3.5" />
            EMAIL-BOUND CANDIDATE VERIFICATION
          </span>
          <span>REAL-TIME PROCTORING KERNEL</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: REGISTERED EMAIL + HR PASSCODE FORM          */}
      {/* ========================================================= */}
      <section className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#FAF9F6]">
        <div className="w-full max-w-md card shadow-lift overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />

          <div className="p-7 sm:p-9 space-y-6">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex items-center justify-center shrink-0">
                <OmniCheckLogo size={32} animated />
              </div>
              <div>
                <div className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <KeyRound className="h-3 w-3" /> Identity Verification
                </div>
                <h2 className="font-display font-extrabold text-2xl text-[#141311] leading-tight">
                  Portal Sign In
                </h2>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-600 leading-relaxed">
              {urlCode ? (
                <>
                  Your invitation code (<code className="font-mono font-bold text-[#141311]">{urlCode}</code>) is detected. Sign in with the <strong className="text-[#141311]">exact email address registered by HR</strong> to view your scheduled test.
                </>
              ) : (
                <>
                  Candidates: enter the <strong className="text-[#141311]">email registered for your test</strong> and the passcode sent by HR. Only tests assigned to your registered email will be shown.
                </>
              )}
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="portal-email" className="field-label">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="portal-email"
                    type="email"
                    autoFocus
                    autoComplete="email"
                    placeholder="Enter email registered for the test"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="field pl-10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="portal-passcode" className="field-label">
                  Passcode Sent by HR *
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="portal-passcode"
                    type={showPasscode ? 'text' : 'password'}
                    required
                    autoComplete="one-time-code"
                    placeholder="e.g. OC-4821-K9PX"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="field pl-10 pr-10 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#141311] cursor-pointer"
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  >
                    {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm"
              >
                <span>Verify &amp; Enter Portal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="pt-4 border-t border-[#E7E4DC] space-y-4">
              <ContactAccessBox
                compact
                title="Need Help or Enterprise Access?"
                subtitle="Reach out directly via Call, Mail, or WhatsApp:"
                subject="OMNI-CHECK Portal Support / Enterprise Access"
                message="Hi Vishnu, I need assistance with OMNI-CHECK portal access."
              />

              <div className="text-center">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-emerald-800 hover:text-[#141311] transition-colors"
                >
                  Open-source Compliance Audit? Sign in with Google →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
