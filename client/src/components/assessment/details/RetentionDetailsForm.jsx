import React from 'react';
import { FiLock, FiHeart, FiArrowRight } from 'react-icons/fi';
import RoleFieldSelector from './RoleFieldSelector';

const TENURE_OPTIONS = [
  '< 6 Months',
  '6–12 Months',
  '1–2 Years',
  '2–4 Years',
  '4+ Years',
];

const WORK_MODE_OPTIONS = ['Onsite', 'Hybrid', 'Remote'];

export default function RetentionDetailsForm({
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
      <div className="p-6 sm:p-8 space-y-6">
        {/* Retention Mode Specific Header */}
        <div className="border-b border-[#E7E4DC] pb-5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full mb-2">
            <FiHeart className="w-3 h-3" />
            <span>Step 01 • Internal Employee Retention Check-In</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
            Employee Experience &amp; Company Details
          </h2>
          <p className="text-stone-600 text-sm mt-1">
            Confirm your official company Employee ID, reporting line, tenure, and work arrangement for your retention &amp; well-being assessment.
          </p>
        </div>

        {/* Official Corporate Identity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F4F1EA]/70 border border-[#E7E4DC]">
          <div>
            <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
              <span>Official Company Employee ID *</span>
              {isEmployeeIdLocked && (
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-900">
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
              placeholder="e.g. EMP-2048"
              className={`field font-mono uppercase ${
                isEmployeeIdLocked ? 'bg-white/70 text-stone-700 cursor-not-allowed' : 'bg-white'
              }`}
            />
          </div>

          {registeredEmail ? (
            <div>
              <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                <span>Corporate Email</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-900">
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

        {/* Dedicated Retention Company & Reporting Line Block */}
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-4">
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
                Department / Business Unit *
              </label>
              <input
                type="text"
                required
                value={details.department || ''}
                onChange={(e) => setField('department', e.target.value)}
                placeholder="e.g. Product Engineering"
                className="field bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Current Designation &amp; Band / Level *
              </label>
              <input
                type="text"
                required
                value={details.designationBand || ''}
                onChange={(e) => setField('designationBand', e.target.value)}
                placeholder="e.g. Software Engineer II • L4"
                className="field bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Reporting Manager Name *
              </label>
              <input
                type="text"
                required
                value={details.managerName || ''}
                onChange={(e) => setField('managerName', e.target.value)}
                placeholder="e.g. Rajesh Nair"
                className="field bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                Primary Office / Work Location *
              </label>
              <input
                type="text"
                required
                value={details.officeLocation || ''}
                onChange={(e) => setField('officeLocation', e.target.value)}
                placeholder="e.g. Hyderabad HQ / Bengaluru Campus"
                className="field bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Total Tenure at Company *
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
                        ? 'bg-[#141311] text-white border-[#141311]'
                        : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-amber-400'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-700 mb-2">
              Current Work Arrangement *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {WORK_MODE_OPTIONS.map((wm) => {
                const active = details.workMode === wm;
                return (
                  <button
                    key={wm}
                    type="button"
                    onClick={() => setField('workMode', wm)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-amber-400'
                    }`}
                  >
                    {wm}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Assigned Role */}
        <RoleFieldSelector
          label="Current Job Role / Function *"
          role={role}
          isLocked={isRoleLocked}
          allowedRoles={allowedRoles}
          activeSkillsList={activeSkillsList}
          accent="amber"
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
            <span>Next: Upload Internal Resume</span>
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
