import React from 'react';
import { FiLock, FiHeart, FiArrowRight } from 'react-icons/fi';
import VerifiedCandidateBanner from './VerifiedCandidateBanner';

const TENURE_OPTIONS = [
  '< 6 Months',
  '6–12 Months',
  '1–2 Years',
  '2–4 Years',
  '4+ Years',
];

export default function RetentionDetailsForm({
  hasScheduledInvite,
  isEmployeeIdLocked,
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
      <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#B45309] to-[#D97706]" />
      <div className="p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#E7E4DC] pb-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full mb-2">
            <FiHeart className="w-3 h-3" />
            <span>Step 01 • Retention Details</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
            Employee &amp; Company Details
          </h2>
          <p className="text-stone-600 text-sm mt-1">
            Confirm your company employment details below before uploading your resume.
          </p>
        </div>

        <VerifiedCandidateBanner
          hasScheduledInvite={hasScheduledInvite}
          idLabel="Emp ID"
          displayId={isEmployeeIdLocked ? details.companyEmployeeId : ''}
          name={name}
          email={registeredEmail}
          role={role}
          isRoleLocked={isRoleLocked}
          allowedRoles={allowedRoles}
          activeSkillsList={activeSkillsList}
          accent="amber"
          onNameChange={onNameChange}
          onRoleChange={onRoleChange}
          onSelectRole={onSelectRole}
          onUseCustomRole={onUseCustomRole}
        />

        {/* Strictly Retention-Specific Minimal Company Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!isEmployeeIdLocked && (
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Company Employee ID *
              </label>
              <input
                type="text"
                required
                value={details.companyEmployeeId || ''}
                onChange={(e) => setField('companyEmployeeId', e.target.value.toUpperCase())}
                placeholder="e.g. EMP-2048"
                className="field font-mono uppercase"
              />
            </div>
          )}

          <div className={isEmployeeIdLocked ? 'md:col-span-2' : ''}>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={details.companyName || ''}
              onChange={(e) => setField('companyName', e.target.value)}
              placeholder="e.g. Acme Technologies Pvt. Ltd."
              className="field"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Department &amp; Designation *
            </label>
            <input
              type="text"
              required
              value={details.departmentAndDesignation || ''}
              onChange={(e) => setField('departmentAndDesignation', e.target.value)}
              placeholder="e.g. Platform Engineering • SDE-2"
              className="field"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Reporting Manager *
            </label>
            <input
              type="text"
              required
              value={details.managerName || ''}
              onChange={(e) => setField('managerName', e.target.value)}
              placeholder="e.g. Rajesh Nair"
              className="field"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Tenure at Company *
            </label>
            <div className="flex flex-wrap gap-2">
              {TENURE_OPTIONS.map((t) => {
                const active = details.tenure === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setField('tenure', t)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-amber-400'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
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
