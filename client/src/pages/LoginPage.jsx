import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
  ShieldCheck,
  GitBranch,
  CheckCircle2,
  Lock,
  AlertCircle,
} from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    loading: sessionLoading,
    canAccessCompliance,
    complianceUser,
    complianceQuota,
    hrAuthenticated,
    googleClientId,
    signInGoogle,
  } = useAuth();

  const googleBtnRef = useRef(null);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [gsiReady, setGsiReady] = useState(false);

  const redirectTarget = location.state?.from || '/compliance';

  // If user is already authenticated for Compliance, take them directly to /compliance
  useEffect(() => {
    if (!sessionLoading && canAccessCompliance) {
      navigate(redirectTarget, { replace: true });
    }
  }, [sessionLoading, canAccessCompliance, navigate, redirectTarget]);

  // Mount official Google Identity Services (Sign In With Google) button
  useEffect(() => {
    if (!googleClientId || canAccessCompliance) return undefined;

    let cancelled = false;
    let pollCount = 0;

    const handleCredentialResponse = async (response) => {
      if (!response?.credential) {
        setErrorMsg('Google sign-in did not return a valid credential. Please try again.');
        return;
      }
      setErrorMsg('');
      setSigningIn(true);
      try {
        await signInGoogle({ credential: response.credential });
        navigate('/compliance', { replace: true });
      } catch (err) {
        setErrorMsg(
          err.response?.data?.message ||
            err.message ||
            'Google verification failed. Please try again.'
        );
        setSigningIn(false);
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
  }, [googleClientId, canAccessCompliance, signInGoogle, navigate]);

  if (sessionLoading || signingIn) {
    return (
      <OmniCheckLoader
        fullScreen
        size="lg"
        accent="emerald"
        label={signingIn ? 'VERIFYING GOOGLE ACCOUNT...' : 'CHECKING SESSION...'}
        sublabel="Preparing your open-source OMNI-CHECK Compliance workspace."
      />
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6]">
      {/* ========================================================= */}
      {/* LEFT STAGE: OPEN-SOURCE COMPLIANCE VISUAL PREVIEW         */}
      {/* ========================================================= */}
      <section className="lg:col-span-7 light-hero border-b lg:border-b-0 lg:border-r border-[#E7E4DC] relative overflow-hidden flex flex-col justify-between p-6 sm:p-8 lg:p-10 xl:p-12">
        <KineticHeroCanvas className="absolute inset-0 w-full h-full opacity-80" density={22} />
        <div className="absolute inset-0 dot-grid-light opacity-40 pointer-events-none" />

        {/* Single-Line Top Navigation */}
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

        {/* Visual Compliance Illustration */}
        <div className="relative z-10 my-8 lg:my-auto space-y-5 max-w-2xl mx-auto w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-800 shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>OPEN-SOURCE COMPLIANCE AUDIT • 1 FREE TRIAL</span>
          </div>

          <TiltSpotlightCard
            maxTilt={3}
            className="rounded-3xl bg-white border border-[#E7E4DC] shadow-lift overflow-hidden"
          >
            <div className="relative h-36 sm:h-40 w-full overflow-hidden border-b border-[#E7E4DC]">
              <img
                src="/images/module-compliance.jpg"
                alt="Policy contract compliance audit in sunlit workspace"
                className="w-full h-full object-cover animate-kenBurns"
              />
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
                  3-VALUED KLEENE AUDIT ENGINE
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#141311]/85 text-amber-300 font-mono text-[9.5px] font-bold">
                  W3C PROV-O
                </span>
              </div>
            </div>

            <div className="p-3 sm:p-4 bg-white">
              <OmniCheckVisualScenes scene="auditor" />
            </div>
          </TiltSpotlightCard>

          <div className="space-y-3">
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#141311] tracking-tight">
              Test Deterministic Compliance Auditing Free With Google.
            </h1>

            <div className="flex flex-wrap items-center gap-2.5">
              {[
                { label: '1 Free Full Audit Included', icon: CheckCircle2 },
                { label: '3-Valued Logic {T, F, U}', icon: ShieldCheck },
                { label: 'W3C PROV-O Lineage Graph', icon: GitBranch },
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
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            OPEN-SOURCE COMPLIANCE GATEWAY
          </span>
          <span>GOOGLE OAUTH 2.0 • 1 FREE AUDIT / ACCOUNT</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: GOOGLE SIGN-IN CARD                          */}
      {/* ========================================================= */}
      <section className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#FAF9F6]">
        <div className="w-full max-w-md card shadow-lift overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />

          <div className="p-7 sm:p-9 space-y-6">
            {/* Brand Header */}
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex items-center justify-center shrink-0">
                <OmniCheckLogo size={34} animated />
              </div>
              <div>
                <h2 className="font-display font-extrabold text-2xl text-[#141311] leading-tight">
                  Sign in with Google
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Instant access to the open-source Compliance Kernel.
                </p>
              </div>
            </div>

            {/* Clear Free Trial Policy Box */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                HOW ACCESS WORKS
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">
                Sign in with your Google account to run <strong className="text-[#141311]">1 complete Compliance Audit free</strong>—including policy compilation, Kleene verification, and W3C PROV-O graph export. Additional audits require an active OMNI-CHECK plan.
              </p>
            </div>

            {/* Error Alert */}
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Official Google Sign-In Mount */}
            <div className="space-y-3">
              {googleClientId ? (
                <div className="flex flex-col items-center justify-center gap-3">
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
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-900">
                    GOOGLE OAUTH CLIENT ID REQUIRED
                  </div>
                  <p className="text-xs text-amber-900/90 leading-relaxed">
                    Google Sign-In is waiting for <code className="font-mono font-bold">VITE_GOOGLE_CLIENT_ID</code> (client) and <code className="font-mono font-bold">GOOGLE_CLIENT_ID</code> (server) to be added in environment variables.
                  </p>
                </div>
              )}

              {canAccessCompliance && (
                <Link
                  to="/compliance"
                  className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm"
                >
                  <span>
                    Continue to Compliance ({hrAuthenticated ? 'Admin' : complianceUser?.email})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              {complianceQuota && !complianceQuota.canRun && (
                <div className="text-center font-mono text-[11px] text-amber-700 font-semibold">
                  Free audit used (1/1) — upgrade available inside Compliance.
                </div>
              )}
            </div>

            {/* Protected HR Portal Redirect Section */}
            <div className="pt-5 border-t border-[#E7E4DC] space-y-4">
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="h-9 w-9 rounded-xl bg-white border border-[#E7E4DC] text-[#141311] flex items-center justify-center shrink-0">
                    <Lock className="h-4 w-4 text-amber-600" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#141311]">Looking for HR Platform?</div>
                    <div className="text-[11px] text-stone-500">Protected by owner passcode</div>
                  </div>
                </div>
                <Link
                  to="/hr-access"
                  className="btn-secondary text-xs px-3.5 py-2 shrink-0 whitespace-nowrap"
                >
                  <span>HR Portal</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <ContactAccessBox
                compact
                title="Need Unlimited Compliance or Enterprise Access?"
                subtitle="Reach out directly via Call, Mail, or WhatsApp."
                subject="OMNI-CHECK Plan & Compliance Access"
                message="Hi Vishnu, I would like to purchase unlimited OMNI-CHECK Compliance / Enterprise access."
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
