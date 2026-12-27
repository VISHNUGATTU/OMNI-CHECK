import React, { useEffect, useState } from 'react';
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
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  Radar,
  Zap,
} from 'lucide-react';

export default function HRPortalAccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    loading: sessionLoading,
    hrAuthenticated,
    hrPasscodeConfigured,
    unlockHr,
  } = useAuth();

  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const targetRoute = location.state?.from || '/platform';

  useEffect(() => {
    if (!sessionLoading && hrAuthenticated) {
      navigate(targetRoute, { replace: true });
    }
  }, [sessionLoading, hrAuthenticated, navigate, targetRoute]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setErrorMsg('Please enter the HR Portal passcode.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      await unlockHr(passcode.trim());
      navigate(targetRoute, { replace: true });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'Incorrect HR Portal passcode. Contact the owner below to request access.'
      );
      setSubmitting(false);
    }
  };

  if (sessionLoading || submitting) {
    return (
      <OmniCheckLoader
        fullScreen
        size="lg"
        accent="amber"
        label={submitting ? 'VERIFYING HR PORTAL PASSCODE...' : 'CHECKING HR SESSION...'}
        sublabel="Validating encrypted access credentials against OMNI-CHECK security kernel."
      />
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6]">
      {/* ========================================================= */}
      {/* LEFT STAGE: PROTECTED HR OPERATING SYSTEM PREVIEW         */}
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-900 shadow-2xs">
            <Lock className="h-3 w-3 text-amber-700" />
            <span>PROTECTED ENTERPRISE HR PLATFORM</span>
          </div>

          <TiltSpotlightCard
            maxTilt={3}
            spotlightColor="rgba(217, 119, 6, 0.12)"
            className="rounded-3xl bg-white border border-[#E7E4DC] shadow-lift overflow-hidden"
          >
            <div className="relative h-36 sm:h-40 w-full overflow-hidden border-b border-[#E7E4DC]">
              <img
                src="/images/module-hr.jpg"
                alt="Enterprise HR command workspace"
                className="w-full h-full object-cover animate-kenBurns"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/70 via-[#141311]/15 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#141311] shadow-sm">
                  HR SUITE • INTERVIEWS • ADAPTIVE TESTS
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-500 text-white font-mono text-[9.5px] font-bold">
                  PASSCODE LOCKED
                </span>
              </div>
            </div>

            <div className="p-3 sm:p-4 bg-white">
              <OmniCheckVisualScenes scene="hr" />
            </div>
          </TiltSpotlightCard>

          <div className="space-y-3">
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#141311] tracking-tight">
              Private Enterprise HR Command &amp; Proctored Interview Suite.
            </h1>

            <div className="flex flex-wrap items-center gap-2.5">
              {[
                { label: '15-Milestone AI Proctoring', icon: Radar },
                { label: 'Sub-50ms Adaptive Assessments', icon: Zap },
                { label: '4 Global HR Modes & PDFs', icon: ShieldCheck },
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
          <span className="inline-flex items-center gap-2 text-amber-800 font-semibold">
            <Lock className="h-3.5 w-3.5" />
            SERVER-ENFORCED PASSCODE PROTECTION
          </span>
          <span>ALL HR URLS &amp; APIS LOCKED</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: PASSCODE ENTRY + CALL / MAIL / WHATSAPP BOX  */}
      {/* ========================================================= */}
      <section className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#FAF9F6]">
        <div className="w-full max-w-md card shadow-lift overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#D97706] to-[#059669]" />

          <div className="p-7 sm:p-9 space-y-6">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                <OmniCheckLogo size={32} animated />
              </div>
              <div>
                <div className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  <Lock className="h-3 w-3" /> Restricted Workspace
                </div>
                <h2 className="font-display font-extrabold text-2xl text-[#141311] leading-tight">
                  HR Portal Access
                </h2>
              </div>
            </div>

            {!hrPasscodeConfigured && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Admin Notice:</strong> Set <code className="font-mono font-bold">HR_PORTAL_PASSCODE</code> in server environment variables to enable unlocking.
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="hr-passcode" className="field-label">
                  HR Portal Passcode
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hr-passcode"
                    type={showPasscode ? 'text' : 'password'}
                    required
                    autoFocus
                    autoComplete="current-password"
                    placeholder="Enter secret HR passcode"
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
                <span>Unlock HR Portal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Request HR Portal Access via Call / Mail / WhatsApp */}
            <div className="pt-4 border-t border-[#E7E4DC] space-y-4">
              <ContactAccessBox
                title="Don't have the passcode? Request HR Access"
                subtitle="Want to explore the HR Interview Suite, Adaptive Assessments & Analytics Console? Contact Vishnu directly—choose Call, Mail, or WhatsApp:"
                subject="Request HR Portal Passcode — OMNI-CHECK"
                message="Hi Vishnu, I would like to request access / a passcode to explore the OMNI-CHECK HR Portal."
              />

              <div className="text-center">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-emerald-800 hover:text-[#141311] transition-colors"
                >
                  Want to test Compliance free instead? Sign in with Google →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
