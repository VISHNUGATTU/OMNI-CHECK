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
} from 'lucide-react';
import { getJobs, createJob, enrollCandidate, uploadResume, getCandidates } from '../services/api';
import { OmniCheckLoader } from '../components/brand/OmniCheckBrand';

export default function HRSuite() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('candidates');
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [jobTitle, setJobTitle] = useState('Senior Backend & Distributed Systems Engineer');
  const [department, setDepartment] = useState('Engineering');
  const [jdText, setJdText] = useState(`We are seeking an experienced Backend Engineer to design scalable distributed architectures.
Key Responsibilities:
- Design microservices with Node.js, Python, or Go.
- Manage PostgreSQL databases and Redis caching.
- Solve concurrency and latency challenges.
- Adhere to strict security and CI/CD best practices.`);

  const [candidateName, setCandidateName] = useState('Afsheen Khan');
  const [candidateEmail, setCandidateEmail] = useState('afsheen.khan@example.com');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [resumeText, setResumeText] = useState(`Afsheen Khan - Senior Software Engineer
Summary: 5+ years of experience designing high-throughput backend services and cloud architectures.
Skills: Node.js, Express, MongoDB, PostgreSQL, Redis, Docker, Microservices, React.
Flagship Project: Distributed Event Processing Pipeline handling 100K msg/sec using Kafka and Redis caching.
Education: B.Tech in Computer Science.`);
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', jobTitle);
      formData.append('department', department);
      formData.append('jdText', jdText);

      await createJob(formData);
      alert('Job Requisition created successfully!');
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
      });

      const newCandId = enrollRes.data?._id || enrollRes.data?.id;

      if (newCandId) {
        const formData = new FormData();
        formData.append('resumeText', resumeText);
        if (resumeFile) formData.append('resumeFile', resumeFile);
        await uploadResume(newCandId, formData);
      }

      alert('Candidate enrolled and resume analyzed successfully!');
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
        accent="indigo"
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
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="eyebrow text-indigo-700">Module 02 • Proctored Surveillance Engine</span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#060C1D]">
              HR Intelligence &amp; Adaptive Interview Suite
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Job Requisitions • Resume Entity Extraction • Live Proctoring • 15-Milestone Honeypot Roadmap
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('candidates')}
            className={`text-xs px-4 py-2.5 rounded-xl font-semibold transition ${
              activeTab === 'candidates'
                ? 'bg-[#060C1D] text-white shadow-xs'
                : 'bg-[#F4F7FC] text-slate-700 hover:bg-slate-200/70 border border-[#E2EAF4]'
            }`}
          >
            Candidate Pipeline ({candidates.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('enroll')}
            className={`text-xs px-4 py-2.5 rounded-xl font-semibold transition inline-flex items-center gap-1.5 ${
              activeTab === 'enroll'
                ? 'bg-[#060C1D] text-white shadow-xs'
                : 'bg-[#F4F7FC] text-slate-700 hover:bg-slate-200/70 border border-[#E2EAF4]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Enroll Candidate
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            className={`text-xs px-4 py-2.5 rounded-xl font-semibold transition inline-flex items-center gap-1.5 ${
              activeTab === 'jobs'
                ? 'bg-[#060C1D] text-white shadow-xs'
                : 'bg-[#F4F7FC] text-slate-700 hover:bg-slate-200/70 border border-[#E2EAF4]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" /> Job Requisitions ({jobs.length})
          </button>
        </div>
      </div>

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
                      <h3 className="font-display font-bold text-[#060C1D] text-base truncate">
                        {cand.employeeName}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">{cand.jobRoleTitle}</p>
                    </div>
                    <span
                      className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase border shrink-0 ${
                        cand.status === 'Evaluated'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : cand.status === 'In Progress'
                          ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}
                    >
                      {cand.status}
                    </span>
                  </div>

                  {cand.skills && cand.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {cand.skills.slice(0, 4).map((sk, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#F4F7FC] text-slate-700 border border-[#E2EAF4]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#E2EAF4]">
                    <span className="text-slate-500 inline-flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-slate-400" /> Proctoring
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
                    className="btn-primary py-2 px-3 text-xs"
                  >
                    <Video className="w-3.5 h-3.5" /> Launch
                  </button>
                  {hasReport ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/report/${candId}`)}
                      className="btn-secondary py-2 px-3 text-xs"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-600" /> Dossier
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="py-2 px-3 rounded-xl bg-[#F4F7FC] text-slate-400 border border-[#E2EAF4] text-xs font-medium cursor-not-allowed"
                    >
                      Pending
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {candidates.length === 0 && (
            <div className="col-span-full card p-12 text-center text-slate-500 border-dashed border-2 border-[#CBD5E1] space-y-3">
              <p className="text-sm font-medium text-slate-600">
                No candidates enrolled yet. Click &ldquo;Enroll Candidate&rdquo; to ingest a resume and launch a live interview.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('enroll')}
                className="btn-primary text-xs px-5 py-2.5"
              >
                <UserPlus className="w-3.5 h-3.5" /> Enroll First Candidate
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ENROLL CANDIDATE */}
      {activeTab === 'enroll' && (
        <div className="max-w-2xl mx-auto card p-6 sm:p-8 space-y-5">
          {submitting ? (
            <OmniCheckLoader
              accent="indigo"
              label="ENROLLING & ANALYZING RESUME..."
              sublabel="Extracting verified technical skills and preparing 15-milestone interview context."
            />
          ) : (
            <>
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#E2EAF4]">
                <Radar className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="font-display text-lg font-bold text-[#060C1D]">
                    Enroll Candidate &amp; Resume Ingestion
                  </h3>
                  <p className="text-xs text-slate-500">
                    Automatically extracts skills and primes the live proctored interview engine.
                  </p>
                </div>
              </div>

              <form onSubmit={handleEnrollCandidate} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="field-label">Full Name</label>
                    <input
                      type="text"
                      required
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="field-label">Email Address</label>
                    <input
                      type="email"
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      className="field"
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Target Job Requisition</label>
                  <select
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    className="field"
                  >
                    {jobs.map((j) => (
                      <option key={j._id || j.id} value={j._id || j.id}>
                        {j.title} ({j.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="field-label">Candidate Resume (PDF or Paste Text)</label>
                  <div className="mb-2.5">
                    <input
                      type="file"
                      accept=".pdf,.txt,.docx"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                      className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border file:border-[#E2EAF4] file:text-xs file:font-semibold file:bg-[#F4F7FC] file:text-blue-700 hover:file:bg-blue-50"
                    />
                  </div>
                  <textarea
                    rows={5}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Or paste candidate resume text here..."
                    className="field font-mono text-xs"
                  />
                </div>

                <button type="submit" className="btn-primary btn-primary-shimmer w-full py-3.5">
                  Enroll Candidate &amp; Extract Skills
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
            <h3 className="font-display text-base font-bold text-[#060C1D] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" /> Create Job Requisition
            </h3>

            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label className="field-label">Job Title</label>
                <input
                  type="text"
                  required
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
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  className="field font-mono text-xs"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? 'Saving Requisition...' : 'Save Job Requisition'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="eyebrow text-slate-500">Active Job Postings ({jobs.length})</h3>
            {jobs.map((j) => (
              <div key={j._id || j.id} className="card p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-[#060C1D] text-base">{j.title}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-mono text-[10px] font-bold">
                    {j.department}
                  </span>
                </div>
                <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">{j.jdText}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
