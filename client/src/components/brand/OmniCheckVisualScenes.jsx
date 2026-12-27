import React, { useId } from 'react';

/**
 * Reusable embedded official OMNI-CHECK multi-agent provenance emblem for visual scenes.
 */
function EmbeddedOmniMark({ cx = 316, cy = 212, scale = 0.16, uid }) {
  const half = 256 * scale;
  return (
    <g transform={`translate(${cx - half} ${cy - half}) scale(${scale})`}>
      <defs>
        <mask id={`emb-ring-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">
          <rect width="512" height="512" fill="#FFFFFF" />
          <circle cx="170" cy="107" r="42" fill="#000000" />
          <circle cx="170" cy="405" r="42" fill="#000000" />
        </mask>
        <mask id={`emb-hollow-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">
          <rect width="512" height="512" fill="#FFFFFF" />
          <circle cx="256" cy="256" r="38" fill="#000000" />
        </mask>
      </defs>
      <path
        d="M 391.5 361.9 A 172 172 0 1 1 391.5 150.1"
        stroke="#141311"
        strokeWidth="38"
        strokeLinecap="butt"
        mask={`url(#emb-ring-${uid})`}
      />
      <g mask={`url(#emb-hollow-${uid})`}>
        <line x1="170" y1="107" x2="256" y2="256" stroke="#065F46" strokeWidth="24" />
        <line x1="170" y1="405" x2="256" y2="256" stroke="#065F46" strokeWidth="24" />
        <line x1="256" y1="256" x2="428" y2="256" stroke="#D97706" strokeWidth="24" />
        <circle cx="256" cy="256" r="54" stroke="#059669" strokeWidth="32" />
      </g>
      <circle cx="170" cy="107" r="28" fill="#059669" />
      <circle cx="170" cy="405" r="28" fill="#059669" />
      <circle cx="428" cy="256" r="32" fill="#F59E0B" />
    </g>
  );
}

/**
 * Scene 1: Unified OMNI-CHECK Ecosystem — Shows Policy PDFs + Candidate Resumes
 * flowing into the central OMNI-CHECK Control Kernel and outputting Kleene Proofs,
 * Proctored Interview Intelligence, and 0.0ms Adaptive Assessments.
 */
function UnifiedEcosystemScene({ uid }) {
  return (
    <svg
      viewBox="0 0 640 420"
      className="w-full h-auto block select-none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="OMNI-CHECK Unified Multi-Agent Ecosystem Architecture Illustration"
    >
      <defs>
        <filter id={`sh-${uid}`} x="-12%" y="-12%" width="124%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#141311" floodOpacity="0.06" />
        </filter>
        <radialGradient id={`aura-${uid}`} cx="316" cy="212" r="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <path id={`p-in1-${uid}`} d="M 184 128 C 228 128, 224 196, 260 202" />
        <path id={`p-in2-${uid}`} d="M 184 298 C 228 298, 224 228, 260 222" />
        <path id={`p-out1-${uid}`} d="M 372 198 C 412 194, 408 92, 444 92" />
        <path id={`p-out2-${uid}`} d="M 374 212 L 444 212" />
        <path id={`p-out3-${uid}`} d="M 372 226 C 412 230, 408 332, 444 332" />
      </defs>

      {/* Clean Studio Ivory Background with Subtle Dot Matrix */}
      <rect width="640" height="420" rx="22" fill="#FAF9F6" />
      <circle cx="316" cy="212" r="118" fill={`url(#aura-${uid})`} />

      {/* Header Micro Labels */}
      <text x="24" y="34" fill="#78716C" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        ENTERPRISE INPUTS
      </text>
      <text x="316" y="34" textAnchor="middle" fill="#065F46" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        OMNI-CHECK KERNEL
      </text>
      <text x="616" y="34" textAnchor="end" fill="#B45309" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        VERIFIED OUTPUTS
      </text>

      {/* Base Conduits */}
      <use href={`#p-in1-${uid}`} stroke="#DDD8CC" strokeWidth="2.5" fill="none" />
      <use href={`#p-in2-${uid}`} stroke="#DDD8CC" strokeWidth="2.5" fill="none" />
      <use href={`#p-out1-${uid}`} stroke="#DDD8CC" strokeWidth="2.5" fill="none" />
      <use href={`#p-out2-${uid}`} stroke="#DDD8CC" strokeWidth="2.5" fill="none" />
      <use href={`#p-out3-${uid}`} stroke="#DDD8CC" strokeWidth="2.5" fill="none" />

      {/* Animated Flowing Provenance Streams */}
      <use href={`#p-in1-${uid}`} stroke="#059669" strokeWidth="2.6" fill="none" className="omni-beam-flow" />
      <use href={`#p-in2-${uid}`} stroke="#065F46" strokeWidth="2.6" fill="none" className="omni-beam-flow" />
      <use href={`#p-out1-${uid}`} stroke="#059669" strokeWidth="2.6" fill="none" className="omni-beam-flow-fast" />
      <use href={`#p-out2-${uid}`} stroke="#D97706" strokeWidth="2.6" fill="none" className="omni-beam-flow-fast" />
      <use href={`#p-out3-${uid}`} stroke="#141311" strokeWidth="2.4" fill="none" className="omni-beam-flow-fast" />

      {/* Travelling Data Packets */}
      <circle r="4.5" fill="#059669">
        <animateMotion dur="2s" repeatCount="indefinite">
          <mpath href={`#p-in1-${uid}`} />
        </animateMotion>
      </circle>
      <circle r="4.5" fill="#065F46">
        <animateMotion dur="2s" begin="0.5s" repeatCount="indefinite">
          <mpath href={`#p-in2-${uid}`} />
        </animateMotion>
      </circle>
      <circle r="4.5" fill="#10B981">
        <animateMotion dur="1.7s" repeatCount="indefinite">
          <mpath href={`#p-out1-${uid}`} />
        </animateMotion>
      </circle>
      <circle r="4.5" fill="#F59E0B">
        <animateMotion dur="1.7s" begin="0.4s" repeatCount="indefinite">
          <mpath href={`#p-out2-${uid}`} />
        </animateMotion>
      </circle>
      <circle r="4.5" fill="#141311">
        <animateMotion dur="1.7s" begin="0.8s" repeatCount="indefinite">
          <mpath href={`#p-out3-${uid}`} />
        </animateMotion>
      </circle>

      {/* LEFT CARD 1: Illustrated Policy & Contracts PDF */}
      <g filter={`url(#sh-${uid})`}>
        <rect x="24" y="64" width="160" height="128" rx="16" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.4" />
        {/* Illustrated Mini Document Sheet */}
        <path d="M 40 82 H 72 L 82 92 V 130 H 40 Z" fill="#FAF9F6" stroke="#D6D1C4" strokeWidth="1.3" />
        <path d="M 72 82 V 92 H 82" fill="#E7E4DC" />
        <rect x="47" y="99" width="26" height="4" rx="2" fill="#059669" />
        <rect x="47" y="108" width="22" height="3.5" rx="1.75" fill="#A8A29E" />
        <rect x="47" y="116" width="28" height="3.5" rx="1.75" fill="#D97706" />

        <text x="94" y="97" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">DOCS &amp; RULES</text>
        <text x="94" y="114" fill="#141311" fontSize="12" fontWeight="bold">Policies</text>
        <text x="94" y="129" fill="#78716C" fontSize="9.5">PDF • DOCX</text>

        {/* Pill Tags */}
        <rect x="38" y="146" width="54" height="22" rx="7" fill="#ECFDF5" stroke="#A7F3D0" />
        <text x="65" y="160" textAnchor="middle" fill="#065F46" fontSize="9" fontFamily="monospace" fontWeight="bold">GDPR</text>
        <rect x="98" y="146" width="70" height="22" rx="7" fill="#FFFBEB" stroke="#FDE68A" />
        <text x="133" y="160" textAnchor="middle" fill="#B45309" fontSize="9" fontFamily="monospace" fontWeight="bold">SOC 2</text>
      </g>

      {/* LEFT CARD 2: Illustrated Candidate Resume & Live Video */}
      <g filter={`url(#sh-${uid})`}>
        <rect x="24" y="234" width="160" height="128" rx="16" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.4" />
        {/* Illustrated Candidate Avatar Badge */}
        <rect x="40" y="252" width="42" height="46" rx="11" fill="#F4F1EA" stroke="#E7E4DC" />
        <circle cx="61" cy="268" r="8" fill="#141311" />
        <path d="M 48 291 C 48 282, 74 282, 74 291" fill="#059669" />
        <circle cx="76" cy="258" r="3.5" fill="#10B981" />

        <text x="94" y="266" fill="#B45309" fontSize="8.5" fontFamily="monospace" fontWeight="bold">TALENT &amp; HR</text>
        <text x="94" y="283" fill="#141311" fontSize="12" fontWeight="bold">Candidates</text>
        <text x="94" y="298" fill="#78716C" fontSize="9.5">Resume • Cam</text>

        {/* Illustrated Skill Bars */}
        <rect x="40" y="314" width="128" height="6" rx="3" fill="#F4F1EA" />
        <rect x="40" y="314" width="102" height="6" rx="3" fill="#059669" />
        <rect x="40" y="328" width="128" height="6" rx="3" fill="#F4F1EA" />
        <rect x="40" y="328" width="84" height="6" rx="3" fill="#D97706" />
        <text x="40" y="350" fill="#78716C" fontSize="8.5" fontFamily="monospace">RESUME + LIVE VIDEO</text>
      </g>

      {/* CENTER HUB: Official OMNI-CHECK Orchestrated Control Kernel */}
      <g>
        {/* Rotating Dashed Outer Orbital Ring */}
        <g style={{ transformOrigin: '316px 212px' }} className="omni-orbit-cw">
          <circle cx="316" cy="212" r="78" stroke="#059669" strokeOpacity="0.32" strokeWidth="1.5" strokeDasharray="6 8" fill="none" />
          <circle cx="316" cy="134" r="4" fill="#059669" />
          <circle cx="394" cy="212" r="3.5" fill="#D97706" />
        </g>
        <g style={{ transformOrigin: '316px 212px' }} className="omni-orbit-ccw">
          <circle cx="316" cy="212" r="64" stroke="#D97706" strokeOpacity="0.38" strokeWidth="1.3" strokeDasharray="10 6 3 6" fill="none" />
        </g>

        {/* Frosted Crystal Center Lens */}
        <circle cx="316" cy="212" r="54" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="2" filter={`url(#sh-${uid})`} />
        <EmbeddedOmniMark cx={316} cy={212} scale={0.148} uid={uid} />

        {/* Hub Label Pill */}
        <rect x="252" y="302" width="128" height="24" rx="12" fill="#141311" />
        <text x="316" y="317" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontFamily="monospace" fontWeight="bold" letterSpacing="1">
          CONTROL KERNEL
        </text>
      </g>

      {/* RIGHT CARD 1: 3-Valued Kleene Proof */}
      <g filter={`url(#sh-${uid})`}>
        <rect x="444" y="48" width="172" height="88" rx="15" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.4" />
        <text x="458" y="70" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">01 • KLEENE AUDIT</text>
        <text x="458" y="88" fill="#141311" fontSize="11.5" fontWeight="bold">Zero-Guess Proof</text>
        <rect x="458" y="100" width="46" height="22" rx="6" fill="#ECFDF5" stroke="#6EE7B7" />
        <text x="481" y="114" textAnchor="middle" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">TRUE</text>
        <rect x="510" y="100" width="46" height="22" rx="6" fill="#FFFBEB" stroke="#FCD34D" />
        <text x="533" y="114" textAnchor="middle" fill="#B45309" fontSize="8.5" fontFamily="monospace" fontWeight="bold">UNK</text>
        <rect x="562" y="100" width="42" height="22" rx="6" fill="#FFF1F2" stroke="#FDA4AF" />
        <text x="583" y="114" textAnchor="middle" fill="#BE123C" fontSize="8.5" fontFamily="monospace" fontWeight="bold">ERR</text>
      </g>

      {/* RIGHT CARD 2: Proctored AI Interview & Honeypot */}
      <g filter={`url(#sh-${uid})`}>
        <rect x="444" y="168" width="172" height="88" rx="15" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.4" />
        {/* Mini Live Radar Icon */}
        <circle cx="472" cy="212" r="18" fill="#FAF9F6" stroke="#A7F3D0" strokeWidth="1.5" />
        <circle cx="472" cy="212" r="10" fill="none" stroke="#6EE7B7" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="472" cy="212" r="3.5" fill="#059669" />
        <circle cx="481" cy="204" r="2.8" fill="#D97706" />

        <text x="500" y="191" fill="#B45309" fontSize="8.5" fontFamily="monospace" fontWeight="bold">02 • PROCTOR AI</text>
        <text x="500" y="209" fill="#141311" fontSize="11.5" fontWeight="bold">15 Milestones</text>
        <rect x="500" y="220" width="102" height="20" rx="6" fill="#FFFBEB" stroke="#FDE68A" />
        <text x="551" y="233" textAnchor="middle" fill="#92400E" fontSize="8.5" fontFamily="monospace" fontWeight="bold">HONEYPOT HONEST</text>
      </g>

      {/* RIGHT CARD 3: 0.0s ReadyQueue Adaptive Assessment */}
      <g filter={`url(#sh-${uid})`}>
        <rect x="444" y="288" width="172" height="88" rx="15" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.4" />
        <text x="458" y="310" fill="#141311" fontSize="8.5" fontFamily="monospace" fontWeight="bold">03 • READYQUEUE</text>
        <text x="458" y="328" fill="#141311" fontSize="11.5" fontWeight="bold">~38ms Turn Latency</text>
        <rect x="458" y="340" width="44" height="22" rx="6" fill="#141311" />
        <text x="480" y="354" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="monospace" fontWeight="bold">T1-Q1</text>
        <rect x="507" y="340" width="46" height="22" rx="6" fill="#ECFDF5" stroke="#6EE7B7" />
        <text x="530" y="354" textAnchor="middle" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">MCQ-1</text>
        <rect x="558" y="340" width="46" height="22" rx="6" fill="#FAF9F6" stroke="#E7E4DC" />
        <text x="581" y="354" textAnchor="middle" fill="#57534E" fontSize="8.5" fontFamily="monospace" fontWeight="bold">T1-FU</text>
      </g>

      {/* Bottom Legend Strip */}
      <text x="320" y="402" textAnchor="middle" fill="#78716C" fontSize="9.5" fontFamily="monospace">
        ONE CONTROL KERNEL • COMPLIANCE AUDITING + PROCTORED INTERVIEWS + ZERO-WAIT ASSESSMENTS
      </text>
    </svg>
  );
}

/**
 * Scene 2: Compliance Auditor Visual — Document Stack -> Policy Compiler ->
 * 3-Valued Kleene Logic -> Interactive W3C PROV-O Evidence Lineage Graph.
 */
function ComplianceProofScene({ uid }) {
  return (
    <svg
      viewBox="0 0 640 420"
      className="w-full h-auto block select-none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="OMNI-CHECK Deterministic Compliance and W3C PROV-O Evidence Graph Illustration"
    >
      <defs>
        <filter id={`csh-${uid}`} x="-12%" y="-12%" width="124%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#141311" floodOpacity="0.06" />
        </filter>
        <path id={`cp1-${uid}`} d="M 186 155 C 228 155, 226 196, 260 196" />
        <path id={`cp2-${uid}`} d="M 186 286 C 228 286, 226 232, 260 232" />
        <path id={`cp3-${uid}`} d="M 380 214 L 444 134" />
        <path id={`cp4-${uid}`} d="M 380 214 L 444 214" />
        <path id={`cp5-${uid}`} d="M 380 214 L 444 294" />
      </defs>

      <rect width="640" height="420" rx="22" fill="#FAF9F6" />

      <text x="24" y="34" fill="#78716C" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        SOURCE DOCUMENTS
      </text>
      <text x="320" y="34" textAnchor="middle" fill="#065F46" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        POLICY COMPILER &amp; KLEENE
      </text>
      <text x="616" y="34" textAnchor="end" fill="#B45309" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        W3C PROV-O GRAPH
      </text>

      {/* Flowing Conduits */}
      <use href={`#cp1-${uid}`} stroke="#059669" strokeWidth="2.6" fill="none" className="omni-beam-flow" />
      <use href={`#cp2-${uid}`} stroke="#D97706" strokeWidth="2.6" fill="none" className="omni-beam-flow" />
      <use href={`#cp3-${uid}`} stroke="#059669" strokeWidth="2.6" fill="none" className="omni-beam-flow-fast" />
      <use href={`#cp4-${uid}`} stroke="#D97706" strokeWidth="2.6" fill="none" className="omni-beam-flow-fast" />
      <use href={`#cp5-${uid}`} stroke="#E11D48" strokeWidth="2.4" fill="none" className="omni-beam-flow-fast" />

      <circle r="4.5" fill="#059669">
        <animateMotion dur="1.8s" repeatCount="indefinite"><mpath href={`#cp1-${uid}`} /></animateMotion>
      </circle>
      <circle r="4.5" fill="#D97706">
        <animateMotion dur="1.8s" begin="0.5s" repeatCount="indefinite"><mpath href={`#cp2-${uid}`} /></animateMotion>
      </circle>
      <circle r="4.5" fill="#10B981">
        <animateMotion dur="1.5s" repeatCount="indefinite"><mpath href={`#cp3-${uid}`} /></animateMotion>
      </circle>
      <circle r="4.5" fill="#F59E0B">
        <animateMotion dur="1.5s" begin="0.4s" repeatCount="indefinite"><mpath href={`#cp4-${uid}`} /></animateMotion>
      </circle>

      {/* Illustrated Document 1 */}
      <g filter={`url(#csh-${uid})`}>
        <rect x="26" y="76" width="160" height="134" rx="16" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.4" />
        <rect x="42" y="92" width="128" height="18" rx="6" fill="#ECFDF5" />
        <text x="52" y="104" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">Policy_Rulebook.pdf</text>
        <rect x="42" y="120" width="114" height="7" rx="3.5" fill="#141311" fillOpacity="0.8" />
        <rect x="42" y="135" width="96" height="7" rx="3.5" fill="#059669" />
        <rect x="42" y="150" width="122" height="7" rx="3.5" fill="#D6D1C4" />
        <rect x="42" y="165" width="84" height="7" rx="3.5" fill="#D97706" />
        <text x="42" y="194" fill="#78716C" fontSize="8.5" fontFamily="monospace">r = (t, e, c, τ, q, x, a)</text>
      </g>

      {/* Illustrated Document 2 */}
      <g filter={`url(#csh-${uid})`}>
        <rect x="26" y="232" width="160" height="120" rx="16" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.4" />
        <rect x="42" y="248" width="128" height="18" rx="6" fill="#FFFBEB" />
        <text x="52" y="260" fill="#B45309" fontSize="8.5" fontFamily="monospace" fontWeight="bold">Vendor_Claims.xlsx</text>
        <rect x="42" y="278" width="120" height="7" rx="3.5" fill="#A8A29E" />
        <rect x="42" y="293" width="106" height="7" rx="3.5" fill="#D97706" />
        <rect x="42" y="308" width="92" height="7" rx="3.5" fill="#D6D1C4" />
        <text x="42" y="336" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">14 SPANS EXTRACTED</text>
      </g>

      {/* Center Symbolic Kleene Compiler Box */}
      <g filter={`url(#csh-${uid})`}>
        <rect x="256" y="114" width="128" height="200" rx="22" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
        <EmbeddedOmniMark cx={320} cy={166} scale={0.13} uid={`c-${uid}`} />
        <text x="320" y="218" textAnchor="middle" fill="#141311" fontSize="12" fontWeight="bold">Kleene Logic</text>
        <text x="320" y="234" textAnchor="middle" fill="#78716C" fontSize="9" fontFamily="monospace">T = &#123; TRUE, FALSE, U &#125;</text>
        <rect x="274" y="250" width="92" height="22" rx="8" fill="#ECFDF5" stroke="#A7F3D0" />
        <text x="320" y="264" textAnchor="middle" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">0% GUESSING</text>
        <rect x="274" y="278" width="92" height="20" rx="8" fill="#FAF9F6" stroke="#E7E4DC" />
        <text x="320" y="291" textAnchor="middle" fill="#44403C" fontSize="8" fontFamily="monospace" fontWeight="bold">DETERMINISTIC</text>
      </g>

      {/* Right Provenance Graph Nodes */}
      <g filter={`url(#csh-${uid})`}>
        <rect x="444" y="96" width="172" height="68" rx="14" fill="#FFFFFF" stroke="#6EE7B7" strokeWidth="1.6" />
        <circle cx="464" cy="130" r="9" fill="#059669" />
        <text x="482" y="125" fill="#065F46" fontSize="9.5" fontFamily="monospace" fontWeight="bold">COMPLIANT (T)</text>
        <text x="482" y="142" fill="#57534E" fontSize="9.5">Clause 4.2 Verified</text>
      </g>

      <g filter={`url(#csh-${uid})`}>
        <rect x="444" y="180" width="172" height="68" rx="14" fill="#FFFFFF" stroke="#FCD34D" strokeWidth="1.6" />
        <circle cx="464" cy="214" r="9" fill="#D97706" />
        <text x="482" y="209" fill="#B45309" fontSize="9.5" fontFamily="monospace" fontWeight="bold">UNKNOWN (U)</text>
        <text x="482" y="226" fill="#57534E" fontSize="9.5">Missing Annex B Fact</text>
      </g>

      <g filter={`url(#csh-${uid})`}>
        <rect x="444" y="264" width="172" height="68" rx="14" fill="#FFFFFF" stroke="#FDA4AF" strokeWidth="1.6" />
        <circle cx="464" cy="298" r="9" fill="#E11D48" />
        <text x="482" y="293" fill="#BE123C" fontSize="9.5" fontFamily="monospace" fontWeight="bold">VIOLATION (F)</text>
        <text x="482" y="310" fill="#57534E" fontSize="9.5">Retention &gt; 90 Days</text>
      </g>

      <text x="320" y="396" textAnchor="middle" fill="#78716C" fontSize="9.5" fontFamily="monospace">
        EVERY VERDICT IS LINKED BY DIRECTED EVIDENCE EDGES BACK TO SOURCE CLAUSES
      </text>
    </svg>
  );
}

/**
 * Scene 3: Candidate / Employee Adaptive Engine — Illustrated Resume PDF
 * feeding Dual-Track readyQueue into a live 0.0ms Coding & Interview Browser Card.
 */
function TalentAssessmentScene({ uid }) {
  return (
    <svg
      viewBox="0 0 640 420"
      className="w-full h-auto block select-none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="OMNI-CHECK Resume Prewarm and Zero-Latency Adaptive Interview Illustration"
    >
      <defs>
        <filter id={`tsh-${uid}`} x="-12%" y="-12%" width="124%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#141311" floodOpacity="0.06" />
        </filter>
        <path id={`tp1-${uid}`} d="M 184 198 C 216 198, 218 148, 248 148" />
        <path id={`tp2-${uid}`} d="M 184 232 C 216 232, 218 282, 248 282" />
        <path id={`tp3-${uid}`} d="M 380 148 C 408 148, 408 188, 434 188" />
        <path id={`tp4-${uid}`} d="M 380 282 C 408 282, 408 242, 434 242" />
      </defs>

      <rect width="640" height="420" rx="22" fill="#FAF9F6" />

      <text x="24" y="34" fill="#78716C" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        RESUME INGESTION
      </text>
      <text x="314" y="34" textAnchor="middle" fill="#065F46" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        DUAL-TRACK READYQUEUE
      </text>
      <text x="616" y="34" textAnchor="end" fill="#B45309" fontSize="9.5" fontFamily="monospace" fontWeight="bold" letterSpacing="1.8">
        0.0s INTERVIEW UI
      </text>

      {/* Flowing Conduits */}
      <use href={`#tp1-${uid}`} stroke="#059669" strokeWidth="2.6" fill="none" className="omni-beam-flow" />
      <use href={`#tp2-${uid}`} stroke="#D97706" strokeWidth="2.6" fill="none" className="omni-beam-flow" />
      <use href={`#tp3-${uid}`} stroke="#059669" strokeWidth="2.6" fill="none" className="omni-beam-flow-fast" />
      <use href={`#tp4-${uid}`} stroke="#141311" strokeWidth="2.4" fill="none" className="omni-beam-flow-fast" />

      <circle r="4.5" fill="#059669">
        <animateMotion dur="1.7s" repeatCount="indefinite"><mpath href={`#tp1-${uid}`} /></animateMotion>
      </circle>
      <circle r="4.5" fill="#D97706">
        <animateMotion dur="1.7s" begin="0.45s" repeatCount="indefinite"><mpath href={`#tp2-${uid}`} /></animateMotion>
      </circle>
      <circle r="4.5" fill="#10B981">
        <animateMotion dur="1.3s" repeatCount="indefinite"><mpath href={`#tp3-${uid}`} /></animateMotion>
      </circle>
      <circle r="4.5" fill="#141311">
        <animateMotion dur="1.3s" begin="0.5s" repeatCount="indefinite"><mpath href={`#tp4-${uid}`} /></animateMotion>
      </circle>

      {/* Left Illustrated Candidate Resume Card */}
      <g filter={`url(#tsh-${uid})`}>
        <rect x="24" y="96" width="160" height="236" rx="18" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.5" />
        <circle cx="62" cy="134" r="18" fill="#F4F1EA" stroke="#E7E4DC" />
        <circle cx="62" cy="129" r="6" fill="#141311" />
        <path d="M 51 144 C 51 137, 73 137, 73 144" fill="#059669" />
        <rect x="88" y="122" width="76" height="8" rx="4" fill="#141311" />
        <rect x="88" y="136" width="54" height="6" rx="3" fill="#A8A29E" />

        <line x1="40" y1="168" x2="168" y2="168" stroke="#F0EDE6" strokeWidth="1.5" />
        <text x="40" y="186" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">EXTRACTED SKILLS</text>

        <rect x="40" y="196" width="58" height="22" rx="7" fill="#ECFDF5" stroke="#A7F3D0" />
        <text x="69" y="210" textAnchor="middle" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">Node.js</text>
        <rect x="104" y="196" width="64" height="22" rx="7" fill="#FFFBEB" stroke="#FDE68A" />
        <text x="136" y="210" textAnchor="middle" fill="#B45309" fontSize="8.5" fontFamily="monospace" fontWeight="bold">Systems</text>

        <rect x="40" y="226" width="72" height="22" rx="7" fill="#FAF9F6" stroke="#E7E4DC" />
        <text x="76" y="240" textAnchor="middle" fill="#141311" fontSize="8.5" fontFamily="monospace" fontWeight="bold">React UI</text>
        <rect x="118" y="226" width="50" height="22" rx="7" fill="#ECFDF5" stroke="#A7F3D0" />
        <text x="143" y="240" textAnchor="middle" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">SQL</text>

        <rect x="40" y="266" width="128" height="7" rx="3.5" fill="#D6D1C4" />
        <rect x="40" y="281" width="104" height="7" rx="3.5" fill="#E7E4DC" />
        <rect x="40" y="302" width="128" height="16" rx="8" fill="#141311" />
        <text x="104" y="313" textAnchor="middle" fill="#6EE7B7" fontSize="8" fontFamily="monospace" fontWeight="bold">4 Qs PRE-WARMED</text>
      </g>

      {/* Center Dual-Track Prewarm Workers */}
      <g filter={`url(#tsh-${uid})`}>
        <rect x="248" y="96" width="132" height="104" rx="16" fill="#FFFFFF" stroke="#6EE7B7" strokeWidth="1.6" />
        <text x="262" y="118" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">TRACK A • TOPICS</text>
        <text x="262" y="136" fill="#141311" fontSize="11" fontWeight="bold">Resume Probes</text>
        <rect x="262" y="148" width="104" height="18" rx="6" fill="#ECFDF5" />
        <text x="272" y="160" fill="#065F46" fontSize="8.5" fontFamily="monospace" fontWeight="bold">T1-Q1 • CACHED</text>
        <rect x="262" y="172" width="104" height="18" rx="6" fill="#FAF9F6" stroke="#E7E4DC" />
        <text x="272" y="184" fill="#57534E" fontSize="8.5" fontFamily="monospace" fontWeight="bold">T2-Q1 • CACHED</text>
      </g>

      <g filter={`url(#tsh-${uid})`}>
        <rect x="248" y="228" width="132" height="104" rx="16" fill="#FFFFFF" stroke="#FCD34D" strokeWidth="1.6" />
        <text x="262" y="250" fill="#B45309" fontSize="8.5" fontFamily="monospace" fontWeight="bold">TRACK B • CODE</text>
        <text x="262" y="268" fill="#141311" fontSize="11" fontWeight="bold">Coding MCQs</text>
        <rect x="262" y="280" width="104" height="18" rx="6" fill="#FFFBEB" />
        <text x="272" y="292" fill="#B45309" fontSize="8.5" fontFamily="monospace" fontWeight="bold">MCQ-1 • READY</text>
        <rect x="262" y="304" width="104" height="18" rx="6" fill="#FAF9F6" stroke="#E7E4DC" />
        <text x="272" y="316" fill="#57534E" fontSize="8.5" fontFamily="monospace" fontWeight="bold">T1-FU • ISOLATED</text>
      </g>

      {/* Right Illustrated Browser Assessment Window */}
      <g filter={`url(#tsh-${uid})`}>
        <rect x="434" y="88" width="182" height="252" rx="18" fill="#FFFFFF" stroke="#E7E4DC" strokeWidth="1.5" />
        {/* Window Chrome */}
        <rect x="434" y="88" width="182" height="32" rx="18" fill="#F4F1EA" />
        <rect x="434" y="106" width="182" height="14" fill="#F4F1EA" />
        <circle cx="452" cy="104" r="3.5" fill="#F87171" />
        <circle cx="464" cy="104" r="3.5" fill="#FBBF24" />
        <circle cx="476" cy="104" r="3.5" fill="#34D399" />
        <text x="602" y="107" textAnchor="end" fill="#065F46" fontSize="8" fontFamily="monospace" fontWeight="bold">0.0s WAIT</text>

        {/* Mini Code Block inside Browser */}
        <rect x="448" y="132" width="154" height="72" rx="10" fill="#FAF9F6" stroke="#E7E4DC" />
        <rect x="458" y="144" width="66" height="5.5" rx="2.75" fill="#059669" />
        <rect x="458" y="156" width="114" height="5.5" rx="2.75" fill="#141311" fillOpacity="0.7" />
        <rect x="468" y="168" width="92" height="5.5" rx="2.75" fill="#D97706" />
        <rect x="458" y="180" width="76" height="5.5" rx="2.75" fill="#A8A29E" />
        <rect x="458" y="191" width="44" height="5" rx="2.5" fill="#059669" />

        {/* 4 Interactive MCQ Option Tiles */}
        <rect x="448" y="216" width="73" height="28" rx="8" fill="#FAF9F6" stroke="#E7E4DC" />
        <text x="484" y="233" textAnchor="middle" fill="#57534E" fontSize="9" fontFamily="monospace" fontWeight="bold">A: [1, 2]</text>

        <rect x="529" y="216" width="73" height="28" rx="8" fill="#ECFDF5" stroke="#059669" strokeWidth="1.6" />
        <text x="565" y="233" textAnchor="middle" fill="#065F46" fontSize="9" fontFamily="monospace" fontWeight="bold">B: Async ✓</text>

        <rect x="448" y="252" width="73" height="28" rx="8" fill="#FAF9F6" stroke="#E7E4DC" />
        <text x="484" y="269" textAnchor="middle" fill="#57534E" fontSize="9" fontFamily="monospace" fontWeight="bold">C: null</text>

        <rect x="529" y="252" width="73" height="28" rx="8" fill="#FAF9F6" stroke="#E7E4DC" />
        <text x="565" y="269" textAnchor="middle" fill="#57534E" fontSize="9" fontFamily="monospace" fontWeight="bold">D: Error</text>

        {/* Bottom Submit CTA inside Mockup */}
        <rect x="448" y="294" width="154" height="30" rx="10" fill="#141311" />
        <text x="525" y="313" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
          NEXT TURN • 0.0ms →
        </text>
      </g>

      <text x="320" y="396" textAnchor="middle" fill="#78716C" fontSize="9.5" fontFamily="monospace">
        RESUME-GROUNDED QUESTIONS &amp; DISTINCT CODING MCQS SERVED WITH ZERO WAITING
      </text>
    </svg>
  );
}

/**
 * OmniCheckVisualScenes — Switches smoothly between 3 rich bespoke SVG visual diagrams
 * explaining OMNI-CHECK's architecture visually without walls of text.
 */
export default function OmniCheckVisualScenes({ scene = 'hr' }) {
  const uid = useId().replace(/:/g, '');

  if (scene === 'auditor') return <ComplianceProofScene uid={uid} />;
  if (scene === 'candidate') return <TalentAssessmentScene uid={uid} />;
  return <UnifiedEcosystemScene uid={uid} />;
}
