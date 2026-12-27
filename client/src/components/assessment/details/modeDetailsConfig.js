// Dedicated Per-Mode Configuration, Validation, Copy & Payload Formatters
// Each of the 4 OMNI-CHECK modes (hiring, assessment, retention, layoff) has its own isolated schema.

export function hasRealCompanyEmployeeId(rawId) {
  return Boolean(rawId) && !/^CAND-/i.test(String(rawId).trim());
}

export function createInitialDetails(mode, initialCandidate = null) {
  const normalized = String(mode || 'hiring').toLowerCase();
  const prefilledPhone = initialCandidate?.phone || '';
  const prefilledDept = initialCandidate?.department || '';
  const prefilledEmpId = hasRealCompanyEmployeeId(initialCandidate?.employeeId)
    ? initialCandidate.employeeId
    : '';

  switch (normalized) {
    case 'assessment':
      return {
        phone: prefilledPhone,
        collegeName: '',
        collegeRollNo: '',
        degreeAndBranch: '',
        academicYear: '',
        graduationYear: '',
        cgpaOrPercentage: '',
      };

    case 'retention':
      return {
        companyEmployeeId: prefilledEmpId,
        companyName: '',
        department: prefilledDept,
        designationBand: '',
        managerName: '',
        tenure: '',
        workMode: '',
        officeLocation: '',
      };

    case 'layoff':
      return {
        companyEmployeeId: prefilledEmpId,
        companyName: '',
        departmentCostCenter: prefilledDept,
        directorOrManager: '',
        roleTenure: '',
        systemsOwned: '',
        dependentTeams: '',
        backupCoverage: '',
      };

    case 'hiring':
    default:
      return {
        phone: prefilledPhone,
        employmentStatus: '',
        currentOrgOrCollege: '',
        highestDegree: '',
        totalExperience: '',
        noticePeriod: '',
        currentCity: '',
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
    if (!String(d.degreeAndBranch || '').trim()) missing.push('Degree & Branch');
    if (!String(d.academicYear || '').trim()) missing.push('Current Academic Year');
    if (!String(d.graduationYear || '').trim()) missing.push('Graduation Year');
    if (!String(d.cgpaOrPercentage || '').trim()) missing.push('CGPA / Percentage');
    if (!String(d.phone || '').trim()) missing.push('Phone Number');
  } else if (normalized === 'retention') {
    if (!String(d.companyEmployeeId || '').trim()) missing.push('Company Employee ID');
    if (!String(d.companyName || '').trim()) missing.push('Company Name');
    if (!String(d.department || '').trim()) missing.push('Department');
    if (!String(d.designationBand || '').trim()) missing.push('Designation & Band');
    if (!String(d.managerName || '').trim()) missing.push('Reporting Manager');
    if (!String(d.tenure || '').trim()) missing.push('Tenure at Company');
    if (!String(d.workMode || '').trim()) missing.push('Work Mode');
    if (!String(d.officeLocation || '').trim()) missing.push('Office Location');
  } else if (normalized === 'layoff') {
    if (!String(d.companyEmployeeId || '').trim()) missing.push('Company Employee ID');
    if (!String(d.companyName || '').trim()) missing.push('Company Name');
    if (!String(d.departmentCostCenter || '').trim()) missing.push('Department & Cost Center');
    if (!String(d.directorOrManager || '').trim()) missing.push('Reporting Manager / Director');
    if (!String(d.roleTenure || '').trim()) missing.push('Tenure in Current Role');
    if (!String(d.systemsOwned || '').trim()) missing.push('Core Systems Owned');
    if (!String(d.dependentTeams || '').trim()) missing.push('Dependent Teams');
    if (!String(d.backupCoverage || '').trim()) missing.push('Backup Coverage');
  } else {
    // Hiring mode
    if (!String(d.phone || '').trim()) missing.push('Phone Number');
    if (!String(d.employmentStatus || '').trim()) missing.push('Current Status');
    if (!String(d.currentOrgOrCollege || '').trim()) missing.push('Current Company / College');
    if (!String(d.highestDegree || '').trim()) missing.push('Highest Degree');
    if (!String(d.totalExperience || '').trim()) missing.push('Total Experience');
    if (!String(d.noticePeriod || '').trim()) missing.push('Notice Period');
    if (!String(d.currentCity || '').trim()) missing.push('Current City');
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
      'Degree & Branch': String(d.degreeAndBranch || '').trim(),
      'Academic Year': String(d.academicYear || '').trim(),
      'Graduation Year': String(d.graduationYear || '').trim(),
      'CGPA / Percentage': String(d.cgpaOrPercentage || '').trim(),
      'Phone': String(d.phone || '').trim(),
    };
  }

  if (normalized === 'retention') {
    return {
      'Company Employee ID': String(d.companyEmployeeId || '').trim(),
      'Company Name': String(d.companyName || '').trim(),
      'Department': String(d.department || '').trim(),
      'Designation & Band': String(d.designationBand || '').trim(),
      'Reporting Manager': String(d.managerName || '').trim(),
      'Tenure at Company': String(d.tenure || '').trim(),
      'Work Mode': String(d.workMode || '').trim(),
      'Office Location': String(d.officeLocation || '').trim(),
    };
  }

  if (normalized === 'layoff') {
    return {
      'Company Employee ID': String(d.companyEmployeeId || '').trim(),
      'Company Name': String(d.companyName || '').trim(),
      'Department & Cost Center': String(d.departmentCostCenter || '').trim(),
      'Reporting Manager / Director': String(d.directorOrManager || '').trim(),
      'Tenure in Current Role': String(d.roleTenure || '').trim(),
      'Core Systems Owned': String(d.systemsOwned || '').trim(),
      'Dependent Teams': String(d.dependentTeams || '').trim(),
      'Backup Coverage': String(d.backupCoverage || '').trim(),
    };
  }

  // Hiring mode
  const hiringPayload = {
    'Phone': String(d.phone || '').trim(),
    'Current Status': String(d.employmentStatus || '').trim(),
    'Current Organization / College': String(d.currentOrgOrCollege || '').trim(),
    'Highest Qualification': String(d.highestDegree || '').trim(),
    'Total Experience': String(d.totalExperience || '').trim(),
    'Notice Period': String(d.noticePeriod || '').trim(),
    'Current City': String(d.currentCity || '').trim(),
  };
  if (String(d.portfolioUrl || '').trim()) {
    hiringPayload['Portfolio / GitHub / LinkedIn'] = String(d.portfolioUrl).trim();
  }
  return hiringPayload;
}

