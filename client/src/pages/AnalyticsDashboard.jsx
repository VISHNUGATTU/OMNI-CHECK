import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getHrCampaigns,
  getCandidateInvites,
  getReports,
  getInvestigations,
} from '../services/api';
import { OmniCheckLoader } from '../components/brand/OmniCheckBrand';
import InteractiveAnalyticsPlotter from '../components/analytics/InteractiveAnalyticsPlotter';
import {
  Activity,
  BarChart3,
  PieChart,
  TrendingUp,
  Layers,
  RefreshCw,
  Download,
  Pause,
  Play,
  SlidersHorizontal,
  Columns2,
  Square,
  CheckCircle2,
  Users,
  ShieldCheck,
  Award,
  Mail,
} from 'lucide-react';

const DATASET_OPTIONS = [
  { id: 'by_drive', label: 'Candidates by Drive (Scheduled vs Completed)' },
  { id: 'by_mode', label: 'Assessment Modes Distribution (4 Modes)' },
  { id: 'pipeline_funnel', label: 'Candidate Pipeline Funnel (Status)' },
  { id: 'by_role', label: 'Role-Wise Candidate Demand' },
  { id: 'hr_decisions', label: 'HR Final Declared Results (Selected / Retained / Laid Off)' },
  { id: 'ai_verdicts', label: 'AI Recommended Verdicts Breakdown' },
  { id: 'score_averages', label: 'Score Analysis Averages (Out of 10)' },
  { id: 'email_telemetry', label: 'Email Dispatch & Delivery Telemetry' },
  { id: 'daily_timeline', label: 'Daily Scheduling & Completion Trend' },
  { id: 'compliance_verdicts', label: 'Compliance Audits (Kleene 3-Valued Verdicts)' },
];

const GRAPH_OPTIONS = [
  { id: 'bar', label: 'Vertical Bar' },
  { id: 'horizontal_bar', label: 'Horizontal Bar' },
  { id: 'line', label: 'Line Chart' },
  { id: 'area', label: 'Area Chart' },
  { id: 'donut', label: 'Donut Chart' },
  { id: 'pie', label: 'Pie Chart' },
  { id: 'radar', label: 'Radar / Spider' },
  { id: 'scatter', label: 'Scatter / Bubble' },
];

function extractNumericOutOf10(rawVal) {
  if (typeof rawVal === 'number' && !Number.isNaN(rawVal)) return rawVal;
  const match = String(rawVal || '').match(/(\d+(?:\.\d+)?)\s*\/\s*10/);
  return match ? Number(match[1]) : null;
}

