import React from 'react';
import { FiLock, FiBriefcase, FiArrowRight } from 'react-icons/fi';
import VerifiedCandidateBanner from './VerifiedCandidateBanner';
import { QUALIFICATION_OPTIONS, GRADUATION_YEAR_OPTIONS } from './modeDetailsConfig';

const EXPERIENCE_OPTIONS = [
  'Fresher (0 yrs)',
  '0–1 Year',
  '1–3 Years',
  '3–5 Years',
  '5+ Years',
];

const NOTICE_PERIOD_OPTIONS = [
  'Immediate',
  '15 Days',
  '30 Days',
  '60 Days',
  '90 Days',
];

export default function HiringDetailsForm({
  hasScheduledInvite,
  assignedCandidateId,
  registeredEmail,
  name,
  onNameChange,
  role,
  isRoleLocked,
  allowedRoles,
  activeSkillsList,
  onRoleChange,
  onSelectRole,
  onUseCustomRole,
  details,
  onDetailsChange,
  validation,
  onNext,
}) {
  const setField = (key, value) => {
    onDetailsChange((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="card overflow-hidden">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669]" />
      <div className="p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#E7E4DC] pb-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full mb-2">
            <FiBriefcase className="w-3 h-3" />
            <span>Step 01 • Hiring Details</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
            Hiring Profile Details
          </h2>
          <p className="text-stone-600 text-sm mt-1">
            Your HR details are already verified. Complete only these hiring-specific fields to continue.
          </p>
        </div>

        <VerifiedCandidateBanner
          hasScheduledInvite={hasScheduledInvite}
          idLabel="Candidate ID"
          displayId={assignedCandidateId}
          name={name}
          email={registeredEmail}
          role={role}
          isRoleLocked={isRoleLocked}
          allowedRoles={allowedRoles}
          activeSkillsList={activeSkillsList}
          accent="emerald"
          onNameChange={onNameChange}
          onRoleChange={onRoleChange}
          onSelectRole={onSelectRole}
          onUseCustomRole={onUseCustomRole}
        />

        {/* Strictly Hiring-Specific Minimal Fields with Dropdowns */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Highest Qualification *
              </label>
              <select
                required
                value={details.highestQualification || ''}
                onChange={(e) => setField('highestQualification', e.target.value)}
                className="field bg-white cursor-pointer"
              >
                <option value="">Select Highest Qualification</option>
                {QUALIFICATION_OPTIONS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Graduation Year *
              </label>
              <select
                required
                value={details.graduationYear || ''}
                onChange={(e) => setField('graduationYear', e.target.value)}
                className="field bg-white font-mono cursor-pointer"
              >
                <option value="">Select Graduation Year</option>
                {GRADUATION_YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Total Relevant Experience *
            </label>
            <div className="flex flex-wrap gap-2">
              {EXPERIENCE_OPTIONS.map((exp) => {
                const active = details.totalExperience === exp;
                return (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => setField('totalExperience', exp)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#141311] text-white border-[#141311]'
                        : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-emerald-400'
                    }`}
                  >
                    {exp}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Notice Period / Availability *
            </label>
            <div className="flex flex-wrap gap-2">
              {NOTICE_PERIOD_OPTIONS.map((np) => {
                const active = details.noticePeriod === np;
                return (
                  <button
                    key={np}
                    type="button"
                    onClick={() => setField('noticePeriod', np)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-emerald-400'
                    }`}
                  >
                    {np}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              GitHub / LinkedIn URL (Optional)
            </label>
            <input
              type="url"
              value={details.portfolioUrl || ''}
              onChange={(e) => setField('portfolioUrl', e.target.value)}
              placeholder="e.g. https://github.com/username"
              className="field font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7E4DC]">
          <div className="text-xs text-stone-500 flex items-center gap-1.5">
            {!validation.isValid && (
              <>
                <FiLock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Required: {validation.missingFields.join(', ')}</span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={!validation.isValid}
            onClick={onNext}
            className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Next: Upload Resume (Compulsory)</span>
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
