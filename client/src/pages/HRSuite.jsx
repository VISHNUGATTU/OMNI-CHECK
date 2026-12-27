import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Briefcase,
  UserPlus,
  FileText,
  Video,
  ShieldAlert,
  Radar,
  Mail,
  Copy,
  Check,
  KeyRound,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  getJobs,
  createJob,
  enrollCandidate,
  uploadResume,
  getCandidates,
  resendCandidateInvite,
} from '../services/api';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../components/brand/OmniCheckBrand';

export default function HRSuite() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('candidates');
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [jdText, setJdText] = useState('');

  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [issuedBanner, setIssuedBanner] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');
  const [resendingId, setResendingId] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [jobsRes, candRes] = await Promise.all([getJobs(), getCandidates()]);
      if (Array.isArray(jobsRes.data)) {
        setJobs(jobsRes.data);
        if (jobsRes.data.length > 0 && !selectedJobId) {
          setSelectedJobId(jobsRes.data[0]._id || jobsRes.data[0].id);
        }
      }
      if (Array.isArray(candRes.data)) {
        setCandidates(candRes.data);
      }
    } catch (e) {
      console.warn('Error fetching HR data:', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleResendEmail = async (cand) => {
    if (!cand.inviteId) return;
    setResendingId(cand.inviteId);
    try {
      const res = await resendCandidateInvite(cand.inviteId);
      setIssuedBanner({
        candidateName: cand.employeeName,
        email: cand.email,
        passcode: cand.passcode,
        emailResult: res.data?.emailResult,
      });
    } catch (err) {
      alert(err.response?.data?.error || 'Could not resend passcode email.');
    } finally {
      setResendingId('');
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', jobTitle);
      formData.append('department', department);
      formData.append('jdText', jdText);

      await createJob(formData);
      setJobTitle('');
      setJdText('');
      fetchData();
      setActiveTab('candidates');
    } catch (err) {
      alert('Failed to create job: ' + (err.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnrollCandidate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const enrollRes = await enrollCandidate({
        employeeName: candidateName,
        email: candidateEmail,
        jobId: selectedJobId,
        department,
        scheduledFor,
      });

      const newCandId = enrollRes.data?._id || enrollRes.data?.id;

      if (newCandId && (resumeText.trim() || resumeFile)) {
        const formData = new FormData();
        formData.append('resumeText', resumeText);
        if (resumeFile) formData.append('resumeFile', resumeFile);
        await uploadResume(newCandId, formData);
      }

      setIssuedBanner({
        candidateName,
        email: candidateEmail,
        passcode: enrollRes.data?.passcode || enrollRes.data?.invite?.passcode || '',
        emailResult: enrollRes.data?.emailResult,
      });

      setCandidateName('');
      setCandidateEmail('');
      setScheduledFor('');
      setResumeText('');
      setResumeFile(null);

      fetchData();
      setActiveTab('candidates');
    } catch (err) {
      alert('Enrollment failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && candidates.length === 0 && jobs.length === 0) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="amber"
        label="SYNCING HR INTERVIEW SUITE..."
        sublabel="Loading candidate pipeline, job requisitions, and proctoring telemetry."
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="eyebrow text-amber-700">Proctored Surveillance Engine</span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311]">
              HR Intelligence &amp; Adaptive Interview Suite
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Job Requisitions • Candidate Scheduling • Auto-Emailed Passcodes • 15-Milestone Honeypot Proctoring
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('candidates')}
            className={`text-xs px-4 py-2.5 rounded-xl font-semibold transition cursor-pointer ${
              activeTab === 'candidates'
                ? 'bg-[#141311] text-white shadow-xs'
                : 'bg-[#FAF9F6] text-stone-700 hover:bg-[#F4F1EA] border border-[#E7E4DC]'
            }`}
          >
            Candidate Pipeline ({candidates.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('enroll')}
            className={`text-xs px-4 py-2.5 rounded-xl font-semibold transition inline-flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'enroll'
                ? 'bg-[#141311] text-white shadow-xs'
                : 'bg-[#FAF9F6] text-stone-700 hover:bg-[#F4F1EA] border border-[#E7E4DC]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Schedule &amp; Enroll
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            className={`text-xs px-4 py-2.5 rounded-xl font-semibold transition inline-flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'jobs'
                ? 'bg-[#141311] text-white shadow-xs'
                : 'bg-[#FAF9F6] text-stone-700 hover:bg-[#F4F1EA] border border-[#E7E4DC]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" /> Job Requisitions ({jobs.length})
          </button>
        </div>
      </div>

      {/* Passcode Dispatch Banner */}
      {issuedBanner?.passcode && (
        <div className="card p-4 sm:p-5 border-emerald-300 bg-emerald-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                <CheckCircle2 className="w-3 h-3" /> INTERVIEW SCHEDULED
              </span>
              {issuedBanner.emailResult?.sent ? (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-emerald-800 border border-emerald-200">
                  <Mail className="w-3 h-3" /> EMAILED TO {issuedBanner.email}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                  <AlertCircle className="w-3 h-3" /> {issuedBanner.emailResult?.reason || 'Share passcode manually'}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#141311]">
              Candidate Passcode ({issuedBanner.candidateName}):{' '}
              <span className="font-mono px-2.5 py-0.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 tracking-wider">
                {issuedBanner.passcode}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCopyCode(issuedBanner.passcode)}
            className="btn-secondary text-xs px-3.5 py-2 shrink-0"
          >
            {copiedCode === issuedBanner.passcode ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Passcode
              </>
            )}
          </button>
        </div>
      )}

      {/* TAB 1: CANDIDATE PIPELINE */}
      {activeTab === 'candidates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {candidates.map((cand) => {
            const candId = cand._id || cand.id;
            const hasReport = cand.status === 'Evaluated' || cand.qaReport?.length > 0;

            return (
              <div key={candId} className="card card-hover p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-[#141311] text-base truncate">
                        {cand.employeeName}
                      </h3>
                      <p className="text-xs text-stone-500 truncate">{cand.jobRoleTitle}</p>
                      {cand.email && (
                        <p className="text-[11px] font-mono text-stone-400 truncate mt-0.5">
                          {cand.email}
                        </p>
                      )}
                    </div>
                    <span
                      className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase border shrink-0 ${
                        cand.status === 'Evaluated'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : cand.status === 'In Progress'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-[#F4F1EA] text-stone-700 border-[#E7E4DC]'
                      }`}
                    >
                      {cand.status}
                    </span>
                  </div>

                  {cand.passcode && (
                    <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <KeyRound className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="font-mono text-xs font-extrabold text-[#141311] tracking-wider truncate">
                          {cand.passcode}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyCode(cand.passcode)}
                          className="p-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-[#E7E4DC] text-stone-600 hover:text-emerald-800 cursor-pointer"
                          title="Copy candidate passcode"
                        >
                          {copiedCode === cand.passcode ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                        {cand.inviteId && cand.email && (
                          <button
                            type="button"
                            disabled={resendingId === cand.inviteId}
                            onClick={() => handleResendEmail(cand)}
                            className="p-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-[#E7E4DC] text-stone-600 hover:text-emerald-800 cursor-pointer disabled:opacity-50"
                            title="Resend passcode email"
                          >
                            <Mail className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {cand.skills && cand.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {cand.skills.slice(0, 4).map((sk, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#FAF9F6] text-stone-700 border border-[#E7E4DC]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#E7E4DC]">
                    <span className="text-stone-500 inline-flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-stone-400" /> Proctoring
                    </span>
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        cand.proctoringStatus === 'Clean' || !cand.proctoringStatus
                          ? 'text-emerald-700'
                          : cand.proctoringStatus === 'Warning'
                          ? 'text-amber-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {cand.proctoringStatus || 'Clean'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/interview/${candId}`)}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <Video className="w-3.5 h-3.5 text-emerald-700" /> Preview
                  </button>
                  {hasReport ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/report/${candId}`)}
                      className="btn-primary py-2 px-3 text-xs"
                    >
                      <FileText className="w-3.5 h-3.5" /> Dossier
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="py-2 px-3 rounded-xl bg-[#FAF9F6] text-stone-400 border border-[#E7E4DC] text-xs font-medium cursor-not-allowed"
                    >
                      Pending
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {candidates.length === 0 && (
            <div className="col-span-full card p-12 text-center text-stone-500 border-dashed border-2 border-[#D6D1C4] space-y-3">
              <p className="text-sm font-medium text-stone-600">
                No candidates scheduled yet. Enroll a candidate to automatically generate and email their private interview passcode.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('enroll')}
                className="btn-primary text-xs px-5 py-2.5"
              >
                <UserPlus className="w-3.5 h-3.5" /> Schedule First Candidate
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SCHEDULE & ENROLL CANDIDATE */}
      {activeTab === 'enroll' && (
        <div className="max-w-2xl mx-auto card p-6 sm:p-8 space-y-5">
          {submitting ? (
            <OmniCheckLoader
              accent="amber"
              label="SCHEDULING & EMAILING CANDIDATE PASSCODE..."
              sublabel="Extracting verified skills, creating candidate passcode, and dispatching email."
            />
          ) : (
            <>
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#E7E4DC]">
                <Radar className="w-5 h-5 text-emerald-700" />
                <div>
                  <h3 className="font-display text-lg font-bold text-[#141311]">
                    Schedule Interview &amp; Email Candidate Passcode
                  </h3>
                  <p className="text-xs text-stone-500">
                    Automatically creates a unique candidate passcode and sends it to the candidate&apos;s email.
                  </p>
                </div>
              </div>

              <form onSubmit={handleEnrollCandidate} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="field-label">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rohan Verma"
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="field-label">Candidate Email * (Passcode Sent Here)</label>
                    <input
                      type="email"
                      required
                      placeholder="candidate@gmail.com"
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      className="field"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="field-label">Target Job Requisition</label>
                    <select
                      value={selectedJobId}
                      onChange={(e) => setSelectedJobId(e.target.value)}
                      className="field"
                    >
                      <option value="">General Software Engineer</option>
                      {jobs.map((j) => (
                        <option key={j._id || j.id} value={j._id || j.id}>
                          {j.title} ({j.department})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Scheduled Date &amp; Time (Optional)</label>
                    <input
                      type="datetime-local"
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      className="field"
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Candidate Resume (PDF or Paste Text)</label>
                  <div className="mb-2.5">
                    <input
                      type="file"
                      accept=".pdf,.txt,.docx"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                      className="text-xs text-stone-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border file:border-[#E7E4DC] file:text-xs file:font-semibold file:bg-[#FAF9F6] file:text-emerald-800 hover:file:bg-emerald-50"
                    />
                  </div>
                  <textarea
                    rows={5}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Upload a PDF above or paste candidate resume highlights..."
                    className="field font-mono text-xs"
                  />
                </div>

                <button type="submit" className="btn-primary btn-primary-shimmer w-full py-3.5">
                  Schedule Interview &amp; Email Candidate Passcode
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* TAB 3: JOB REQUISITIONS */}
      {activeTab === 'jobs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 card p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#141311] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-700" /> Create Job Requisition
            </h3>

            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label className="field-label">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Backend & Distributed Systems Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Job Description (JD)</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Paste key responsibilities, required stack, and experience criteria..."
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  className="field font-mono text-xs"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? (
                  <OmniCheckMiniLoader size={16} label="Saving Requisition..." />
                ) : (
                  'Save Job Requisition'
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="eyebrow text-stone-500">Active Job Postings ({jobs.length})</h3>
            {jobs.map((j) => (
              <div key={j._id || j.id} className="card p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-[#141311] text-base">{j.title}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[10px] font-bold">
                    {j.department}
                  </span>
                </div>
                <p className="text-stone-600 text-xs leading-relaxed line-clamp-3">{j.jdText}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
