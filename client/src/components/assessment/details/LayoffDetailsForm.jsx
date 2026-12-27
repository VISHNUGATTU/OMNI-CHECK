import React from 'react';
import { FiLock, FiShield, FiArrowRight } from 'react-icons/fi';
import RoleFieldSelector from './RoleFieldSelector';

const BACKUP_COVERAGE_OPTIONS = [
  'Sole Owner (No Backup)',
  'Partial Peer Coverage',
  'Fully Shared & Documented',
];

export default function LayoffDetailsForm({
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
      <div className="p-6 sm:p-8 space-y-6">
        {/* Layoff / Restructuring Mode Specific Header */}
        <div className="border-b border-[#E7E4DC] pb-5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-rose-900 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full mb-2">
            <FiShield className="w-3 h-3" />
            <span>Step 01 • Workforce Restructuring &amp; Impact Audit</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
            Employee Criticality &amp; Ownership Details
          </h2>
          <p className="text-stone-600 text-sm mt-1">
            Document your official Employee ID, cost center, core production systems owned, and team dependencies for objective criticality review.
          </p>
        </div>

        {/* Official Corporate Identity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F4F1EA]/70 border border-[#E7E4DC]">
          <div>
            <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              <span>Official Company Employee ID *</span>
              {isEmployeeIdLocked && (
                <span className="inline-flex items-center gap-1 text-[10px] text-rose-900">
                  <FiLock className="w-3 h-3" /> Assigned by HR
                </span>
              )}
            </label>
            <input
              type="text"
              required
              readOnly={isEmployeeIdLocked}
              disabled={isEmployeeIdLocked}
              value={details.companyEmployeeId || ''}
              onChange={(e) => setField('companyEmployeeId', e.target.value.toUpperCase())}
              placeholder="e.g. EMP-4190"
              className={`field font-mono uppercase ${
                isEmployeeIdLocked ? 'bg-white/70 text-stone-700 cursor-not-allowed' : 'bg-white'
              }`}
            />
          </div>

          {registeredEmail ? (
            <div>
              <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                <span>Corporate Email</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-rose-900">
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
                Employee Full Name *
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

        {/* Dedicated Restructuring, Cost Center & Operational Criticality Block */}
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/80 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {registeredEmail && (
              <div>
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  Employee Full Name *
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

            <div className={registeredEmail ? '' : 'md:col-span-2'}>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Company / Organization Name *
              </label>
              <input
                type="text"
                required
                value={details.companyName || ''}
                onChange={(e) => setField('companyName', e.target.value)}
                placeholder="e.g. Acme Technologies Pvt. Ltd."
                className="field bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Department &amp; Cost Center Code *
              </label>
              <input
                type="text"
                required
                value={details.departmentCostCenter || ''}
                onChange={(e) => setField('departmentCostCenter', e.target.value)}
                placeholder="e.g. Core Platform Engineering • CC-402"
                className="field bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Reporting Manager / Engineering Director *
              </label>
              <input
                type="text"
                required
                value={details.directorOrManager || ''}
                onChange={(e) => setField('directorOrManager', e.target.value)}
                placeholder="e.g. Ananya Deshmukh (VP Engineering)"
                className="field bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Tenure in Current Role *
              </label>
              <input
                type="text"
                required
                value={details.roleTenure || ''}
                onChange={(e) => setField('roleTenure', e.target.value)}
                placeholder="e.g. 3 Years 2 Months"
                className="field bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Dependent Teams / Cross-Functional Coverage *
              </label>
              <input
                type="text"
                required
                value={details.dependentTeams || ''}
                onChange={(e) => setField('dependentTeams', e.target.value)}
                placeholder="e.g. Supports Mobile App, Finance Ops & SRE"
                className="field bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
              Primary Production Systems / Critical Deliverables Owned *
            </label>
            <textarea
              required
              rows={3}
              value={details.systemsOwned || ''}
              onChange={(e) => setField('systemsOwned', e.target.value)}
              placeholder="List critical production services, revenue systems, or infrastructure you directly own (e.g. Billing API, OAuth Gateway, CI/CD release pipeline)..."
              className="field bg-white text-xs leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Current Backup / Knowledge Transfer Coverage *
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

        {/* Assigned Department Role */}
        <RoleFieldSelector
          label="Department Role Under Review *"
          role={role}
          isLocked={isRoleLocked}
          allowedRoles={allowedRoles}
          activeSkillsList={activeSkillsList}
          accent="rose"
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
            <span>Next: Upload Deliverables Resume</span>
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
