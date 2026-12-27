import React from 'react';
import { Phone, Mail, MessageSquare, ArrowUpRight } from 'lucide-react';

const OWNER_EMAIL = 'gattuvishnuphani@gmail.com';
const OWNER_PHONE_DISPLAY = '+91 83414 26446';
const OWNER_PHONE_TEL = '+918341426446';
const OWNER_WHATSAPP_NUM = '918341426446';

/**
 * ContactAccessBox — Reusable 3-choice access/purchase selector:
 * Dial (Phone Call), Mail (Email), or WhatsApp — anyone can choose their preferred channel.
 */
export default function ContactAccessBox({
  title = 'Need Access? Reach Out Directly',
  subtitle = 'Choose your preferred channel below—call, email, or message on WhatsApp.',
  subject = 'Request HR Portal Access — OMNI-CHECK',
  message = 'Hi Vishnu, I would like to request access to the OMNI-CHECK platform.',
  compact = false,
}) {
  const mailHref = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  const whatsappHref = `https://wa.me/${OWNER_WHATSAPP_NUM}?text=${encodeURIComponent(message)}`;
  const dialHref = `tel:${OWNER_PHONE_TEL}`;

  return (
    <div
      className={`rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] ${
        compact ? 'p-4 space-y-3' : 'p-5 space-y-4'
      }`}
    >
      <div>
        <div className="font-display font-bold text-sm text-[#141311]">{title}</div>
        <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">{subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* 1. Dial Box (Phone Call) */}
        <a
          href={dialHref}
          className="group flex items-center justify-between sm:flex-col sm:items-start gap-2 p-3 rounded-xl bg-white border border-[#E7E4DC] hover:border-amber-400 hover:shadow-card transition-all"
        >
          <div className="flex items-center gap-2.5 sm:w-full sm:justify-between">
            <span className="h-8 w-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <Phone className="h-4 w-4" />
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 group-hover:text-amber-700 hidden sm:block" />
          </div>
          <div className="min-w-0 flex-1 sm:flex-none">
            <div className="text-xs font-bold text-[#141311]">Dial / Call</div>
            <div className="font-mono text-[10px] text-stone-500 truncate">{OWNER_PHONE_DISPLAY}</div>
          </div>
        </a>

        {/* 2. Mail */}
        <a
          href={mailHref}
          className="group flex items-center justify-between sm:flex-col sm:items-start gap-2 p-3 rounded-xl bg-white border border-[#E7E4DC] hover:border-emerald-400 hover:shadow-card transition-all"
        >
          <div className="flex items-center gap-2.5 sm:w-full sm:justify-between">
            <span className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <Mail className="h-4 w-4" />
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 group-hover:text-emerald-700 hidden sm:block" />
          </div>
          <div className="min-w-0 flex-1 sm:flex-none w-full">
            <div className="text-xs font-bold text-[#141311]">Send Mail</div>
            <div className="font-mono text-[10px] text-stone-500 truncate">{OWNER_EMAIL}</div>
          </div>
        </a>

        {/* 3. WhatsApp */}
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between sm:flex-col sm:items-start gap-2 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 hover:bg-emerald-50 hover:border-emerald-400 hover:shadow-card transition-all"
        >
          <div className="flex items-center gap-2.5 sm:w-full sm:justify-between">
            <span className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <MessageSquare className="h-4 w-4" />
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-emerald-700 hidden sm:block" />
          </div>
          <div className="min-w-0 flex-1 sm:flex-none">
            <div className="text-xs font-bold text-emerald-950">WhatsApp</div>
            <div className="font-mono text-[10px] text-emerald-800 truncate">Instant Chat</div>
          </div>
        </a>
      </div>
    </div>
  );
}
