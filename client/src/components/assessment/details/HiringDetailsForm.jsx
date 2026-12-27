import React from 'react';
import { FiLock, FiBriefcase, FiArrowRight } from 'react-icons/fi';
import RoleFieldSelector from './RoleFieldSelector';

const EMPLOYMENT_STATUS_OPTIONS = [
  'Student / Fresher',
  'Working Professional',
  'Serving Notice / Immediately Available',
];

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
  const isStudent = details.employmentStatus === 'Student / Fresher';

  const setField = (key, value) => {
    onDetailsChange((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="card overflow-hidden">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669]" />
      <div className="p-6 sm:p-8 space-y-6">
        {/* Hiring Mode Specific Header */}
        <div className="border-b border-[#E7E4DC] pb-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full mb-2">
              <FiBriefcase className="w-3 h-3" />
              <span>Step 01 • External Recruitment Drive</span>
            </span>
            <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
              Candidate Application Details
            </h2>
            <p className="text-stone-600 text-sm mt-1">
              Provide your hiring profile, experience level, and joining availability before uploading your resume.
            </p>
          </div>
        </div>

        {/* Locked HR-Assigned Application Identity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F4F1EA]/70 border border-[#E7E4DC]">
          <div>
            <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              <span>Application / Candidate ID</span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800">
                <FiLock className="w-3 h-3" /> Locked by HR
              </span>
            </label>
            <input
              type="text"
              readOnly
              disabled
              value={assignedCandidateId}
              className="field font-mono bg-white/70 text-stone-700 cursor-not-allowed"
            />
          </div>

          {registeredEmail ? (
            <div>
              <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                <span>Registered Email</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800">
                  <FiLock className="w-3 h-3" /> Verified
                </span>
              </label>
              <input
                type="email"
                readOnly
                disabled
                value={registeredEmail}
                className="field font-mono bg-white/70 text-stone-700 cursor-not-allowed"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Applicant Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Enter your full name"
                className="field bg-white"
              />
            </div>
          )}
        </div>

        {/* Hiring Applicant Personal & Contact Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {registeredEmail && (
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Applicant Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Enter your full name"
                className="field"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              Mobile / Phone Number *
            </label>
            <input
              type="tel"
              required
              value={details.phone || ''}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="e.g. +91 98765 43210"
              className="field font-mono"
            />
          </div>

          <div className={registeredEmail ? 'md:col-span-2' : ''}>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              Current City / Preferred Work Location *
            </label>
            <input
              type="text"
              required
              value={details.currentCity || ''}
              onChange={(e) => setField('currentCity', e.target.value)}
              placeholder="e.g. Hyderabad, India (Open to Relocation)"
              className="field"
            />
          </div>
        </div>

        {/* Hiring Background Block */}
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200/80 space-y-5">
          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-emerald-950 mb-2">
              Current Employment Status *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {EMPLOYMENT_STATUS_OPTIONS.map((opt) => {
                const active = details.employmentStatus === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setField('employmentStatus', opt)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-emerald-400'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                {isStudent ? 'College / University Name *' : 'Current / Last Company Name *'}
              </label>
              <input
                type="text"
                required
                value={details.currentOrgOrCollege || ''}
                onChange={(e) => setField('currentOrgOrCollege', e.target.value)}
                placeholder={
                  isStudent
                    ? 'e.g. VNR VJIET, Hyderabad'
                    : 'e.g. Infosys / Acme Cloud Systems'
                }
                className="field bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Highest Qualification &amp; Graduation Year *
              </label>
              <input
                type="text"
                required
                value={details.highestDegree || ''}
                onChange={(e) => setField('highestDegree', e.target.value)}
                placeholder="e.g. B.Tech CSE • 2026"
                className="field bg-white"
              />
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
              Notice Period / Earliest Joining Availability *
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
              GitHub / LinkedIn / Portfolio URL (Optional)
            </label>
            <input
              type="url"
              value={details.portfolioUrl || ''}
              onChange={(e) => setField('portfolioUrl', e.target.value)}
              placeholder="e.g. https://github.com/username or https://linkedin.com/in/username"
              className="field bg-white font-mono text-xs"
            />
          </div>
        </div>

        {/* Applied Role */}
        <RoleFieldSelector
          label="Applied Position / Target Role *"
          role={role}
          isLocked={isRoleLocked}
          allowedRoles={allowedRoles}
          activeSkillsList={activeSkillsList}
          accent="emerald"
          onRoleChange={onRoleChange}
          onSelectRole={onSelectRole}
          onUseCustomRole={onUseCustomRole}
        />

        {/* Footer Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7E4DC]">
          <div className="text-xs text-stone-500 flex items-center gap-1.5">
            {!validation.isValid && (
              <>
                <FiLock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  Required: {validation.missingFields.slice(0, 3).join(', ')}
                  {validation.missingFields.length > 3
                    ? ` (+${validation.missingFields.length - 3} more)`
                    : ''}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={!validation.isValid}
            onClick={onNext}
            className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Next: Upload Candidate Resume</span>
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
