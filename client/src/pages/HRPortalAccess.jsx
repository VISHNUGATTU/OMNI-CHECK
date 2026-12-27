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
    candidateUser,
    unlockWithPasscode,
  } = useAuth();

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
          : '/hr';
      navigate(hrSafeTarget, { replace: true });
      return;
    }
    if (candidateAuthenticated) {
      const candTarget =
        candidateUser?.portalType === 'interview' && candidateUser?.candidateId
          ? `/interview/${candidateUser.candidateId}`
          : candidateUser?.mode
          ? `/employee?mode=${encodeURIComponent(candidateUser.mode)}`
          : '/employee';
      navigate(candTarget, { replace: true });
    }
  }, [sessionLoading, hrAuthenticated, candidateAuthenticated, candidateUser, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setErrorMsg('Please enter your assigned passcode.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const result = await unlockWithPasscode(passcode.trim());
      if (result.portal === 'hr') {
        navigate('/hr', { replace: true });
      } else {
        navigate(result.redirectTo || '/employee', { replace: true });
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'Invalid passcode. Check the invitation email sent to you or contact the administrator.'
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
        label={submitting ? 'VERIFYING ACCESS PASSCODE...' : 'CHECKING SESSION...'}
        sublabel="Routing you to your isolated OMNI-CHECK workspace."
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
            <KeyRound className="h-3 w-3 text-emerald-700" />
            <span>INVITATION &amp; ACCESS GATEWAY</span>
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
              Enter Your Passcode to Launch Your Assigned Session.
            </h1>

            <div className="flex flex-wrap items-center gap-2.5">
              {[
                { label: 'Candidate Passcode from Email', icon: Mail },
                { label: 'Strict Role Isolation', icon: ShieldCheck },
                { label: 'Encrypted Direct Routing', icon: CheckCircle2 },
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
            ZERO-CLASH PASSCODE ROUTING
          </span>
          <span>CANDIDATE &amp; AUTHORIZED ACCESS</span>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RIGHT STAGE: SINGLE SMART PASSCODE ENTRY                  */}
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
                  <KeyRound className="h-3 w-3" /> Passcode Gateway
                </div>
                <h2 className="font-display font-extrabold text-2xl text-[#141311] leading-tight">
                  Portal Access
                </h2>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-600 leading-relaxed">
              Enter the personal passcode sent to your email (e.g. <code className="font-mono font-bold text-[#141311]">OC-XXXX-XXXX</code>) or your authorized workspace passcode. You will be routed automatically to your exact workspace.
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="portal-passcode" className="field-label">
                  Access Passcode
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
                className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm"
              >
                <span>Continue to Portal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Request Access / Contact Box */}
            <div className="pt-4 border-t border-[#E7E4DC] space-y-4">
              <ContactAccessBox
                compact
                title="Need Enterprise Access or Assistance?"
                subtitle="Reach out directly via Call, Mail, or WhatsApp:"
                subject="OMNI-CHECK Enterprise Access Request"
                message="Hi Vishnu, I would like to request enterprise access to OMNI-CHECK."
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
