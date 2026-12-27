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
  Video,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';

export const PENDING_TEST_PASSCODE_KEY = 'omnicheck_pending_test_passcode';

export default function HRPortalAccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const urlCode = (searchParams.get('code') || '').trim();
  const urlMode = (searchParams.get('mode') || '').trim().toLowerCase();

  const {
    loading: sessionLoading,
    hrAuthenticated,
    candidateAuthenticated,
    googleClientId,
    signInCandidateGoogle,
    unlockHrWithPassword,
  } = useAuth();

  // Default view is ALWAYS User / Candidate Google OAuth sign-in unless explicitly opened with ?mode=hr
  const [portalView, setPortalView] = useState(urlMode === 'hr' ? 'hr' : 'user'); // 'user' | 'hr'
  const [hrPassword, setHrPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [gsiReady, setGsiReady] = useState(false);

  const googleBtnRef = useRef(null);

  // If opened from an HR invite email link (/portal?code=OC-XXXX-XXXX), preserve passcode for test launch modal
  useEffect(() => {
    if (urlCode) {
      try {
        sessionStorage.setItem(PENDING_TEST_PASSCODE_KEY, urlCode);
      } catch {
        // Ignore storage errors
      }
    }
  }, [urlCode]);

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

  // Mount official Google Identity Services (Sign in with Google) button on default User view
  useEffect(() => {
    if (portalView !== 'user' || !googleClientId || hrAuthenticated || candidateAuthenticated) {
      return undefined;
    }

    let cancelled = false;
    let pollCount = 0;

    const handleCredentialResponse = async (response) => {
      if (!response?.credential) {
        setErrorMsg('Google sign-in did not return a valid credential. Please try again.');
        return;
      }
      setErrorMsg('');
      setSubmitting(true);
      try {
        const result = await signInCandidateGoogle({ credential: response.credential });
        navigate(result?.redirectTo || '/candidate?tab=upcoming', { replace: true });
      } catch (err) {
        setErrorMsg(
          err.response?.data?.message ||
            err.message ||
            'Google verification failed. Please try again.'
        );
        setSubmitting(false);
      }
    };

    const tryInitGoogle = () => {
      if (cancelled) return true;
      const gsi = window.google?.accounts?.id;
      if (!gsi || !googleBtnRef.current) return false;

      gsi.initialize({
        client_id: googleClientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      googleBtnRef.current.innerHTML = '';
      gsi.renderButton(googleBtnRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: Math.min(360, Math.max(260, googleBtnRef.current.offsetWidth || 340)),
      });
      setGsiReady(true);
      return true;
    };

    if (!tryInitGoogle()) {
      const interval = setInterval(() => {
        pollCount += 1;
        if (tryInitGoogle() || pollCount > 40) {
          clearInterval(interval);
        }
      }, 200);
      return () => {
        cancelled = true;
        clearInterval(interval);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [
    portalView,
    googleClientId,
    hrAuthenticated,
    candidateAuthenticated,
    signInCandidateGoogle,
    navigate,
  ]);

  const handleHrUnlockSubmit = async (e) => {
    e.preventDefault();
    const cleanPass = hrPassword.trim();
    if (!cleanPass) {
      setErrorMsg('Please enter the HR Portal password.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const result = await unlockHrWithPassword(cleanPass);
      if (result?.portal === 'hr') {
        navigate('/hr?view=launch', { replace: true });
        return;
      }
      setErrorMsg('Invalid HR Portal password.');
      setSubmitting(false);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'Invalid HR Portal password. Please verify and try again.'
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
            ? portalView === 'hr'
              ? 'AUTHENTICATING HR PORTAL...'
              : 'SIGNING IN WITH GOOGLE...'
            : 'CHECKING SESSION...'
        }
        sublabel={
          portalView === 'hr'
            ? 'Unlocking your protected HR Command Centre.'
            : 'Loading your live, upcoming, and past scheduled assessments.'
        }
      />
    );
  }

  const isHrMode = portalView === 'hr';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6]">
      {/* ========================================================= */}
      {/* LEFT STAGE: CONTEXTUAL PORTAL PREVIEW                     */}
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
            {isHrMode ? (
              <>
                <Briefcase className="h-3 w-3 text-emerald-700" />
                <span>HR COMMAND CENTRE ACCESS</span>
              </>
            ) : (
              <>
                <Video className="h-3 w-3 text-emerald-700" />
                <span>CANDIDATE &amp; USER TEST PORTAL</span>
              </>
            )}
          </div>

          <TiltSpotlightCard
            maxTilt={3}
            spotlightColor="rgba(5, 150, 105, 0.12)"
            className="rounded-3xl bg-white border border-[#E7E4DC] shadow-lift overflow-hidden p-3 sm:p-4"
          >
            <OmniCheckVisualScenes scene={isHrMode ? 'hr' : 'assessment'} />
          </TiltSpotlightCard>

          <div className="space-y-3">
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#141311] tracking-tight">
              {isHrMode
                ? 'Protected HR Command Centre.'
                : 'Sign In With Google to View All Your Scheduled Tests.'}
            </h1>

            <div className="flex flex-wrap items-center gap-2.5">
              {(isHrMode
                ? [
                    { label: 'Launch & Close Drives', icon: Briefcase },
                    { label: 'Ranked Scoreboards & Bulk Emails', icon: CheckCircle2 },
                    { label: 'Real-Time Analytics Studio', icon: ShieldCheck },
                  ]
                : [
                    { label: 'Google OAuth Sign-In', icon: Mail },
                    { label: 'Live, Upcoming & Past Tests', icon: CheckCircle2 },
                    { label: 'Email Passcode Gate on Live Exam', icon: KeyRound },
                  ]
              ).map((item) => {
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
            <ShieldCheck className="h-3.5 w-3.5" />
            {isHrMode ? 'ENCRYPTED HR ADMIN GATE' : 'GOOGLE OAUTH + PER-TEST PASSCODE'}
          </span>
          <span>OMNI-CHECK PORTAL</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: DEFAULT GOOGLE OAUTH + HR PORTAL TOGGLE      */}
      {/* ========================================================= */}
      <section className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#FAF9F6]">
        <div className="w-full max-w-md card shadow-lift overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />

          <div className="p-7 sm:p-9 space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex items-center justify-center shrink-0">
                <OmniCheckLogo size={32} animated />
              </div>
              <div>
                <div className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  {isHrMode ? (
                    <>
                      <Lock className="h-3 w-3" /> HR Admin Authentication
                    </>
                  ) : (
                    <>
                      <Mail className="h-3 w-3" /> User / Candidate Portal
                    </>
                  )}
                </div>
                <h2 className="font-display font-extrabold text-2xl text-[#141311] leading-tight">
                  {isHrMode ? 'Sign in to HR Portal' : 'Sign in with Google'}
                </h2>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* ===================================================== */}
            {/* DEFAULT VIEW: USER / CANDIDATE GOOGLE OAUTH SIGN-IN   */}
            {/* ===================================================== */}
            {!isHrMode ? (
              <div className="space-y-5">
                {urlCode && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-950">
                    <KeyRound className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                        INVITATION LINK DETECTED ({urlCode})
                      </div>
                      <p className="mt-0.5 text-stone-700 leading-relaxed">
                        Sign in with your registered Google email below — you&apos;ll confirm this passcode when launching your live test.
                      </p>
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-600 leading-relaxed">
                  Sign in with your <strong className="text-[#141311]">Google account</strong> to view all <strong className="text-[#141311]">live, upcoming, and past tests</strong> scheduled for your email. To attempt a live test, enter the passcode sent to your email.
                </div>

                {/* Official Google Sign-In Button */}
                <div className="space-y-2.5">
                  {googleClientId ? (
                    <div className="flex flex-col items-center justify-center gap-2.5">
                      <div
                        ref={googleBtnRef}
                        className="w-full flex items-center justify-center min-h-[44px]"
                      />
                      {!gsiReady && (
                        <div className="text-[11px] font-mono text-stone-400">
                          Loading Google Sign-In...
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-900">
                        GOOGLE OAUTH CLIENT ID REQUIRED
                      </div>
                      <p className="text-xs text-amber-900/90 leading-relaxed">
                        Set <code className="font-mono font-bold">VITE_GOOGLE_CLIENT_ID</code> (client) and <code className="font-mono font-bold">GOOGLE_CLIENT_ID</code> (server) to enable Google OAuth.
                      </p>
                    </div>
                  )}
                </div>

                {/* Clear HR Portal Sign-In Option */}
                <div className="pt-4 border-t border-[#E7E4DC] space-y-2.5">
                  <div className="text-center font-mono text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    HR ADMINISTRATOR ACCESS
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setHrPassword('');
                      setPortalView('hr');
                    }}
                    className="btn-secondary w-full py-3 text-xs font-bold text-[#141311] border-[#D6D1C4] hover:border-emerald-500 cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Sign in to HR Portal</span>
                    <ArrowRight className="h-3.5 w-3.5 ml-auto text-stone-400" />
                  </button>
                </div>
              </div>
            ) : (
              /* ===================================================== */
              /* HR PORTAL VIEW: PASSWORD / PASSCODE AUTHENTICATION    */
              /* ===================================================== */
              <form onSubmit={handleHrUnlockSubmit} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-600 leading-relaxed">
                  Enter the authorized <strong className="text-[#141311]">HR Portal password</strong> to unlock drive management, ranked scoreboards, and bulk email dispatch.
                </div>

                <div>
                  <label htmlFor="hr-portal-password" className="field-label">
                    HR Portal Password *
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="hr-portal-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoFocus
                      autoComplete="current-password"
                      placeholder="Enter HR Portal password"
                      value={hrPassword}
                      onChange={(e) => setHrPassword(e.target.value)}
                      className="field pl-10 pr-10 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#141311] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm cursor-pointer"
                >
                  <span>Unlock HR Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setHrPassword('');
                    setGsiReady(false);
                    setPortalView('user');
                  }}
                  className="btn-secondary w-full py-2.5 text-xs cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to User Google Sign-In</span>
                </button>
              </form>
            )}

            <div className="pt-4 border-t border-[#E7E4DC] space-y-4">
              <ContactAccessBox
                compact
                title="Need Help or Enterprise HR Access?"
                subtitle="Reach out directly via Call, Mail, or WhatsApp:"
                subject="OMNI-CHECK HR Portal Access / Support"
                message="Hi Vishnu, I need assistance with OMNI-CHECK HR Portal access."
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