function buildDatasetSeries(datasetId, { campaigns, invites, reports, investigations }) {
  if (datasetId === 'by_drive') {
    const map = new Map();
    campaigns.forEach((c) => {
      const id = String(c._id || c.id);
      map.set(id, { label: c.title, value: 0, secondary: 0, secondaryLabel: 'Completed', meta: c.mode?.toUpperCase() });
    });
    invites.forEach((inv) => {
      const key = inv.campaignId ? String(inv.campaignId) : inv.campaignTitle || 'Direct Invites';
      if (!map.has(key)) {
        map.set(key, {
          label: inv.campaignTitle || 'Direct Invites',
          value: 0,
          secondary: 0,
          secondaryLabel: 'Completed',
        });
      }
      const entry = map.get(key);
      entry.value += 1;
      if (inv.status === 'Completed' || inv.status === 'Result Declared') {
        entry.secondary += 1;
      }
    });
    return { rows: [...map.values()], unitSuffix: '' };
  }

  if (datasetId === 'by_mode') {
    const counts = { Hiring: 0, Assessment: 0, Retention: 0, Layoff: 0 };
    invites.forEach((inv) => {
      const m = String(inv.mode || 'hiring').toLowerCase();
      if (m === 'hiring') counts.Hiring += 1;
      else if (m === 'assessment') counts.Assessment += 1;
      else if (m === 'retention') counts.Retention += 1;
      else if (m === 'layoff') counts.Layoff += 1;
    });
    return {
      rows: [
        { label: 'Hiring', value: counts.Hiring, color: '#059669' },
        { label: 'Assessment', value: counts.Assessment, color: '#0D9488' },
        { label: 'Retention', value: counts.Retention, color: '#D97706' },
        { label: 'Layoff', value: counts.Layoff, color: '#E11D48' },
      ],
      unitSuffix: '',
    };
  }

  if (datasetId === 'pipeline_funnel') {
    const stages = [
      { key: 'Scheduled', label: 'Scheduled', color: '#141311' },
      { key: 'Active', label: 'In Progress', color: '#D97706' },
      { key: 'Completed', label: 'Submitted', color: '#0D9488' },
      { key: 'Result Declared', label: 'Declared', color: '#059669' },
      { key: 'Revoked', label: 'Revoked', color: '#E11D48' },
    ];
    return {
      rows: stages.map((st) => ({
        label: st.label,
        value: invites.filter((i) => i.status === st.key).length,
        color: st.color,
      })),
      unitSuffix: '',
    };
  }

  if (datasetId === 'by_role') {
    const counts = {};
    invites.forEach((inv) => {
      const r = inv.role || 'Unspecified';
      counts[r] = (counts[r] || 0) + 1;
    });
    const rows = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([label, value]) => ({ label, value }));
    return { rows, unitSuffix: '' };
  }

  if (datasetId === 'hr_decisions') {
    const counts = {};
    invites
      .filter((i) => i.hrDecision)
      .forEach((inv) => {
        counts[inv.hrDecision] = (counts[inv.hrDecision] || 0) + 1;
      });
    const rows = Object.entries(counts).map(([label, value]) => ({
      label,
      value,
      color: /not selected|laid off|separat/i.test(label)
        ? '#E11D48'
        : /hold|pip|coaching|reassign|follow-up/i.test(label)
        ? '#D97706'
        : '#059669',
    }));
    return { rows, unitSuffix: '' };
  }

  if (datasetId === 'ai_verdicts') {
    const counts = {};
    invites
      .filter((i) => i.aiDecision)
      .forEach((inv) => {
        counts[inv.aiDecision] = (counts[inv.aiDecision] || 0) + 1;
      });
    if (Object.keys(counts).length === 0) {
      reports.forEach((r) => {
        const d = r.decision || 'Evaluated';
        counts[d] = (counts[d] || 0) + 1;
      });
    }
    const rows = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({
        label,
        value,
        color: /do not|separation|pip|flag/i.test(label)
          ? '#E11D48'
          : /hold|conditional|reassign/i.test(label)
          ? '#D97706'
          : '#059669',
      }));
    return { rows, unitSuffix: '' };
  }

  if (datasetId === 'score_averages') {
    const buckets = {};
    invites.forEach((inv) => {
      if (!inv.scoreBreakdown || typeof inv.scoreBreakdown !== 'object') return;
      Object.entries(inv.scoreBreakdown).forEach(([metricName, rawVal]) => {
        const num = extractNumericOutOf10(rawVal);
        if (num === null) return;
        if (!buckets[metricName]) buckets[metricName] = { sum: 0, count: 0 };
        buckets[metricName].sum += num;
        buckets[metricName].count += 1;
      });
    });
    const rows = Object.entries(buckets).map(([label, { sum, count }]) => ({
      label,
      value: Number((sum / count).toFixed(1)),
      meta: `${count} sample${count === 1 ? '' : 's'}`,
    }));
    return { rows, unitSuffix: '/10' };
  }

  if (datasetId === 'email_telemetry') {
    const inviteSent = invites.filter((i) => i.emailSent).length;
    const inviteUnsent = invites.length - inviteSent;
    const resultSent = invites.filter((i) => i.resultEmailSent).length;
    const resultDeclaredPendingMail = invites.filter(
      (i) => i.status === 'Result Declared' && !i.resultEmailSent
    ).length;
    return {
      rows: [
        { label: 'Invite Sent', value: inviteSent, color: '#059669' },
        { label: 'Invite Manual', value: inviteUnsent, color: '#D97706' },
        { label: 'Result Emailed', value: resultSent, color: '#0D9488' },
        { label: 'Result Pending Mail', value: resultDeclaredPendingMail, color: '#E11D48' },
      ],
      unitSuffix: '',
    };
  }

  if (datasetId === 'daily_timeline') {
    const dayMap = {};
    invites.forEach((inv) => {
      const d = inv.createdAt ? String(inv.createdAt).slice(0, 10) : 'Today';
      if (!dayMap[d]) dayMap[d] = { label: d.slice(5) || d, value: 0, secondary: 0, secondaryLabel: 'Completed' };
      dayMap[d].value += 1;
      if (inv.status === 'Completed' || inv.status === 'Result Declared') {
        dayMap[d].secondary += 1;
      }
    });
    const rows = Object.entries(dayMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-10)
      .map(([, v]) => v);
    return { rows, unitSuffix: '' };
  }

  // compliance_verdicts
  const compliant = investigations.filter((i) => i.ruleEngineResult?.status === 'compliant').length;
  const violation = investigations.filter((i) => i.ruleEngineResult?.status === 'violation').length;
  const indet = Math.max(0, investigations.length - compliant - violation);
  return {
    rows: [
      { label: 'Compliant (TRUE)', value: compliant, color: '#059669' },
      { label: 'Indeterminate', value: indet, color: '#D97706' },
      { label: 'Violation (FALSE)', value: violation, color: '#E11D48' },
    ],
    unitSuffix: '',
  };
}