export function getModeStepCopy(mode) {
  const normalized = String(mode || 'hiring').toLowerCase();

  switch (normalized) {
    case 'assessment':
      return {
        step1Short: 'College & Student Details',
        step2Short: 'Academic Resume (Required)',
        resumeHeading: 'Upload Student Resume / Academic CV (PDF Mandatory)',
        resumeSubtitle:
          'Uploading your academic resume is mandatory. OMNI-CHECK extracts your projects, internships, and coursework to calibrate your technical questions.',
        resumeDropLabel: 'Upload Student Resume / Academic CV (PDF) *',
        launchHeading: 'Ready to Begin Your Campus Technical Assessment',
        launchIdLabel: 'Registration ID',
      };

    case 'retention':
      return {
        step1Short: 'Employee & Tenure Details',
        step2Short: 'Internal Resume (Required)',
        resumeHeading: 'Upload Updated Employee Resume / Role Profile (PDF Mandatory)',
        resumeSubtitle:
          'Uploading your current role profile or resume is mandatory so the retention evaluation reflects your actual responsibilities and career trajectory.',
        resumeDropLabel: 'Upload Internal Role Profile / Resume (PDF) *',
        launchHeading: 'Ready to Begin Your Retention & Experience Review',
        launchIdLabel: 'Company Employee ID',
      };

    case 'layoff':
      return {
        step1Short: 'Role Criticality Details',
        step2Short: 'Deliverables CV (Required)',
        resumeHeading: 'Upload Resume / Production Deliverables Portfolio (PDF Mandatory)',
        resumeSubtitle:
          'Uploading your resume or deliverables portfolio is mandatory so the workforce impact evaluation verifies your production systems and operational impact.',
        resumeDropLabel: 'Upload Resume / Deliverables Portfolio (PDF) *',
        launchHeading: 'Ready to Begin Your Workforce Impact Review',
        launchIdLabel: 'Company Employee ID',
      };

    case 'hiring':
    default:
      return {
        step1Short: 'Applicant & Experience Details',
        step2Short: 'Candidate Resume (Required)',
        resumeHeading: 'Upload Candidate Resume (PDF Mandatory)',
        resumeSubtitle:
          'Resume upload is compulsory for hiring interviews. OMNI-CHECK extracts your work history and projects to generate verified interview probes.',
        resumeDropLabel: 'Upload Candidate Resume (PDF) *',
        launchHeading: 'Ready to Begin Your Candidate Hiring Interview',
        launchIdLabel: 'Application ID',
      };
  }
}
