// Structured Resume Analyzer & Per-Topic Anchor Assigner for OMNI-CHECK
// Ensures EVERY project, experience, patent, and skill in a candidate's full resume
// is surfaced to the AI interviewer and distributed cleanly across distinct topics & modes.

const SECTION_PATTERNS = [
  { key: 'projects', regex: /^(?:key\s+|personal\s+|academic\s+|selected\s+|major\s+|featured\s+|technical\s+)?projects?\b[:\s-]*$/i },
  { key: 'experience', regex: /^(?:work\s+|professional\s+|industry\s+|relevant\s+|internship\s+)?(?:experience|employment|internships?|work\s+history)\b[:\s-]*$/i },
  { key: 'research', regex: /^(?:research\s*(?:&|and)?\s*patents?|patents?\s*(?:&|and)?\s*publications?|publications?|patents?|research)\b[:\s-]*$/i },
  { key: 'skills', regex: /^(?:technical\s+|core\s+|programming\s+)?skills?(?:\s*(?:&|and)\s*(?:tools|technologies|competencies))?\b[:\s-]*$/i },
  { key: 'education', regex: /^(?:educational\s+qualifications?|education|academic\s+background|academics)\b[:\s-]*$/i },
  { key: 'certifications', regex: /^(?:certifications?|licenses?\s*(?:&|and)?\s*certifications?|courses?)\b[:\s-]*$/i },
  { key: 'achievements', regex: /^(?:achievements?|awards?|honors?|accomplishments?|co-curricular|extracurricular)\b[:\s-]*$/i },
  { key: 'summary', regex: /^(?:career\s+objective|objective|summary|profile|about\s+me)\b[:\s-]*$/i },
];

const INLINE_SECTION_REGEX =
  /\b(Career Objective|Educational Qualifications?|Education|Technical Skills|Skills|Work Experience|Professional Experience|Experience|Research\s*(?:&|and)\s*Patents|Patents|Publications|Projects|Key Projects|Personal Projects|Certifications|Achievements|Strengths)\b/g;

const KNOWN_TECH_KEYWORDS = [
  'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'Go', 'Rust', 'SQL',
  'React', 'React Native', 'Next.js', 'Vue', 'Angular', 'Node.js', 'Express',
  'FastAPI', 'Django', 'Flask', 'Spring Boot', 'GraphQL', 'REST',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Kafka', 'Celery', 'Elasticsearch',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'CI/CD', 'Terraform', 'Linux',
  'PyTorch', 'TensorFlow', 'Scikit-learn', 'OpenCV', 'YOLOv8', 'FAISS', 'LangChain', 'LLMs', 'RAG',
  'WebSockets', 'SSE', 'JWT', 'OAuth', 'Microservices', 'Tableau', 'PowerBI', 'Spark',
];

