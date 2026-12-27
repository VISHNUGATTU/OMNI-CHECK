import React from 'react';
import { FiLock, FiBookOpen, FiArrowRight } from 'react-icons/fi';
import RoleFieldSelector from './RoleFieldSelector';

const ACADEMIC_YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th / Final Year',
  'Graduated',
];

export default function AssessmentDetailsForm({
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
      <div className="p-6 sm:p-8 space-y-6">
        {/* Assessment Mode Specific Header */}
        <div className="border-b border-[#E7E4DC] pb-5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-teal-900 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full mb-2">
            <FiBookOpen className="w-3 h-3" />
            <span>Step 01 • Academic &amp; Campus Assessment</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
            Student &amp; College Details
          </h2>
          <p className="text-stone-600 text-sm mt-1">
            Enter your college name, official college roll number, branch, and academic credentials to begin your technical assessment.
          </p>
        </div>

        {/* Locked Registration Identity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F4F1EA]/70 border border-[#E7E4DC]">
          <div>
            <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              <span>Candidate / Registration ID</span>
              <span className="inline-flex items-center gap-1 text-[10px] text-teal-800">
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
                <span className="inline-flex items-center gap-1 text-[10px] text-teal-800">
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
                Student Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Enter your full name as on college ID"
                className="field bg-white"
              />
            </div>
          )}
        </div>

        {/* Student Name & Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {registeredEmail && (
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Student Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Enter your full name as on college ID"
                className="field"
              />
            </div>
          )}

          <div className={registeredEmail ? '' : 'md:col-span-2'}>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              Student Contact Number *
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
        </div>

        {/* Dedicated College & Academic Verification Block */}
        <div className="p-4 sm:p-5 rounded-2xl bg-teal-50/40 border border-teal-200/80 space-y-4">
          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-teal-950 mb-1.5">
              College / University Name *
            </label>
            <input
              type="text"
              required
              value={details.collegeName || ''}
              onChange={(e) => setField('collegeName', e.target.value)}
              placeholder="e.g. VNR Vignana Jyothi Institute of Engineering & Technology"
              className="field bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                College Roll Number / Hall Ticket No *
              </label>
              <input
                type="text"
                required
                value={details.collegeRollNo || ''}
                onChange={(e) => setField('collegeRollNo', e.target.value.toUpperCase())}
                placeholder="e.g. 22071A6701"
                className="field bg-white font-mono uppercase tracking-wider"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Degree &amp; Branch / Specialization *
              </label>
              <input
                type="text"
                required
                value={details.degreeAndBranch || ''}
                onChange={(e) => setField('degreeAndBranch', e.target.value)}
                placeholder="e.g. B.Tech — CSE (Data Science)"
                className="field bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Current Year of Study *
            </label>
            <div className="flex flex-wrap gap-2">
              {ACADEMIC_YEAR_OPTIONS.map((yr) => {
                const active = details.academicYear === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setField('academicYear', yr)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                        : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-teal-400'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Graduation / Pass-out Year *
              </label>
              <input
                type="text"
                required
                value={details.graduationYear || ''}
                onChange={(e) => setField('graduationYear', e.target.value)}
                placeholder="e.g. 2026"
                className="field bg-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Current CGPA / Aggregate Percentage *
              </label>
              <input
                type="text"
                required
                value={details.cgpaOrPercentage || ''}
                onChange={(e) => setField('cgpaOrPercentage', e.target.value)}
                placeholder="e.g. 8.92 CGPA or 86%"
                className="field bg-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* Assessment Role / Track */}
        <RoleFieldSelector
          label="Assessment Track / Role *"
          role={role}
          isLocked={isRoleLocked}
          allowedRoles={allowedRoles}
          activeSkillsList={activeSkillsList}
          accent="teal"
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
            <span>Next: Upload Academic Resume</span>
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
