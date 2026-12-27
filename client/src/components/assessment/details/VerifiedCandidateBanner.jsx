import React from 'react';
import { FiLock, FiCheckCircle } from 'react-icons/fi';
import RoleFieldSelector from './RoleFieldSelector';

// Compact, read-only banner for details HR ALREADY knows (Name, Email, Candidate/Emp ID, Role).
// Never forces a scheduled candidate to re-enter HR-known info.
// Only shows Name/Role inputs if opened directly by HR Admin without a scheduled candidate invite.
export default function VerifiedCandidateBanner({
  hasScheduledInvite,
  idLabel = 'ID',
  displayId,
  name,
  email,
  role,
  isRoleLocked,
  allowedRoles = [],
  activeSkillsList = [],
  accent = 'emerald',
  onNameChange,
  onRoleChange,
  onSelectRole,
  onUseCustomRole,
}) {
  const needsRoleSelection = !isRoleLocked;
  const needsNameInput = !hasScheduledInvite || !String(name || '').trim();

  return (
    <div className="space-y-4">
      {hasScheduledInvite && (
        <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#141311]">
              <FiCheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{name}</span>
            </span>
            {displayId && (
              <>
                <span className="text-stone-300">•</span>
                <span className="font-mono text-[11px] font-semibold text-stone-600">
                  {idLabel}: <strong className="text-[#141311]">{displayId}</strong>
                </span>
              </>
            )}
            {email && (
              <>
                <span className="text-stone-300">•</span>
                <span className="font-mono text-[11px] text-stone-600">{email}</span>
              </>
            )}
            {role && isRoleLocked && (
              <>
                <span className="text-stone-300">•</span>
                <span className="font-semibold text-[#141311]">{role}</span>
              </>
            )}
          </div>

          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500 bg-white px-2.5 py-1 rounded-full border border-[#E7E4DC]">
            <FiLock className="w-3 h-3 text-emerald-700" />
            <span>Pre-Verified by HR</span>
          </span>
        </div>
      )}

      {needsNameInput && (
        <div>
          <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Enter full name"
            className="field"
          />
        </div>
      )}

      {needsRoleSelection && (
        <RoleFieldSelector
          label="Target Role *"
          role={role}
          isLocked={false}
          allowedRoles={allowedRoles}
          activeSkillsList={activeSkillsList}
          accent={accent}
          onRoleChange={onRoleChange}
          onSelectRole={onSelectRole}
          onUseCustomRole={onUseCustomRole}
        />
      )}
    </div>
  );
}