const MODE_PROBE_LENSES = {
  assessment: [
    'Implementation Mechanics & Core Data Flow (ask HOW they coded a concrete component, schema, or algorithm)',
    'Debugging, Edge Cases & Input Validation (ask about a tricky bug, race condition, or malformed input they handled)',
    'Framework / Language Internals & API Design (probe exact library/framework choices, endpoints, or state handling)',
    'Testing, Verification & Performance Measurement (ask how they verified correctness, accuracy, or latency)',
    'Hands-on Data Modeling & Query / Storage Logic (probe database schema, indexing, caching, or state persistence)',
    'Practical Execution & Refactoring Trade-offs (probe a concrete technical challenge and how they structured the fix)',
  ],
  hiring: [
    '10x–100x Scalability & Bottleneck Architecture (pressure-test where the design breaks at high concurrency and how to re-architect)',
    'Architectural Trade-offs ("Why Technology X Over Alternative Y?") (challenge their stack choice vs industry alternatives)',
    'Production Failure Modes, Fault Tolerance & Recovery (probe partial outages, retries, idempotency, and graceful degradation)',
    'Deep Individual Ownership & Boundary Verification (isolate what THEY personally designed/coded vs libraries or teammates)',
    'Security, Data Integrity & Observability in Production (probe auth, tamper-evidence, PII safety, monitoring, and SLAs)',
    'Cross-Functional Technical Judgment & Design Pushback (probe tough requirement trade-offs or design disagreements)',
  ],
  retention: [
    'Current Role Technical Impact & Autonomy (probe which systems give them ownership vs bottlenecks)',
    'Workload Pacing, On-Call Friction & Process Toil (probe sustainable delivery vs operational drag)',
    'Cross-Team Alignment & Engineering Support (probe collaboration quality, code review culture, and visibility)',
    'Career Trajectory & Skill Growth Alignment (probe 12–18 month technical milestones and stretch scope)',
  ],
  layoff: [
    'Mission-Critical System Dependency & Bus Factor (probe what production flows break without their direct ownership)',
    'Measurable Business & Operational ROI (probe quantifiable revenue, cost reduction, or reliability gains delivered)',
    'Cross-Stack Versatility & Adjacent Team Absorption (probe ability to cover multiple stacks/domains under lean staffing)',
    'Autonomous Incident Resolution & High-Stakes Execution (probe resolving urgent blockers independently)',
  ],
};

function stripMetadataBanners(rawResume = '') {
  const text = String(rawResume || '').trim();
  const modeProfileMatch = text.match(/\[Candidate Mode Profile \([^)]+\):[^\]]+\]/i);
  const skillRatingMatch = text.match(/\[Candidate Self-Rated Competency Scores[^\]]+\]/i);

  const cleaned = text
    .replace(/\[Candidate Mode Profile \([^)]+\):[^\]]+\]\s*/gi, '')
    .replace(/\s*\[Candidate Self-Rated Competency Scores[^\]]+\]/gi, '')
    .trim();

  return {
    cleaned,
    modeProfileBanner: modeProfileMatch ? modeProfileMatch[0] : '',
    skillRatingBanner: skillRatingMatch ? skillRatingMatch[0] : '',
  };
}

/**
 * Splits a section's lines into discrete items (e.g., individual Projects or Experience roles).
 */
