import React, { useState } from 'react';
import { TiltSpotlightCard, RevealSection } from './MotionPrimitives';
import {
  Mail,
  Phone,
  Copy,
  Check,
  ArrowRight,
  ArrowUpRight,
  Award,
  ShieldCheck,
  Activity,
  ScanEye,
  Send,
  MessageSquare,
} from 'lucide-react';
import { FiGithub, FiLinkedin } from 'react-icons/fi';

const INQUIRY_TOPICS = [
  'Enterprise Demo',
  'VPC / Docker Deploy',
  'IEEE / Research',
  'Partnership',
];

const FOUNDER_VENTURES = [
  {
    code: 'OC',
    name: 'OMNI-CHECK',
    tagline: 'Deterministic Compliance & Autonomous HR OS',
    patent: 'Patent App. 202641016876 • IEEE IC4-2027',
    icon: ShieldCheck,
    badgeTone: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    code: 'BS',
    name: 'BioSync AI',
    tagline: 'Clinical Digital Twin & Predictive Healthcare Platform',
    patent: 'Patent App. 202641036816',
    icon: Activity,
    badgeTone: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    code: 'VO',
    name: 'VisOra',
    tagline: 'Biometric Neural Identity & Multi-Sensor Attendance Platform',
    patent: 'Patent App. 202641036876',
    icon: ScanEye,
    badgeTone: 'bg-[#F4F1EA] text-[#141311] border-[#E7E4DC]',
  },
];

