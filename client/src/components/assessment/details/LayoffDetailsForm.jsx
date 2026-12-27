import React from 'react';
import { FiLock, FiShield, FiArrowRight } from 'react-icons/fi';
import VerifiedCandidateBanner from './VerifiedCandidateBanner';

const BACKUP_COVERAGE_OPTIONS = [
  'Sole Owner (No Backup)',
  'Partial Peer Coverage',
  'Fully Shared & Documented',
];

export default function LayoffDetailsForm({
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
      <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#9F1239] to-[#BE123C]" />
      <div className="p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#E7E4DC] pb-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-rose-900 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full mb-2">
            <FiShield className="w-3 h-3" />
            <span>Step 01 • Workforce Impact Details</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
            Employee Criticality &amp; Ownership Details
          </h2>
          <p className="text-stone-600 text-sm mt-1">
            Provide your company ID, production systems owned, and backup coverage for objective criticality evaluation.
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
          accent="rose"
          onNameChange={onNameChange}
          onRoleChange={onRoleChange}
          onSelectRole={onSelectRole}
          onUseCustomRole={onUseCustomRole}
        />

        {/* Strictly Layoff / Restructuring Minimal Criticality Fields */}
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
                placeholder="e.g. EMP-4190"
                className="field font-mono uppercase"
              />
            </div>
          )}

          <div className={isEmployeeIdLocked ? 'md:col-span-2' : ''}>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Company &amp; Department / Cost Center *
            </label>
            <input
              type="text"
              required
              value={details.companyAndDepartment || ''}
              onChange={(e) => setField('companyAndDepartment', e.target.value)}
              placeholder="e.g. Acme Tech • Core Platform (CC-402)"
              className="field"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Reporting Manager / Engineering Director *
            </label>
            <input
              type="text"
              required
              value={details.directorOrManager || ''}
              onChange={(e) => setField('directorOrManager', e.target.value)}
              placeholder="e.g. Ananya Deshmukh"
              className="field"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Primary Production Systems / Critical Deliverables Owned *
            </label>
            <textarea
              required
              rows={2}
              value={details.systemsOwned || ''}
              onChange={(e) => setField('systemsOwned', e.target.value)}
              placeholder="e.g. Billing API, OAuth Gateway, CI/CD release pipelines"
              className="field text-xs leading-relaxed"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Backup / Knowledge Transfer Coverage *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {BACKUP_COVERAGE_OPTIONS.map((cov) => {
                const active = details.backupCoverage === cov;
                return (
                  <button
                    key={cov}
                    type="button"
                    onClick={() => setField('backupCoverage', cov)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-rose-700 text-white border-rose-700 shadow-xs'
                        : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-rose-400'
                    }`}
                  >
                    {cov}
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
