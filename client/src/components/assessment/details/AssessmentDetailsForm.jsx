import React from 'react';
import { FiLock, FiBookOpen, FiArrowRight } from 'react-icons/fi';
import VerifiedCandidateBanner from './VerifiedCandidateBanner';
import { QUALIFICATION_OPTIONS, GRADUATION_YEAR_OPTIONS } from './modeDetailsConfig';

export default function AssessmentDetailsForm({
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
      <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#0F766E] to-[#14B8A6]" />
      <div className="p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#E7E4DC] pb-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-teal-900 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full mb-2">
            <FiBookOpen className="w-3 h-3" />
            <span>Step 01 • Assessment Details</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
            College &amp; Student Details
          </h2>
          <p className="text-stone-600 text-sm mt-1">
            Your registration details are pre-verified. Enter only your college credentials below to proceed.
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
          accent="teal"
          onNameChange={onNameChange}
          onRoleChange={onRoleChange}
          onSelectRole={onSelectRole}
          onUseCustomRole={onUseCustomRole}
        />

        {/* Strictly Assessment-Specific Minimal College Fields with Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              College / University Name *
            </label>
            <input
              type="text"
              required
              value={details.collegeName || ''}
              onChange={(e) => setField('collegeName', e.target.value)}
              placeholder="e.g. VNR Vignana Jyothi Institute of Engineering & Technology"
              className="field"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              College Roll Number *
            </label>
            <input
              type="text"
              required
              value={details.collegeRollNo || ''}
              onChange={(e) => setField('collegeRollNo', e.target.value.toUpperCase())}
              placeholder="e.g. 22071A6701"
              className="field font-mono uppercase tracking-wider"
            />
          </div>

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
              Branch / Specialization *
            </label>
            <input
              type="text"
              required
              value={details.branch || ''}
              onChange={(e) => setField('branch', e.target.value)}
              placeholder="e.g. CSE (Data Science)"
              className="field"
            />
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

          <div className="sm:col-span-2">
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Current CGPA / Percentage *
            </label>
            <input
              type="text"
              required
              value={details.cgpaOrPercentage || ''}
              onChange={(e) => setField('cgpaOrPercentage', e.target.value)}
              placeholder="e.g. 8.9 CGPA or 86%"
              className="field font-mono"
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