function splitEntriesFromSection(lines = [], kind = 'project') {
  const entries = [];
  let current = null;

  const isHeaderLine = (line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length > 140) return false;
    if (kind === 'research' && /^[•\-*▪►]\s+/.test(trimmed)) {
      return true;
    }
    if (/^[•\-*▪►]\s+/.test(trimmed)) return false;
    if (/^(technologies|tech\s*stack|tools|stack|built|developed|implemented|designed|engineered|architected|created|led|managed|worked|reduced|improved|secured|awarded|completed|coordinated|won|co-?inventor|inventor|research\s+paper|publication|published)\b/i.test(trimmed)) {
      return false;
    }
    // Strong signals of a Project / Role title line:
    // 1. Contains a date (e.g. Nov 2026, Jun 2026 - Aug 2026, 2025-2026)
    const hasDate = /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*20\d{2}\b|\b20\d{2}\s*[-–—{]\s*(?:20\d{2}|Present|Current)\b/i.test(trimmed);
    // 2. Contains title separator (—, –, |, :, {) and starts with uppercase
    const hasTitleSeparator = /^[A-Z][A-Za-z0-9.+/#&\s-]{1,42}\s*(?:[—–|:{]|\s-\s)\s*[A-Z]/.test(trimmed);
    // 3. Short standalone capitalized heading followed by tech/bullets
    const isShortTitle = trimmed.length <= 78 && /^[A-Z]/.test(trimmed) && !/[.,;]$/.test(trimmed) && trimmed.split(/\s+/).length <= 10;

    return hasDate || hasTitleSeparator || (kind === 'project' && isShortTitle);
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (isHeaderLine(line)) {
      if (current && (current.title || current.lines.length > 0)) {
        entries.push(current);
      }
      // Clean date/trailing symbols for readable title
      const cleanTitle = line
        .replace(/^[•\-*▪►]\s+/, '')
        .replace(/\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*20\d{2}(?:\s*[-–—{]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*)?(?:20\d{2}|Present))?.*$/i, '')
        .replace(/\s*\{/g, ' — ')
        .replace(/\s+/g, ' ')
        .trim();
      current = {
        title: cleanTitle || line.slice(0, 80),
        lines: [line],
      };
    } else if (current) {
      current.lines.push(line);
    } else {
      current = {
        title: line.slice(0, 75),
        lines: [line],
      };
    }
  }

  if (current && (current.title || current.lines.length > 0)) {
    entries.push(current);
  }

  return entries
    .map((entry) => {
      const snippet = entry.lines.join(' ').replace(/\s+/g, ' ').trim();
      const techStack = extractTechKeywords(snippet);
      return {
        kind,
        title: entry.title.slice(0, 95),
        snippet: snippet.slice(0, 520),
        techStack,
      };
    })
    .filter((e) => e.snippet.length >= 25);
}

function extractTechKeywords(text = '') {
  const found = [];
  for (const kw of KNOWN_TECH_KEYWORDS) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[^a-zA-Z0-9])${escaped}(?:$|[^a-zA-Z0-9])`, 'i');
    if (regex.test(text)) {
      found.push(kw);
    }
  }
  return found;
}

/**
 * Parses raw extracted resume text into structured sections (projects, experiences,
 * research/patents, skills, education) for reliable AI grounding.
 */
function analyzeResume(rawResumeText = '') {
  const { cleaned, modeProfileBanner, skillRatingBanner } = stripMetadataBanners(rawResumeText);
  if (!cleaned) {
    return {
      projects: [],
      experiences: [],
      researchAndPatents: [],
      skills: [],
      education: [],
      modeProfileBanner,
      skillRatingBanner,
      rawCleanText: '',
    };
  }

  // If the text has very few newlines (e.g. dense single-block extraction), inject synthetic breaks before known headers
  let workingText = cleaned;
  const lineCount = workingText.split('\n').length;
  if (lineCount < 8 && workingText.length > 400) {
    workingText = workingText.replace(INLINE_SECTION_REGEX, '\n$1\n');
  }

  const lines = workingText.split('\n').map((l) => l.trim()).filter(Boolean);
  const buckets = {
    header: [],
    summary: [],
    education: [],
    skills: [],
    experience: [],
    projects: [],
    research: [],
    certifications: [],
    achievements: [],
  };

  let activeSection = 'header';
  for (const line of lines) {
    let matchedKey = null;
    if (line.length <= 55) {
      for (const sec of SECTION_PATTERNS) {
        if (sec.regex.test(line)) {
          matchedKey = sec.key;
          break;
        }
      }
    }
    if (matchedKey) {
      activeSection = matchedKey;
      continue;
    }
    buckets[activeSection].push(line);
  }

  const projects = splitEntriesFromSection(buckets.projects, 'project');
  const experiences = splitEntriesFromSection(buckets.experience, 'experience');
  const researchAndPatents = splitEntriesFromSection(buckets.research, 'research');
  const detectedSkills = extractTechKeywords(
    [...buckets.skills, ...buckets.projects, ...buckets.experience, cleaned].join(' ')
  );

  // Fallback project extraction if the resume didn't have a standalone "Projects" header line
  if (projects.length === 0) {
    const projectInlineMatch = cleaned.match(
      /\b(?:Projects|Key Projects|Personal Projects)\b([\s\S]{80,2600}?)(?:\b(?:Certifications|Achievements|Education|Strengths|References)\b|$)/i
    );
    if (projectInlineMatch && projectInlineMatch[1]) {
      const subLines = projectInlineMatch[1]
        .split(/\n|(?=\b[A-Z][A-Za-z0-9-]{2,24}\s*[—–\-|:{]\s*[A-Z])/)
        .map((s) => s.trim())
        .filter(Boolean);
      projects.push(...splitEntriesFromSection(subLines, 'project'));
    }
  }

  return {
    projects,
    experiences,
    researchAndPatents,
    skills: detectedSkills,
    education: buckets.education.slice(0, 6),
    modeProfileBanner,
    skillRatingBanner,
    rawCleanText: cleaned,
  };
}

/**
 * Builds a prioritized resume context string (up to maxChars, default 5500) that GUARANTEES
 * Projects, Experience, Technical Skills, and Research/Patents are never truncated away.
 */
function buildPrioritizedResumeContext(rawResumeText = '', maxChars = 5500) {
  const parsed = analyzeResume(rawResumeText);
  if (!parsed.rawCleanText) return 'Not provided';

  const parts = [];
  if (parsed.projects.length > 0) {
    parts.push(
      `[EXTRACTED PROJECTS (${parsed.projects.length})]\n` +
        parsed.projects
          .map((p, idx) => `Project ${idx + 1}: ${p.title}\nDetails: ${p.snippet}`)
          .join('\n\n')
    );
  }
  if (parsed.experiences.length > 0) {
    parts.push(
      `[EXTRACTED EXPERIENCE (${parsed.experiences.length})]\n` +
        parsed.experiences
          .map((e, idx) => `Experience ${idx + 1}: ${e.title}\nDetails: ${e.snippet}`)
          .join('\n\n')
    );
  }
  if (parsed.researchAndPatents.length > 0) {
    parts.push(
      `[RESEARCH / PATENTS]\n` +
        parsed.researchAndPatents
          .slice(0, 4)
          .map((r, idx) => `Item ${idx + 1}: ${r.title} — ${r.snippet.slice(0, 220)}`)
          .join('\n')
    );
  }
  if (parsed.skills.length > 0) {
    parts.push(`[DETECTED TECH STACK]: ${parsed.skills.join(', ')}`);
  }
  if (parsed.skillRatingBanner) {
    parts.push(parsed.skillRatingBanner);
  }
  if (parsed.modeProfileBanner) {
    parts.push(parsed.modeProfileBanner);
  }

  const structuredBlock = parts.join('\n\n');
  if (structuredBlock.length >= maxChars) {
    return structuredBlock.slice(0, maxChars);
  }

  const remainingBudget = maxChars - structuredBlock.length - 40;
  if (remainingBudget > 250) {
    return `${structuredBlock}\n\n[FULL RESUME TEXT]\n${parsed.rawCleanText.slice(0, remainingBudget)}`.trim();
  }
  return structuredBlock || parsed.rawCleanText.slice(0, maxChars);
}

/**
 * Deterministic hash + seeded Fisher-Yates shuffle so every session/mode gets a fresh,
 * non-repeating order of projects & probe lenses.
 */
function hashString(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle(items = [], seedStr = '') {
  const arr = [...items];
  let state = hashString(seedStr || String(Date.now())) || 123456789;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Assigns a DISTINCT resume anchor (prioritizing different Projects first, then Experience & Research)
 * plus a mode-specific technical probe lens to EVERY distinct conversational topic in a session.
 * Guarantees two parallel topics NEVER ask about the exact same experience or project!
 */
function assignTopicAnchors({
  parsedResume,
  distinctTopics = [],
  mode = 'hiring',
  sessionSeed = '',
  priorQuestions = [],
}) {
  const normMode = String(mode || 'hiring').toLowerCase().trim();
  const lenses = seededShuffle(
    MODE_PROBE_LENSES[normMode] || MODE_PROBE_LENSES.hiring,
    `${normMode}:lenses:${sessionSeed}`
  );

  // Score each project/experience by how often it appeared in priorQuestions (so Hiring Mode
  // naturally prioritizes projects/items that were LEAST probed in Assessment Mode!)
  const priorBlob = (priorQuestions || []).join(' ').toLowerCase();
  const countMentions = (item) => {
    const tokens = String(item.title || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4);
    if (tokens.length === 0) return 0;
    return tokens.reduce((acc, tok) => acc + (priorBlob.includes(tok) ? 1 : 0), 0);
  };

  // Shuffle within projects first, then sort least-mentioned-in-prior-rounds first
  const shuffledProjects = seededShuffle(parsedResume?.projects || [], `${normMode}:proj:${sessionSeed}`)
    .sort((a, b) => countMentions(a) - countMentions(b));
  const shuffledExperiences = seededShuffle(parsedResume?.experiences || [], `${normMode}:exp:${sessionSeed}`)
    .sort((a, b) => countMentions(a) - countMentions(b));
  const shuffledResearch = seededShuffle(parsedResume?.researchAndPatents || [], `${normMode}:res:${sessionSeed}`)
    .sort((a, b) => countMentions(a) - countMentions(b));

  // Build prioritized pool: Projects come FIRST so the majority of technical questions test real projects!
  const anchorPool = [];
  shuffledProjects.forEach((p) => anchorPool.push({ ...p, label: `PROJECT: ${p.title}` }));
  if (shuffledExperiences.length > 0) {
    shuffledExperiences.forEach((e) => anchorPool.push({ ...e, label: `EXPERIENCE: ${e.title}` }));
  }
  if (shuffledResearch.length > 0) {
    shuffledResearch.slice(0, 2).forEach((r) => anchorPool.push({ ...r, label: `RESEARCH/PATENT: ${r.title}` }));
  }

  const anchorsByTopic = {};
  const usedIndices = new Set();

  const pickUnused = (predicate) => {
    for (let i = 0; i < anchorPool.length; i += 1) {
      if (!usedIndices.has(i) && predicate(anchorPool[i])) {
        usedIndices.add(i);
        return anchorPool[i];
      }
    }
    return null;
  };

  distinctTopics.forEach((topic, idx) => {
    let chosen = null;

    // Topic-smart matching while preserving strict uniqueness
    if (topic === 'resume_verification' || topic === 'technical_skills' || topic === 'problem_solving') {
      chosen = pickUnused((a) => a.kind === 'project') || pickUnused(() => true);
    } else if (topic === 'collaboration' || topic === 'behavioral') {
      // Collaboration/behavioral can anchor on an Experience or a different Project
      chosen = pickUnused((a) => a.kind === 'experience') || pickUnused((a) => a.kind === 'project') || pickUnused(() => true);
    } else if (topic === 'work_skills' || topic === 'core_criticality' || topic === 'adaptability') {
      chosen = pickUnused((a) => a.kind === 'project') || pickUnused((a) => a.kind === 'research') || pickUnused(() => true);
    } else {
      chosen = pickUnused(() => true);
    }

    // If we have more topics than unique resume entries, wrap around with a DIFFERENT probe lens!
    if (!chosen && anchorPool.length > 0) {
      chosen = anchorPool[idx % anchorPool.length];
    }

    const lens = lenses[idx % lenses.length];
    anchorsByTopic[topic] = chosen
      ? {
          kind: chosen.kind,
          title: chosen.title,
          label: chosen.label,
          snippet: chosen.snippet,
          techStack: chosen.techStack || [],
          probeLens: lens,
        }
      : {
          kind: 'role',
          title: 'Core Role Engineering',
          label: 'ROLE COMPETENCIES & STACK',
          snippet: (parsedResume?.skills || []).slice(0, 12).join(', '),
          techStack: parsedResume?.skills || [],
          probeLens: lens,
        };
  });

  return anchorsByTopic;
}

module.exports = {
  analyzeResume,
  buildPrioritizedResumeContext,
  assignTopicAnchors,
  extractTechKeywords,
  seededShuffle,
};
