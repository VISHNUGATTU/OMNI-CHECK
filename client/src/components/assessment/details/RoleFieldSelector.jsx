import React, { useState, useRef, useEffect } from 'react';
import { ROLES_DATA, getSkillsForRole } from '../../../data/rolesData';
import { FiLock, FiChevronDown, FiTarget } from 'react-icons/fi';

export default function RoleFieldSelector({
  label,
  role,
  isLocked,
  allowedRoles = [],
  activeSkillsList = [],
  accent = 'emerald',
  onRoleChange,
  onSelectRole,
  onUseCustomRole,
}) {
  const [searchQuery, setSearchQuery] = useState(role || '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const accentClasses = {
    emerald: {
      lockText: 'text-emerald-800',
      box: 'border-emerald-200 bg-emerald-50/50',
      icon: 'text-emerald-700',
      countPill: 'text-emerald-800 border-emerald-200',
      rowHover: 'hover:bg-emerald-50/70',
      rowActive: 'bg-emerald-50',
    },
    teal: {
      lockText: 'text-teal-800',
      box: 'border-teal-200 bg-teal-50/50',
      icon: 'text-teal-700',
      countPill: 'text-teal-800 border-teal-200',
      rowHover: 'hover:bg-teal-50/70',
      rowActive: 'bg-teal-50',
    },
    amber: {
      lockText: 'text-amber-900',
      box: 'border-amber-200 bg-amber-50/50',
      icon: 'text-amber-700',
      countPill: 'text-amber-900 border-amber-200',
      rowHover: 'hover:bg-amber-50/70',
      rowActive: 'bg-amber-50',
    },
    rose: {
      lockText: 'text-rose-900',
      box: 'border-rose-200 bg-rose-50/50',
      icon: 'text-rose-700',
      countPill: 'text-rose-900 border-rose-200',
      rowHover: 'hover:bg-rose-50/70',
      rowActive: 'bg-rose-50',
    },
  }[accent] || {
    lockText: 'text-emerald-800',
    box: 'border-emerald-200 bg-emerald-50/50',
    icon: 'text-emerald-700',
    countPill: 'text-emerald-800 border-emerald-200',
    rowHover: 'hover:bg-emerald-50/70',
    rowActive: 'bg-emerald-50',
  };

  const filteredCategories = ROLES_DATA.map((cat) => {
    const matchingRoles = cat.roles.filter(
      (r) =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    return { ...cat, roles: matchingRoles };
  }).filter((cat) => cat.roles.length > 0);

  const hasRestrictedRoleChoices = !isLocked && Array.isArray(allowedRoles) && allowedRoles.length > 1;

  return (
    <div className="space-y-4">
      <div className="relative" ref={dropdownRef}>
        <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-2">
          <span>{label}</span>
          {isLocked && (
            <span className={`inline-flex items-center gap-1 text-[10px] ${accentClasses.lockText}`}>
              <FiLock className="w-3 h-3" /> Assigned by HR
            </span>
          )}
        </label>

        {isLocked ? (
          <input
            type="text"
            readOnly
            disabled
            value={role}
            className="field font-semibold bg-[#F4F1EA] text-[#141311] cursor-not-allowed"
          />
        ) : hasRestrictedRoleChoices ? (
          <div className="flex flex-wrap gap-2">
            {allowedRoles.map((rTitle) => {
              const selected = role === rTitle;
              return (
                <button
                  key={rTitle}
                  type="button"
                  onClick={() => {
                    setSearchQuery(rTitle);
                    onSelectRole(rTitle);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#141311] text-white border-[#141311]'
                      : 'bg-white text-stone-700 border-[#E7E4DC] hover:border-stone-400'
                  }`}
                >
                  {rTitle}
                </button>
              );
            })}
          </div>
        ) : (
          <>
            <div className="relative">
              <input
                type="text"
                required
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  setIsDropdownOpen(true);
                  const skills = getSkillsForRole(val);
                  onRoleChange(val, skills);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder="Search role e.g. Frontend Developer, Data Scientist, DevOps Engineer..."
                className="field pr-10"
              />
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                aria-label="Toggle role dropdown"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#141311] focus:outline-none cursor-pointer"
              >
                <FiChevronDown
                  className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            {isDropdownOpen && (
              <div className="absolute z-30 w-full mt-2 bg-white border border-[#E7E4DC] rounded-xl shadow-lift max-h-72 overflow-y-auto">
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((category) => (
                    <div key={category.category} className="border-b border-[#E7E4DC] last:border-0">
                      <div className="px-3.5 py-2 bg-[#FAF9F6] text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest sticky top-0">
                        {category.category}
                      </div>
                      {category.roles.map((item) => (
                        <div
                          key={item.title}
                          onClick={() => {
                            setSearchQuery(item.title);
                            setIsDropdownOpen(false);
                            onSelectRole(item.title);
                          }}
                          className={`px-4 py-3 cursor-pointer transition-colors ${accentClasses.rowHover} ${
                            role === item.title ? accentClasses.rowActive : ''
                          }`}
                        >
                          <div className="font-semibold text-[#141311] text-sm">{item.title}</div>
                          <div className="text-xs text-stone-500 truncate mt-0.5">
                            {item.skills.slice(0, 5).join(' • ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-stone-600">
                    Custom role <span className="text-[#141311] font-semibold">&ldquo;{searchQuery}&rdquo;</span> selected.
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsDropdownOpen(false);
                          onUseCustomRole(searchQuery);
                        }}
                        className="btn-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Use Custom Role
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {role && (
        <div className={`p-4 rounded-xl border transition-all ${accentClasses.box}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#141311] flex items-center gap-2">
              <FiTarget className={`w-4 h-4 ${accentClasses.icon}`} />
              <span>Benchmark Competencies for {role}</span>
            </span>
            <span
              className={`text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white border ${accentClasses.countPill}`}
            >
              {activeSkillsList.length} Core Skills
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeSkillsList.map((skill, idx) => (
              <span
                key={idx}
                className="bg-white text-stone-700 text-xs font-medium px-3 py-1 rounded-lg border border-[#E7E4DC]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
