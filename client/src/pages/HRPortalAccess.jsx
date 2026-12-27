import React, { useEffect, useRef, useState } from 'react';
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

  // Strict 2-step flow:
  // Step 1 ('passcode'): Enter passcode only -> HR unlocks immediately; Candidate advances to Step 2
  // Step 2 ('email'): Enter registered email -> strictly matched against HR-scheduled invite
  const [authStep, setAuthStep] = useState('passcode');
  const [passcode, setPasscode] = useState(urlCode);
  const [email, setEmail] = useState('');
  const [showPasscode, setShowPasscode] = useState(Boolean(urlCode));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const autoCheckedCodeRef = useRef(false);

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

  // If opened from an HR email link (/portal?code=OC-XXXX-XXXX), auto-validate Step 1 passcode
  useEffect(() => {
    if (
      sessionLoading ||
      hrAuthenticated ||
      candidateAuthenticated ||
      !urlCode ||
      autoCheckedCodeRef.current
    ) {
      return;
    }
    autoCheckedCodeRef.current = true;
    let active = true;
    (async () => {
      try {
        const res = await unlockWithPasscode(urlCode, '');
        if (!active) return;
        if (res?.step === 'require_email') {
          setAuthStep('email');
        } else if (res?.portal === 'hr') {
          navigate('/hr?view=launch', { replace: true });
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err.response?.data?.message || 'This invitation passcode is invalid or revoked.'
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [sessionLoading, hrAuthenticated, candidateAuthenticated, urlCode, unlockWithPasscode, navigate]);

  const handleVerifyPasscode = async (e) => {
    e.preventDefault();
    const cleanCode = passcode.trim();
    if (!cleanCode) {
      setErrorMsg('Please enter your access passcode.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const result = await unlockWithPasscode(cleanCode, '');
      if (result?.portal === 'hr' && result?.step === 'unlocked') {
        navigate('/hr?view=launch', { replace: true });
        return;
      }
      if (result?.step === 'require_email') {
        setAuthStep('email');
        setSubmitting(false);
        return;
      }
      setSubmitting(false);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'Invalid passcode. Please check the passcode sent by HR.'
      );
      setSubmitting(false);
    }
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter the email address registered by HR for your test.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const result = await unlockWithPasscode(passcode.trim(), cleanEmail);
      if (result?.portal === 'candidate' && result?.step === 'unlocked') {
        navigate(result.redirectTo || '/candidate?tab=upcoming', { replace: true });
        return;
      }
      setSubmitting(false);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'This email does not match any scheduled test for this passcode.'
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
        label={
          submitting
            ? authStep === 'passcode'
              ? 'VERIFYING PASSCODE...'
              : 'VERIFYING REGISTERED EMAIL...'
            : 'CHECKING SESSION...'
        }
        sublabel="Securing your isolated OMNI-CHECK workspace."
      />
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6]">
      {/* ========================================================= */}
      {/* LEFT STAGE: CLEAN PORTAL PREVIEW                          */}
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
            <span>PROCTORED ACCESS GATEWAY</span>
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
              {authStep === 'passcode'
                ? 'Enter Your Passcode to Continue.'
                : 'Confirm Your Registered Candidate Email.'}
            </h1>

            <div className="flex flex-wrap items-center gap-2.5">
              {[
                { label: 'Step 1: Passcode Validation', icon: KeyRound },
                { label: 'Step 2: Candidate Email Match', icon: Mail },
                { label: 'Live Webcam & Tab Proctoring', icon: ShieldCheck },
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
            2-STEP PASSCODE &amp; EMAIL VERIFICATION
          </span>
          <span>ZERO-CLASH ROUTING</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: CLEAN 2-STEP PASSCODE -> EMAIL CARD          */}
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
                  <KeyRound className="h-3 w-3" />{' '}
                  {authStep === 'passcode' ? 'Step 01 • Passcode' : 'Step 02 • Verify Email'}
                </div>
                <h2 className="font-display font-extrabold text-2xl text-[#141311] leading-tight">
                  {authStep === 'passcode' ? 'Enter Passcode' : 'Verify Your Email'}
                </h2>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* STEP 1: PASSCODE ONLY */}
            {authStep === 'passcode' ? (
              <form onSubmit={handleVerifyPasscode} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-600 leading-relaxed">
                  Enter the access passcode sent to you. Your passcode automatically determines your portal access.
                </div>

                <div>
                  <label htmlFor="portal-passcode" className="field-label">
                    Access Passcode *
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="portal-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      required
                      autoFocus
                      autoComplete="one-time-code"
                      placeholder="Enter your passcode"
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
                  className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm cursor-pointer"
                >
                  <span>Verify Passcode</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              /* STEP 2: REGISTERED CANDIDATE EMAIL VERIFICATION */
              <form onSubmit={handleVerifyEmail} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                        PASSCODE VERIFIED
                      </div>
                      <div className="font-mono text-xs font-extrabold text-[#141311] truncate">
                        {passcode.trim().toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthStep('passcode');
                      setEmail('');
                      setErrorMsg('');
                    }}
                    className="text-[11px] font-semibold text-stone-600 hover:text-[#141311] underline shrink-0 cursor-pointer"
                  >
                    Change
                  </button>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed">
                  Now enter the <strong className="text-[#141311]">exact email address registered by HR</strong> for this test. Only the assigned candidate can enter.
                </p>

                <div>
                  <label htmlFor="portal-email" className="field-label">
                    Registered Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="portal-email"
                      type="email"
                      required
                      autoFocus
                      autoComplete="email"
                      placeholder="your.email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="field pl-10"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm cursor-pointer"
                >
                  <span>Open Candidate Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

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
