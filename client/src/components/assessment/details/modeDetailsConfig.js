// Minimal, Strictly Mode-Specific Configuration, Validation & Payload Formatters
// Zero generic fields, zero Student-vs-Employee toggles, and zero re-entry of HR-known details.

export const QUALIFICATION_OPTIONS = [
  'B.Tech / B.E.',
  'M.Tech / M.E.',
  'BCA / B.Sc',
  'MCA / M.Sc',
  'BBA / MBA',
  'B.Com / M.Com',
  'Ph.D. / Doctorate',
  'Diploma / Polytechnic',
  'Other',
];

export const GRADUATION_YEAR_OPTIONS = Array.from({ length: 36 }, (_, idx) =>
  String(2030 - idx)
);

export function hasRealCompanyEmployeeId(rawId) {
  return Boolean(rawId) && !/^CAND-/i.test(String(rawId).trim());
}

export function createInitialDetails(mode, initialCandidate = null) {
  const normalized = String(mode || 'hiring').toLowerCase();
  const prefilledEmpId = hasRealCompanyEmployeeId(initialCandidate?.employeeId)
    ? initialCandidate.employeeId
    : '';
  const prefilledDept = initialCandidate?.department || '';

  switch (normalized) {
    case 'assessment':
      return {
        collegeName: '',
        collegeRollNo: '',
        highestQualification: '',
        branch: '',
        graduationYear: '',
        cgpaOrPercentage: '',
      };

    case 'retention':
      return {
        companyEmployeeId: prefilledEmpId,
        companyName: '',
        departmentAndDesignation: prefilledDept,
        managerName: '',
        tenure: '',
      };

    case 'layoff':
      return {
        companyEmployeeId: prefilledEmpId,
        companyAndDepartment: prefilledDept,
        directorOrManager: '',
        systemsOwned: '',
        backupCoverage: '',
      };

    case 'hiring':
    default:
      return {
        highestQualification: '',
        graduationYear: '',
        totalExperience: '',
        noticePeriod: '',
        portfolioUrl: '',
      };
  }
}

export function validateModeDetails(mode, { name, role, details }) {
  const normalized = String(mode || 'hiring').toLowerCase();
  const d = details || {};
  const missing = [];

  if (!String(name || '').trim()) missing.push('Full Name');
  if (!String(role || '').trim()) missing.push('Target Role');

  if (normalized === 'assessment') {
    if (!String(d.collegeName || '').trim()) missing.push('College / University Name');
    if (!String(d.collegeRollNo || '').trim()) missing.push('College Roll Number');
    if (!String(d.highestQualification || '').trim()) missing.push('Highest Qualification');
    if (!String(d.branch || '').trim()) missing.push('Branch');
    if (!String(d.graduationYear || '').trim()) missing.push('Graduation Year');
    if (!String(d.cgpaOrPercentage || '').trim()) missing.push('CGPA / Percentage');
  } else if (normalized === 'retention') {
    if (!String(d.companyEmployeeId || '').trim()) missing.push('Company Employee ID');
    if (!String(d.companyName || '').trim()) missing.push('Company Name');
    if (!String(d.departmentAndDesignation || '').trim()) missing.push('Department & Designation');
    if (!String(d.managerName || '').trim()) missing.push('Reporting Manager');
    if (!String(d.tenure || '').trim()) missing.push('Tenure at Company');
  } else if (normalized === 'layoff') {
    if (!String(d.companyEmployeeId || '').trim()) missing.push('Company Employee ID');
    if (!String(d.companyAndDepartment || '').trim()) missing.push('Company & Department');
    if (!String(d.directorOrManager || '').trim()) missing.push('Reporting Manager / Director');
    if (!String(d.systemsOwned || '').trim()) missing.push('Primary Production Systems Owned');
    if (!String(d.backupCoverage || '').trim()) missing.push('Backup Coverage');
  } else {
    // Hiring mode — strictly minimal hiring details
    if (!String(d.highestQualification || '').trim()) missing.push('Highest Qualification');
    if (!String(d.graduationYear || '').trim()) missing.push('Graduation Year');
    if (!String(d.totalExperience || '').trim()) missing.push('Total Experience');
    if (!String(d.noticePeriod || '').trim()) missing.push('Notice Period');
  }

  return {
    isValid: missing.length === 0,
    missingFields: missing,
  };
}