function PlotStudioCard({
  titlePrefix,
  datasetId,
  onDatasetChange,
  graphType,
  onGraphChange,
  filteredData,
  showTable,
  onToggleTable,
  onExportCsv,
}) {
  const { rows, unitSuffix } = useMemo(
    () => buildDatasetSeries(datasetId, filteredData),
    [datasetId, filteredData]
  );

  const selectedDatasetMeta = DATASET_OPTIONS.find((o) => o.id === datasetId);

  return (
    <div className="card p-5 sm:p-6 space-y-4 shadow-soft flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              {titlePrefix}
            </span>
            <h3 className="font-display text-base font-extrabold text-[#141311]">
              {selectedDatasetMeta?.label || 'Custom Plot'}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleTable}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                showTable
                  ? 'bg-[#141311] text-white border-[#141311]'
                  : 'bg-[#FAF9F6] text-stone-600 hover:text-[#141311] border-[#E7E4DC]'
              }`}
            >
              {showTable ? 'Chart' : 'Table'}
            </button>
            <button
              type="button"
              onClick={() => onExportCsv(selectedDatasetMeta?.label || datasetId, rows)}
              className="p-1.5 rounded-lg bg-[#FAF9F6] hover:bg-emerald-50 border border-[#E7E4DC] text-stone-600 hover:text-emerald-800 cursor-pointer"
              title="Export Plotted Data as CSV"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive "What to Plot" + "Which Graph" Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
          <div>
            <label className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-stone-500 mb-1">
              What to Plot (Metric / Dataset)
            </label>
            <select
              value={datasetId}
              onChange={(e) => onDatasetChange(e.target.value)}
              className="field bg-white py-2 text-xs font-semibold"
            >
              {DATASET_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-stone-500 mb-1">
              Which Graph (Visualization Type)
            </label>
            <select
              value={graphType}
              onChange={(e) => onGraphChange(e.target.value)}
              className="field bg-white py-2 text-xs font-semibold"
            >
              {GRAPH_OPTIONS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Live Graph OR Raw Data Table */}
      {showTable ? (
        <div className="border border-[#E7E4DC] rounded-xl overflow-hidden max-h-72 overflow-y-auto">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-[#FAF9F6] text-stone-500 font-mono uppercase text-[10px] border-b border-[#E7E4DC]">
              <tr>
                <th className="px-3.5 py-2.5">Category / Dimension</th>
                <th className="px-3.5 py-2.5 text-right">Value</th>
                {rows.some((r) => r.secondary !== undefined) && (
                  <th className="px-3.5 py-2.5 text-right">Secondary</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E4DC]">
              {rows.map((r, i) => (
                <tr key={`${r.label}-${i}`}>
                  <td className="px-3.5 py-2 font-semibold text-[#141311]">{r.label}</td>
                  <td className="px-3.5 py-2 text-right font-mono font-bold text-emerald-800">
                    {r.value}
                    {unitSuffix}
                  </td>
                  {rows.some((x) => x.secondary !== undefined) && (
                    <td className="px-3.5 py-2 text-right font-mono text-amber-700">
                      {r.secondary ?? '-'}
                    </td>
                  )}
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-stone-400">
                    No matching data points yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <InteractiveAnalyticsPlotter
          data={rows}
          graphType={graphType}
          unitSuffix={unitSuffix}
          emptyText="No live data points yet for this selection. Launch a drive or adjust filters above."
        />
      )}
    </div>
  );
}

export default function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [liveRefreshSec, setLiveRefreshSec] = useState(10); // 0 = paused

  // Raw live backend datasets
  const [campaigns, setCampaigns] = useState([]);
  const [invites, setInvites] = useState([]);
  const [reports, setReports] = useState([]);
  const [investigations, setInvestigations] = useState([]);

  // Global cross-filters
  const [driveFilter, setDriveFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');

  // Dual interactive plotter controls
  const [splitView, setSplitView] = useState(true);
  const [primaryDataset, setPrimaryDataset] = useState('by_drive');
  const [primaryGraph, setPrimaryGraph] = useState('bar');
  const [primaryTable, setPrimaryTable] = useState(false);

  const [secondaryDataset, setSecondaryDataset] = useState('pipeline_funnel');
  const [secondaryGraph, setSecondaryGraph] = useState('donut');
  const [secondaryTable, setSecondaryTable] = useState(false);

  const fetchLiveTelemetry = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setSyncing(true);
    try {
      const [campRes, invRes, repRes, compRes] = await Promise.allSettled([
        getHrCampaigns(),
        getCandidateInvites(),
        getReports(),
        getInvestigations(),
      ]);

      if (campRes.status === 'fulfilled') setCampaigns(campRes.value.data?.campaigns || []);
      if (invRes.status === 'fulfilled') setInvites(invRes.value.data?.invites || []);
      if (repRes.status === 'fulfilled') setReports(repRes.value.data?.reports || []);
      if (compRes.status === 'fulfilled' && Array.isArray(compRes.value.data)) {
        setInvestigations(compRes.value.data);
      }
      setLastSyncedAt(new Date().toLocaleTimeString());
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [campRes, invRes, repRes, compRes] = await Promise.allSettled([
          getHrCampaigns(),
          getCandidateInvites(),
          getReports(),
          getInvestigations(),
        ]);
        if (!active) return;
        if (campRes.status === 'fulfilled') setCampaigns(campRes.value.data?.campaigns || []);
        if (invRes.status === 'fulfilled') setInvites(invRes.value.data?.invites || []);
        if (repRes.status === 'fulfilled') setReports(repRes.value.data?.reports || []);
        if (compRes.status === 'fulfilled' && Array.isArray(compRes.value.data)) {
          setInvestigations(compRes.value.data);
        }
        setLastSyncedAt(new Date().toLocaleTimeString());
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!liveRefreshSec) return undefined;
    const timer = setInterval(() => {
      fetchLiveTelemetry(false);
    }, liveRefreshSec * 1000);
    return () => clearInterval(timer);
  }, [liveRefreshSec, fetchLiveTelemetry]);

  const distinctRoles = useMemo(() => {
    const set = new Set();
    invites.forEach((i) => {
      if (i.role) set.add(i.role);
    });
    return [...set].sort();
  }, [invites]);

  const filteredData = useMemo(() => {
    const fInvites = invites.filter((inv) => {
      if (driveFilter !== 'all' && String(inv.campaignId || '') !== driveFilter) return false;
      if (modeFilter !== 'all' && (inv.mode || 'hiring') !== modeFilter) return false;
      if (roleFilter !== 'all' && inv.role !== roleFilter) return false;
      return true;
    });
    const fCampaigns = campaigns.filter((c) => {
      if (driveFilter !== 'all' && String(c._id || c.id) !== driveFilter) return false;
      if (modeFilter !== 'all' && (c.mode || 'hiring') !== modeFilter) return false;
      return true;
    });
    const fReports = reports.filter((r) => {
      if (modeFilter !== 'all' && (r.mode || '') !== modeFilter) return false;
      return true;
    });
    return {
      campaigns: fCampaigns,
      invites: fInvites,
      reports: fReports,
      investigations,
    };
  }, [campaigns, invites, reports, investigations, driveFilter, modeFilter, roleFilter]);

  const handleExportCsv = (title, rows) => {
    const headers = ['Label', 'Value', 'Secondary'];
    const lines = [
      headers.join(','),
      ...rows.map((r) =>
        [`"${String(r.label).replace(/"/g, '""')}"`, r.value, r.secondary ?? ''].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OMNI_CHECK_${title.replace(/[^a-zA-Z0-9]+/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="CONNECTING REAL-TIME ANALYTICS..."
        sublabel="Streaming live drive telemetry, candidate funnel metrics, and compliance audits."
      />
    );
  }

  const totalScheduled = filteredData.invites.length;
  const totalCompleted = filteredData.invites.filter(
    (i) => i.status === 'Completed' || i.status === 'Result Declared'
  ).length;
  const totalDeclared = filteredData.invites.filter((i) => i.status === 'Result Declared').length;
  const totalEmailsSent = filteredData.invites.filter((i) => i.emailSent).length;
  const completionRate =
    totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Live Real-Time Header */}
      <div className="card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold text-emerald-800">
              <span
                className={`h-2 w-2 rounded-full ${
                  liveRefreshSec ? 'bg-emerald-500 animate-pulse' : 'bg-stone-400'
                }`}
              />
              {liveRefreshSec ? `REAL-TIME SYNC (${liveRefreshSec}s)` : 'SYNC PAUSED'}
            </span>
            {lastSyncedAt && (
              <span className="font-mono text-[10.5px] text-stone-500">
                Last updated: {lastSyncedAt}
              </span>
            )}
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#141311] mt-1">
            Real-Time Interactive Analytics Studio
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Pick any live metric to plot, switch across 8 graph types instantly, filter by drive/mode/role, and export CSV snapshots.
          </p>
        </div>

        {/* Live Stream Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={liveRefreshSec}
            onChange={(e) => setLiveRefreshSec(Number(e.target.value))}
            className="field py-2 text-xs font-mono w-auto"
            aria-label="Auto-refresh interval"
          >
            <option value={5}>Live: 5s</option>
            <option value={10}>Live: 10s</option>
            <option value={30}>Live: 30s</option>
            <option value={0}>Paused</option>
          </select>

          <button
            type="button"
            onClick={() => setLiveRefreshSec((s) => (s ? 0 : 10))}
            className="btn-secondary px-3 py-2 text-xs"
          >
            {liveRefreshSec ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{liveRefreshSec ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSplitView((v) => !v)}
            className="btn-secondary px-3 py-2 text-xs"
            title="Toggle single or side-by-side dual plotter"
          >
            {splitView ? <Square className="h-3.5 w-3.5" /> : <Columns2 className="h-3.5 w-3.5" />}
            <span>{splitView ? 'Single View' : 'Split 2 Charts'}</span>
          </button>

          <button
            type="button"
            onClick={() => fetchLiveTelemetry(false)}
            className="btn-primary px-3.5 py-2 text-xs cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Sync Now</span>
          </button>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {[
          {
            label: 'Active Drives',
            value: filteredData.campaigns.filter((c) => c.status !== 'Closed' && c.status !== 'Archived').length,
            sub: `${filteredData.campaigns.filter((c) => c.status === 'Closed' || c.status === 'Archived').length} closed • ${filteredData.campaigns.length} total`,
            icon: Layers,
            tone: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          },
          {
            label: 'Scheduled Tests',
            value: totalScheduled,
            sub: `${totalEmailsSent} emailed`,
            icon: Users,
            tone: 'bg-[#FAF9F6] text-[#141311] border-[#E7E4DC]',
          },
          {
            label: 'Completion Rate',
            value: `${completionRate}%`,
            sub: `${totalCompleted} submitted`,
            icon: CheckCircle2,
            tone: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          },
          {
            label: 'Results Declared',
            value: totalDeclared,
            sub: `${filteredData.reports.length} PDF reports`,
            icon: Award,
            tone: 'bg-amber-50 text-amber-700 border-amber-200',
          },
          {
            label: 'Compliance Audits',
            value: investigations.length,
            sub: 'Kleene verified',
            icon: ShieldCheck,
            tone: 'bg-teal-50 text-teal-800 border-teal-200',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card p-4 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  {kpi.label}
                </span>
                <span className={`h-8 w-8 rounded-xl border flex items-center justify-center ${kpi.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div>
                <div className="font-display font-extrabold text-2xl text-[#141311]">{kpi.value}</div>
                <div className="text-[11px] text-stone-500">{kpi.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Cross-Filter Bar */}
      <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#141311]">
          <SlidersHorizontal className="h-4 w-4 text-emerald-700" />
          <span>Live Data Filters:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
          <select
            value={driveFilter}
            onChange={(e) => setDriveFilter(e.target.value)}
            className="field py-2 text-xs w-auto min-w-[160px]"
          >
            <option value="all">All Drives ({campaigns.length})</option>
            {campaigns.map((c) => (
              <option key={c._id || c.id} value={String(c._id || c.id)}>
                {c.title}
              </option>
            ))}
          </select>

          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="field py-2 text-xs w-auto"
          >
            <option value="all">All 4 Modes</option>
            <option value="hiring">Hiring</option>
            <option value="assessment">Assessment</option>
            <option value="retention">Retention</option>
            <option value="layoff">Layoff</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="field py-2 text-xs w-auto min-w-[150px]"
          >
            <option value="all">All Roles</option>
            {distinctRoles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {(driveFilter !== 'all' || modeFilter !== 'all' || roleFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setDriveFilter('all');
                setModeFilter('all');
                setRoleFilter('all');
              }}
              className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Quick Preset Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-400 mr-1">
          Instant Presets:
        </span>
        {[
          { label: 'Drive Progress (Bar)', d1: 'by_drive', g1: 'bar', d2: 'pipeline_funnel', g2: 'donut', icon: BarChart3 },
          { label: 'HR Results (Pie + Bar)', d1: 'hr_decisions', g1: 'pie', d2: 'ai_verdicts', g2: 'horizontal_bar', icon: PieChart },
          { label: 'Score Radar + Modes', d1: 'score_averages', g1: 'radar', d2: 'by_mode', g2: 'bar', icon: Activity },
          { label: 'Daily Trend (Area + Scatter)', d1: 'daily_timeline', g1: 'area', d2: 'by_role', g2: 'scatter', icon: TrendingUp },
          { label: 'Email & Compliance', d1: 'email_telemetry', g1: 'donut', d2: 'compliance_verdicts', g2: 'bar', icon: Mail },
        ].map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setPrimaryDataset(p.d1);
                setPrimaryGraph(p.g1);
                setSecondaryDataset(p.d2);
                setSecondaryGraph(p.g2);
                setSplitView(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-[#E7E4DC] hover:border-emerald-300 text-xs font-semibold text-stone-700 hover:text-emerald-900 transition-colors cursor-pointer"
            >
              <Icon className="h-3.5 w-3.5 text-emerald-700" />
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Plot Studio Canvas (1 or 2 Independent Live Plotters) */}
      <div className={`grid grid-cols-1 ${splitView ? 'lg:grid-cols-2' : ''} gap-6`}>
        <PlotStudioCard
          titlePrefix="PLOT 01 • PRIMARY ANALYSIS"
          datasetId={primaryDataset}
          onDatasetChange={setPrimaryDataset}
          graphType={primaryGraph}
          onGraphChange={setPrimaryGraph}
          filteredData={filteredData}
          showTable={primaryTable}
          onToggleTable={() => setPrimaryTable((v) => !v)}
          onExportCsv={handleExportCsv}
        />

        {splitView && (
          <PlotStudioCard
            titlePrefix="PLOT 02 • COMPARISON ANALYSIS"
            datasetId={secondaryDataset}
            onDatasetChange={setSecondaryDataset}
            graphType={secondaryGraph}
            onGraphChange={setSecondaryGraph}
            filteredData={filteredData}
            showTable={secondaryTable}
            onToggleTable={() => setSecondaryTable((v) => !v)}
            onExportCsv={handleExportCsv}
          />
        )}
      </div>

      {/* Quick Action Footer Link */}
      <div className="card p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
        <span>
          All charts compute directly from live MongoDB / JSON records across Drives, Invites, Scorecards, and Compliance Audits.
        </span>
        <div className="flex items-center gap-3">
          <Link to="/hr?view=launch" className="font-bold text-emerald-800 hover:underline">
            Launch New Drive →
          </Link>
          <Link to="/hr?view=results" className="font-bold text-[#141311] hover:underline">
            Declare Results →
          </Link>
        </div>
      </div>
    </div>
  );
}