export default function FounderContactHub({ founder, onOpenDemo }) {
  const [copiedField, setCopiedField] = useState(null);
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
  });

  const handleCopy = (label, text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`[OMNI-CHECK • ${topic}] Inquiry from ${form.name}`);
    const body = encodeURIComponent(
      `Hi Vishnu,\n\nName: ${form.name}\nEmail: ${form.email}\nOrganization: ${form.company || 'N/A'}\nTopic: ${topic}\n\nMessage:\n${form.message}`
    );
    window.location.href = `mailto:${founder.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const whatsappUrl = `https://wa.me/918341426446?text=${encodeURIComponent(
    'Hi Vishnu, I would like to connect regarding OMNI-CHECK.'
  )}`;

  return (
    <div className="space-y-10">
      {/* Clean Centered Header */}
      <div className="max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200 text-emerald-800 eyebrow mb-3 shadow-2xs">
          <Award className="h-3.5 w-3.5" />
          <span>Founder &amp; Inventor</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#141311] tracking-tight mb-3">
          Connect Directly With the Founder
        </h2>
        <p className="text-stone-600 text-sm sm:text-base">
          Enterprise pilots, private deployments, or strategic partnerships—direct line, no gatekeepers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* ========================================================= */}
        {/* LEFT COLUMN: FOUNDER WORKS & 5 PUBLISHED PATENTS ONLY     */}
        {/* ========================================================= */}
        <RevealSection direction="left" className="lg:col-span-6 flex">
          <TiltSpotlightCard
            maxTilt={2}
            className="w-full rounded-[28px] bg-white border border-[#E7E4DC] shadow-soft p-7 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="space-y-6">
              {/* Founder Identity */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#141311] via-[#065F46] to-[#059669] text-white font-display font-extrabold text-lg flex items-center justify-center shadow-emerald shrink-0">
                    VG
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-[#141311] leading-tight">
                      {founder.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-emerald-800 mt-0.5">
                      Founder — OMNI-CHECK, BioSync AI &amp; VisOra
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 font-mono text-[10px] font-bold text-amber-900 whitespace-nowrap">
                  5 PUBLISHED PATENTS
                </span>
              </div>

              {/* Founded Works List (VisOra, BioSync AI, OMNI-CHECK) */}
              <div className="space-y-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400">
                  FOUNDED PLATFORMS &amp; INVENTIONS
                </div>

                {FOUNDER_VENTURES.map((v) => {
                  const Icon = v.icon;
                  return (
                    <div
                      key={v.name}
                      className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] hover:border-emerald-300 transition-colors flex items-start gap-3.5"
                    >
                      <span
                        className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${v.badgeTone}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display font-bold text-base text-[#141311]">
                            {v.name}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-stone-500">
                            {v.patent}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 mt-0.5">{v.tagline}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Clean Patent & IEEE Summary Strip */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 font-mono text-[10.5px] font-bold text-emerald-900">
                  5 Published Indian Patents
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[10.5px] font-bold text-[#141311]">
                  IEEE IC4-2027 • Scopus Indexed
                </span>
              </div>
            </div>

            {/* Direct Contact Channels */}
            <div className="pt-5 border-t border-[#E7E4DC] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] hover:border-emerald-300 transition-colors">
                  <a
                    href={`mailto:${founder.email}`}
                    className="flex items-center gap-2.5 min-w-0 flex-1"
                  >
                    <span className="h-9 w-9 rounded-xl bg-white border border-[#E7E4DC] text-emerald-700 flex items-center justify-center shrink-0">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-[9.5px] uppercase text-stone-500">Email</div>
                      <div className="text-xs font-bold text-[#141311] truncate">{founder.email}</div>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', founder.email)}
                    className="p-2 rounded-xl bg-white border border-[#E7E4DC] text-stone-500 hover:text-emerald-700 transition-colors shrink-0 cursor-pointer"
                    title="Copy email"
                    aria-label="Copy email address"
                  >
                    {copiedField === 'email' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] hover:border-amber-300 transition-colors">
                  <a
                    href={`tel:${founder.phoneHref}`}
                    className="flex items-center gap-2.5 min-w-0 flex-1"
                  >
                    <span className="h-9 w-9 rounded-xl bg-white border border-[#E7E4DC] text-amber-700 flex items-center justify-center shrink-0">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-[9.5px] uppercase text-stone-500">Phone / WhatsApp</div>
                      <div className="text-xs font-bold text-[#141311] truncate">{founder.phoneDisplay}</div>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', founder.phoneHref)}
                    className="p-2 rounded-xl bg-white border border-[#E7E4DC] text-stone-500 hover:text-amber-700 transition-colors shrink-0 cursor-pointer"
                    title="Copy phone number"
                    aria-label="Copy phone number"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <a
                  href={founder.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-[#E7E4DC] hover:border-emerald-400 text-xs font-bold text-[#141311] hover:text-emerald-800 transition-colors"
                >
                  <FiLinkedin className="h-4 w-4 text-emerald-700" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={founder.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-[#E7E4DC] hover:border-stone-400 text-xs font-bold text-[#141311] transition-colors"
                >
                  <FiGithub className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-xs font-bold text-emerald-900 transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-emerald-700" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </TiltSpotlightCard>
        </RevealSection>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: DIRECT ENTERPRISE INQUIRY FORM              */}
        {/* ========================================================= */}
        <RevealSection direction="right" delay={80} className="lg:col-span-6 flex">
          <div className="w-full rounded-[28px] bg-white border border-[#E7E4DC] shadow-soft overflow-hidden flex flex-col">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />

            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                      DIRECT MESSAGE
                    </span>
                    <h3 className="font-display text-2xl font-extrabold text-[#141311] mt-0.5">
                      Start a Conversation
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenDemo}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] hover:border-emerald-300 text-[11px] font-semibold text-[#141311] transition-colors cursor-pointer"
                  >
                    <span>Book Demo</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-emerald-700" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {INQUIRY_TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        topic === t
                          ? 'bg-[#141311] text-white border-[#141311]'
                          : 'bg-[#FAF9F6] text-stone-600 border-[#E7E4DC] hover:text-[#141311]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {sent ? (
                  <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center space-y-3">
                    <div className="h-11 w-11 rounded-2xl bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto shadow-2xs">
                      <Check className="h-5 w-5" />
                    </div>
                    <h4 className="font-display font-bold text-lg text-[#141311]">
                      Email Draft Ready for {founder.name}
                    </h4>
                    <p className="text-xs text-stone-600">
                      Your mail client opened with your note, or message directly on WhatsApp below.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary text-xs px-4 py-2.5"
                      >
                        <span>Message on WhatsApp</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSent(false);
                          setForm({ name: '', email: '', company: '', message: '' });
                        }}
                        className="btn-secondary text-xs px-4 py-2.5"
                      >
                        Send Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="contact-name" className="field-label">Your Name</label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          placeholder="Alex Rivera"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="field"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="field-label">Work Email</label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          placeholder="alex@company.com"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="field"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-company" className="field-label">Company / Organization</label>
                      <input
                        id="contact-company"
                        type="text"
                        placeholder="Acme Enterprise"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        className="field"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-msg" className="field-label">Message</label>
                      <textarea
                        id="contact-msg"
                        rows={3}
                        required
                        placeholder="Tell Vishnu what you want to deploy or collaborate on..."
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="field resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm"
                    >
                      <Send className="h-4 w-4" />
                      <span>Send Direct Inquiry</span>
                    </button>
                  </form>
                )}
              </div>

              <div className="pt-4 border-t border-[#E7E4DC] flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-stone-500">
                <span>Hyderabad, India • Global Deployments</span>
                <span className="text-emerald-700 font-semibold">Direct Founder Line</span>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </div>
  );
}