export function buildModeProfilePayload(mode, { details }) {
  const normalized = String(mode || 'hiring').toLowerCase();
  const d = details || {};

  if (normalized === 'assessment') {
    return {
      'College / University': String(d.collegeName || '').trim(),
      'College Roll No': String(d.collegeRollNo || '').trim(),
      'Highest Qualification': String(d.highestQualification || '').trim(),
      'Branch': String(d.branch || '').trim(),
      'Graduation Year': String(d.graduationYear || '').trim(),
      'CGPA / Percentage': String(d.cgpaOrPercentage || '').trim(),
    };
  }

  if (normalized === 'retention') {
    return {
      'Company Employee ID': String(d.companyEmployeeId || '').trim(),
      'Company Name': String(d.companyName || '').trim(),
      'Department & Designation': String(d.departmentAndDesignation || '').trim(),
      'Reporting Manager': String(d.managerName || '').trim(),
      'Tenure at Company': String(d.tenure || '').trim(),
    };
  }

  if (normalized === 'layoff') {
    return {
      'Company Employee ID': String(d.companyEmployeeId || '').trim(),
      'Company & Department': String(d.companyAndDepartment || '').trim(),
      'Reporting Manager / Director': String(d.directorOrManager || '').trim(),
      'Primary Systems Owned': String(d.systemsOwned || '').trim(),
      'Backup Coverage': String(d.backupCoverage || '').trim(),
    };
  }

  // Hiring mode
  const hiringPayload = {
    'Highest Qualification': String(d.highestQualification || '').trim(),
    'Graduation Year': String(d.graduationYear || '').trim(),
    'Total Experience': String(d.totalExperience || '').trim(),
    'Notice Period': String(d.noticePeriod || '').trim(),
  };
  if (String(d.portfolioUrl || '').trim()) {
    hiringPayload['GitHub / LinkedIn'] = String(d.portfolioUrl).trim();
  }
  return hiringPayload;
}

export function getModeStepCopy(mode) {
  const normalized = String(mode || 'hiring').toLowerCase();

  switch (normalized) {
    case 'assessment':
      return {
        step1Short: 'College Details',
        step2Short: 'Resume (Required)',
        resumeHeading: 'Upload Academic Resume (PDF Mandatory)',
        resumeSubtitle:
          'Resume upload is compulsory. OMNI-CHECK extracts your projects and coursework to tailor technical questions.',
        resumeDropLabel: 'Upload Student Resume / CV (PDF) *',
        launchHeading: 'Ready to Begin Your Technical Assessment',
        launchIdLabel: 'Candidate ID',
      };

    case 'retention':
      return {
        step1Short: 'Employee Details',
        step2Short: 'Resume (Required)',
        resumeHeading: 'Upload Updated Employee Resume (PDF Mandatory)',
        resumeSubtitle:
          'Resume upload is compulsory so the retention check reflects your current responsibilities and growth path.',
        resumeDropLabel: 'Upload Internal Resume / Role Profile (PDF) *',
        launchHeading: 'Ready to Begin Your Retention Review',
        launchIdLabel: 'Company Employee ID',
      };

    case 'layoff':
      return {
        step1Short: 'Criticality Details',
        step2Short: 'Resume (Required)',
        resumeHeading: 'Upload Resume / Deliverables CV (PDF Mandatory)',
        resumeSubtitle:
          'Resume upload is compulsory so the workforce impact evaluation verifies your production systems and impact.',
        resumeDropLabel: 'Upload Resume / Deliverables Portfolio (PDF) *',
        launchHeading: 'Ready to Begin Your Workforce Impact Review',
        launchIdLabel: 'Company Employee ID',
      };

    case 'hiring':
    default:
      return {
        step1Short: 'Hiring Details',
        step2Short: 'Resume (Required)',
        resumeHeading: 'Upload Candidate Resume (PDF Mandatory)',
        resumeSubtitle:
          'Resume upload is compulsory for hiring interviews. OMNI-CHECK extracts your work history and projects for verification.',
        resumeDropLabel: 'Upload Candidate Resume (PDF) *',
        launchHeading: 'Ready to Begin Your Hiring Interview',
        launchIdLabel: 'Candidate ID',
      };
  }
}
