// High Quality MCQ Coding Question Generator & Fallback Bank for NEX AI
const vm = require('vm');
const { spawnSync } = require('child_process');
const util = require('util');

const FALLBACK_MCQS = {
  javascript: [
    {
      question: "What is the exact order of values logged by the JavaScript event loop when this code runs?",
      language: "javascript",
      codeSnippet: `console.log('start');

setTimeout(() => {
  console.log('timeout');
}, 0);

Promise.resolve()
  .then(() => {
    console.log('promise-1');
  })
  .then(() => {
    console.log('promise-2');
  });

console.log('end');`,
      options: [
        { id: "A", text: "start, end, promise-1, promise-2, timeout" },
        { id: "B", text: "start, timeout, promise-1, promise-2, end" },
        { id: "C", text: "start, end, timeout, promise-1, promise-2" },
        { id: "D", text: "start, promise-1, end, promise-2, timeout" }
      ],
      correctOption: "A",
      explanation: "Synchronous logs ('start', 'end') execute on the call stack first. Microtasks (Promise.then callbacks) drain completely before macrotasks (setTimeout)."
    },
    {
      question: "What does the following functional array pipeline log to the console?",
      language: "javascript",
      codeSnippet: `const items = [2, 5, 8, 11];
const result = items
  .filter((n, idx) => n % 2 === 0 || idx === 1)
  .reduce((acc, cur) => ({
    sum: acc.sum + cur,
    count: acc.count + 1
  }), { sum: 0, count: 0 });

console.log(\`\${result.count}:\${result.sum}\`);`,
      options: [
        { id: "A", text: "2:10" },
        { id: "B", text: "3:15" },
        { id: "C", text: "4:26" },
        { id: "D", text: "3:21" }
      ],
      correctOption: "B",
      explanation: "filter keeps 2 (even), 5 (idx === 1), and 8 (even). reduce sums 2 + 5 + 8 = 15 with count = 3, logging '3:15'."
    },
    {
      question: "What is logged when calling the closure functions created inside this loop?",
      language: "javascript",
      codeSnippet: `function buildCounters() {
  const fns = [];
  for (var i = 0; i < 3; i++) {
    fns.push((step) => i + step);
  }
  return fns;
}

const [fn0, fn1] = buildCounters();
console.log(fn0(1), fn1(2));`,
      options: [
        { id: "A", text: "1 3" },
        { id: "B", text: "3 4" },
        { id: "C", text: "4 5" },
        { id: "D", text: "0 2" }
      ],
      correctOption: "C",
      explanation: "Because 'var i' is function-scoped, all closures reference the same 'i' which ends at 3 after the loop. Thus fn0(1) is 3 + 1 = 4, and fn1(2) is 3 + 2 = 5."
    },
    {
      question: "What is the console output of the following nullish coalescing and optional chaining expression?",
      language: "javascript",
      codeSnippet: `const config = {
  retries: 0,
  timeout: null,
  nested: { enabled: false }
};

const r = config.retries ?? 3;
const t = config.timeout || 500;
const flag = config.nested?.missing ?? config.nested.enabled;

console.log(r, t, flag);`,
      options: [
        { id: "A", text: "3 500 true" },
        { id: "B", text: "0 500 false" },
        { id: "C", text: "0 null false" },
        { id: "D", text: "3 null true" }
      ],
      correctOption: "B",
      explanation: "Nullish coalescing (??) only falls back on null or undefined, so 0 is preserved for r. Logical OR (||) falls back on falsy null to 500. config.nested?.missing is undefined, falling back to false."
    },
    {
      question: "What does this ES6 Map, Set, and destructuring rest snippet print?",
      language: "javascript",
      codeSnippet: `const tags = ['api', 'db', 'api', 'cache', 'db'];
const unique = [...new Set(tags)];
const [primary, ...others] = unique;
const counts = new Map();
others.forEach((k, i) => counts.set(k, (i + 1) * 2));

console.log(primary, counts.size, counts.get('cache'));`,
      options: [
        { id: "A", text: "api 2 4" },
        { id: "B", text: "api 3 4" },
        { id: "C", text: "api 2 2" },
        { id: "D", text: "db 2 4" }
      ],
      correctOption: "A",
      explanation: "Set deduplicates to ['api', 'db', 'cache']. primary is 'api', others is ['db', 'cache'] (size 2). For 'cache' at index 1, value is (1 + 1) * 2 = 4."
    },
    {
      question: "What is logged by the following object spread, mutation, and freeze behavior in JavaScript?",
      language: "javascript",
      codeSnippet: `const base = { limit: 10, meta: { env: 'dev' } };
const copy = { ...base, limit: 25 };
copy.meta.env = 'prod';

console.log(base.limit, copy.limit, base.meta.env);`,
      options: [
        { id: "A", text: "10 25 dev" },
        { id: "B", text: "25 25 prod" },
        { id: "C", text: "10 25 prod" },
        { id: "D", text: "10 10 prod" }
      ],
      correctOption: "C",
      explanation: "Object spread creates a shallow copy: primitive 'limit' is independent (10 vs 25), while nested 'meta' shares the same object reference so mutating copy.meta.env updates base.meta.env to 'prod'."
    }
  ],

  python: [
    {
      question: "What is the output of the following Python list slicing and generator expression?",
      language: "python",
      codeSnippet: `nums = [10, 20, 30, 40, 50]
sliced = nums[3:0:-1]
gen = (x // 10 for x in sliced if x > 20)

print(list(gen), len(sliced))`,
      options: [
        { id: "A", text: "[4, 3] 3" },
        { id: "B", text: "[4, 3, 2] 3" },
        { id: "C", text: "[4, 3] 4" },
        { id: "D", text: "[5, 4, 3] 3" }
      ],
      correctOption: "A",
      explanation: "nums[3:0:-1] takes indices 3, 2, 1 -> [40, 30, 20] (length 3). Filtering x > 20 keeps 40 and 30, yielding [4, 3]."
    },
    {
      question: "What does the following dictionary unpacking and comprehension output in Python?",
      language: "python",
      codeSnippet: `base = {'a': 1, 'b': 2, 'c': 3}
override = {k: v * 10 for k, v in base.items() if v % 2 == 1}
merged = {**base, **override, 'b': 99}

print(merged['a'], merged['b'], merged['c'])`,
      options: [
        { id: "A", text: "1 99 3" },
        { id: "B", text: "10 99 30" },
        { id: "C", text: "10 2 30" },
        { id: "D", text: "1 20 30" }
      ],
      correctOption: "B",
      explanation: "override scales odd values ('a': 10, 'c': 30). Unpacking overwrites 'a' and 'c' from override and sets 'b' to 99, printing 10 99 30."
    },
    {
      question: "What is the output of the two successive function calls in Python?",
      language: "python",
      codeSnippet: `def append_tag(tag, bucket=[]):
    bucket.append(tag)
    return len(bucket)

first = append_tag('alpha')
second = append_tag('beta', ['custom'])
third = append_tag('gamma')

print(first, second, third)`,
      options: [
        { id: "A", text: "1 2 2" },
        { id: "B", text: "1 1 2" },
        { id: "C", text: "1 2 3" },
        { id: "D", text: "1 1 1" }
      ],
      correctOption: "A",
      explanation: "first mutates the default list to ['alpha'] (len 1). second uses a new list ['custom', 'beta'] (len 2). third mutates the original default list to ['alpha', 'gamma'] (len 2)."
    },
    {
      question: "What does the following Python try/except/else/finally control flow print?",
      language: "python",
      codeSnippet: `def run_step(divisor):
    log = []
    try:
        val = 12 // divisor
    except ZeroDivisionError:
        log.append('err')
    else:
        log.append(f'ok:{val}')
    finally:
        log.append('done')
    return '-'.join(log)

print(run_step(3), run_step(0))`,
      options: [
        { id: "A", text: "ok:4-done err-done" },
        { id: "B", text: "ok:4 err-done" },
        { id: "C", text: "ok:4-done err-ok:0-done" },
        { id: "D", text: "done err-done" }
      ],
      correctOption: "A",
      explanation: "For divisor=3, try succeeds so else runs ('ok:4') followed by finally ('done'). For divisor=0, ZeroDivisionError triggers except ('err') and skips else, then finally runs ('done')."
    },
    {
      question: "What is printed by the following late-binding lambda vs default-argument closure snippet in Python?",
      language: "python",
      codeSnippet: `late = [lambda x: x + i for i in range(3)]
bound = [lambda x, i=i: x + i for i in range(3)]

print(late[0](10), bound[0](10), bound[2](10))`,
      options: [
        { id: "A", text: "10 10 12" },
        { id: "B", text: "12 10 12" },
        { id: "C", text: "12 12 12" },
        { id: "D", text: "13 10 12" }
      ],
      correctOption: "B",
      explanation: "In late, i is looked up at call time when the loop has finished at i=2, so late[0](10) = 12. In bound, default arg i=i captures each iteration's value (0 and 2)."
    }
  ],

  sql: [
    {
      question: "What is the exact output of the following SQL aggregation query with NULL values?",
      language: "sql",
      codeSnippet: `CREATE TABLE orders (id INT, amount INT);
INSERT INTO orders VALUES (1, 100), (2, 300), (3, NULL);

SELECT COUNT(*), COUNT(amount), AVG(COALESCE(amount, 200)) FROM orders;`,
      options: [
        { id: "A", text: "3, 2, 200" },
        { id: "B", text: "3, 3, 200" },
        { id: "C", text: "3, 2, 133.33" },
        { id: "D", text: "2, 2, 200" }
      ],
      correctOption: "A",
      explanation: "COUNT(*) counts all 3 rows. COUNT(amount) ignores NULLs (2). COALESCE replaces NULL with 200, so AVG is (100 + 300 + 200) / 3 = 200."
    },
    {
      question: "What does this LEFT JOIN with a condition in the ON clause return?",
      language: "sql",
      codeSnippet: `-- depts has 3 rows: (1, 'Eng'), (2, 'Sales'), (3, 'HR')
-- staff has 2 rows: (dept_id: 1, active: 1), (dept_id: 2, active: 0)

SELECT d.id, COALESCE(s.active, -1) AS flag
FROM depts d
LEFT JOIN staff s ON d.id = s.dept_id AND s.active = 1
ORDER BY d.id;`,
      options: [
        { id: "A", text: "3 rows: (1, 1), (2, -1), (3, -1)" },
        { id: "B", text: "1 row: (1, 1)" },
        { id: "C", text: "2 rows: (1, 1), (2, 0)" },
        { id: "D", text: "3 rows: (1, 1), (2, 0), (3, -1)" }
      ],
      correctOption: "A",
      explanation: "Because s.active = 1 is in the LEFT JOIN's ON clause (not WHERE), all 3 rows from depts are preserved, and unmatched rows (depts 2 and 3) get NULL -> -1."
    },
    {
      question: "What ranks are assigned by RANK() vs DENSE_RANK() on these tied scores?",
      language: "sql",
      codeSnippet: `-- scores: (A, 90), (B, 90), (C, 80)
SELECT name,
       RANK() OVER (ORDER BY pts DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY pts DESC) AS drnk
FROM scores
ORDER BY pts DESC, name ASC;`,
      options: [
        { id: "A", text: "(A,1,1), (B,1,1), (C,3,2)" },
        { id: "B", text: "(A,1,1), (B,2,2), (C,3,3)" },
        { id: "C", text: "(A,1,1), (B,1,1), (C,2,2)" },
        { id: "D", text: "(A,1,1), (B,1,2), (C,3,2)" }
      ],
      correctOption: "A",
      explanation: "RANK() leaves a gap after ties (1, 1, 3), while DENSE_RANK() assigns consecutive integers without gaps (1, 1, 2)."
    }
  ]
};

/**
 * 8 Distinct, non-overlapping technical archetypes per language split into Core (Assessment Round 1)
 * and Advanced/Production (Hiring Round 2, Layoff, Retention) so Assessment & Hiring NEVER repeat!
 */
const LANGUAGE_ARCHETYPES = {
  javascript: [
    {
      tier: "core",
      name: "Functional Array Pipeline & Reduce Accumulators",
      instruction: "Test chained array transformations (`filter`, `map`, `reduce`, `flatMap`) computing a concise numeric or string summary.",
      forbidden: "Do NOT use `setTimeout`, `Promise`, or `const arr = [obj, obj]`."
    },
    {
      tier: "core",
      name: "Destructuring Defaults, Nullish Coalescing (`??`) & Optional Chaining (`?.`)",
      instruction: "Test how falsy values (`0`, `''`, `false`) behave differently under `??` vs `||` combined with nested optional chaining and destructuring defaults.",
      forbidden: "Do NOT use timers, Promises, or simple loops."
    },
    {
      tier: "core",
      name: "Closures, Lexical Scope & Block Scoping (`var` vs `let`)",
      instruction: "Test lexical scoping, closure counter factories, or `var` vs `let` capture across iterations.",
      forbidden: "Do NOT repeat array reduce pipelines or timers."
    },
    {
      tier: "core",
      name: "ES6 Map/Set Deduplication, Spread & Rest Parameters",
      instruction: "Test `Set` uniqueness, `Map` insertion order, and array/object rest-spread destructuring.",
      forbidden: "Do NOT repeat closures or Promises."
    },
    {
      tier: "advanced",
      name: "Asynchronous Execution, Microtasks vs Macrotasks & Async/Await Ordering",
      instruction: "Test Promise microtask queue (`Promise.resolve().then`, `async/await`) interleaved with synchronous logs and `setTimeout(..., 0)`.",
      forbidden: "Do NOT use simple array pipelines or shallow object copy."
    },
    {
      tier: "advanced",
      name: "Shallow Copy vs Reference Mutation & Immutability Traps",
      instruction: "Test nested object reference sharing after spread `{ ...obj }` or `Object.assign`, paired with top-level primitive reassignment.",
      forbidden: "Do NOT use `setTimeout` or `Promise`."
    },
    {
      tier: "advanced",
      name: "Higher-Order Function Composition, Currying & Memoized State",
      instruction: "Test function composition or stateful curried wrappers that cache or accumulate values across multiple invocations.",
      forbidden: "Do NOT repeat basic `for (var i...)` loop closures."
    },
    {
      tier: "advanced",
      name: "This-Binding, Arrow Functions vs Regular Methods & Prototype Lookup",
      instruction: "Test lexical `this` in arrow functions vs dynamic `this` in extracted object methods or `call`/`bind`.",
      forbidden: "Do NOT repeat timers or basic destructuring."
    }
  ],
  python: [
    {
      tier: "core",
      name: "List Slicing, Negative Steps & Generator Filtering",
      instruction: "Test list slicing with negative step (`[start:stop:-1]`) combined with a generator or list comprehension filter.",
      forbidden: "Do NOT use mutable default arguments."
    },
    {
      tier: "core",
      name: "Dictionary Comprehensions, Unpacking (`**`) & Key Precedence",
      instruction: "Test dictionary comprehension filtering merged via `{**d1, **d2}` or `|` with overlapping keys.",
      forbidden: "Do NOT use list slicing or mutable default arguments."
    },
    {
      tier: "core",
      name: "Tuple Unpacking (`*rest`), Zip & Enumerate Indexing",
      instruction: "Test extended iterable unpacking (`a, *mid, b = ...`) combined with `zip` or `enumerate`.",
      forbidden: "Do NOT repeat dictionary unpacking or slicing."
    },
    {
      tier: "core",
      name: "Set Algebra (Intersection, Symmetric Difference) & Sorting Keys",
      instruction: "Test Python set operators (`&`, `^`, `-`) or `sorted(..., key=..., reverse=True)` with deterministic tie-breaking.",
      forbidden: "Do NOT repeat slicing or comprehensions."
    },
    {
      tier: "advanced",
      name: "Mutable Default Argument Persistence Across Calls",
      instruction: "Test how default mutable containers (`def fn(x, cache=[])`) persist across invocations vs explicit argument overrides.",
      forbidden: "Do NOT use simple slicing."
    },
    {
      tier: "advanced",
      name: "Closures, Late-Binding Lambdas vs Default Arg Capture",
      instruction: "Test late-binding loop variables inside lambdas vs default-argument capture (`lambda x, i=i: ...`).",
      forbidden: "Do NOT use mutable default list arguments."
    },
    {
      tier: "advanced",
      name: "Exception Flow (`try/except/else/finally`) & Return Precedence",
      instruction: "Test exact execution order of `try`, `except`, `else`, and `finally` blocks across succeeding and failing calls.",
      forbidden: "Do NOT repeat lambdas or slicing."
    },
    {
      tier: "advanced",
      name: "Generator Exhaustion, `yield` State & Decorator Wrapper Order",
      instruction: "Test single-pass generator consumption (`next()` / second iteration empty) or stacked decorator invocation order.",
      forbidden: "Do NOT repeat try/except or dict unpacking."
    }
  ],
  sql: [
    {
      tier: "core",
      name: "Aggregation Functions & NULL Semantics (`COUNT(*)`, `COUNT(col)`, `COALESCE`)",
      instruction: "Test how `COUNT(*)`, `COUNT(col)`, `AVG(col)`, and `COALESCE` behave when NULL values exist.",
      forbidden: "Do NOT use JOINs or Window Functions."
    },
    {
      tier: "core",
      name: "GROUP BY, HAVING vs WHERE Filtering Order",
      instruction: "Test filtering rows before aggregation (`WHERE`) vs filtering aggregated groups (`HAVING`).",
      forbidden: "Do NOT use JOINs or Window Functions."
    },
    {
      tier: "advanced",
      name: "LEFT JOIN Filter Placement (`ON` vs `WHERE`) with Unmatched Rows",
      instruction: "Test how placing a predicate in `LEFT JOIN ... ON` preserves NULL-padded outer rows whereas `WHERE` converts it to an inner join.",
      forbidden: "Do NOT repeat single-table COUNT/GROUP BY."
    },
    {
      tier: "advanced",
      name: "Window Functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `PARTITION BY`)",
      instruction: "Test ranking functions when ties exist within a `PARTITION BY` group.",
      forbidden: "Do NOT repeat simple JOINs or basic COUNT queries."
    },
    {
      tier: "advanced",
      name: "Conditional Aggregation (`CASE WHEN`) & Running Totals (`SUM() OVER`)",
      instruction: "Test computing pivoted counts/sums with `SUM(CASE WHEN ...)` or cumulative running totals with `SUM() OVER (ORDER BY ...)`.",
      forbidden: "Do NOT repeat RANK() or basic NULL COUNT."
    }
  ]
};

const MCQ_SCENARIO_THEMES = [
  'API rate-limiter & request telemetry',
  'order pricing & inventory batching',
  'event-stream log deduplication',
  'sensor/metrics rolling window aggregation',
  'job scheduler & retry queue state',
  'cache TTL & session token validation',
  'feature-flag rollout & user bucketing',
  'graph/task dependency ordering',
];

function hashSeed(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Detects ALL candidate-relevant programming languages from role, rated skills, AND resume text
 * so multi-stack candidates (e.g. Python + Node.js + SQL) get varied MCQs across their stack!
 */
function detectRoleLanguages(role = '', skills = [], resumeText = '') {
  const primary = `${role} ${Array.isArray(skills) ? skills.join(' ') : ''}`.toLowerCase();
  const full = `${primary} ${String(resumeText || '').slice(0, 3000).toLowerCase()}`;
  const langs = [];

  const hasPython = /\b(python|fastapi|django|flask|pytorch|tensorflow|pandas|numpy|data scientist|machine learning|ai\/ml|ml engineer)\b/.test(full);
  const hasJs = /\b(javascript|typescript|node\.?js|react|express|next\.?js|frontend|full[\s-]?stack|web developer)\b/.test(full);
  const hasSql = /\b(sql|postgresql|postgres|mysql|database|dba|data analyst|analytics|bigquery)\b/.test(full);

  // Order by strongest match to role/skills first
  if (/\b(data|machine learning|ai|ml|python|fastapi)\b/.test(primary)) {
    if (hasPython) langs.push('python');
    if (hasSql) langs.push('sql');
    if (hasJs) langs.push('javascript');
  } else if (/\b(sql|database|dba|analyst|analytics)\b/.test(primary)) {
    if (hasSql) langs.push('sql');
    if (hasPython) langs.push('python');
    if (hasJs) langs.push('javascript');
  } else {
    if (hasJs) langs.push('javascript');
    if (hasPython) langs.push('python');
    if (hasSql) langs.push('sql');
  }

  return langs.length > 0 ? [...new Set(langs)] : ['javascript'];
}

/**
 * Determine primary language for a given mcqIndex, mode, and candidate stack
 */
function detectRoleLanguage(role = '', skills = [], resumeText = '', mcqIndex = 1, mode = 'hiring') {
  const langs = detectRoleLanguages(role, skills, resumeText);
  if (langs.length === 1) return langs[0];
  // Rotate languages across mcqIndex AND shift offset between Assessment & Hiring so Round 2 feels fresh!
  const modeOffset = String(mode || '').toLowerCase() === 'hiring' ? 1 : 0;
  return langs[(mcqIndex - 1 + modeOffset) % langs.length];
}

/**
 * Build Gemini prompt to generate a tailored, mode-distinct, guaranteed-unique MCQ coding question
 */
function buildCodingMcqPrompt({
  role,
  skills,
  resumeText = '',
  mcqIndex = 1,
  mode = 'hiring',
  previousMcqs = [],
  sessionSeed = '',
}) {
  const normMode = String(mode || 'hiring').toLowerCase().trim();
  const lang = detectRoleLanguage(role, skills, resumeText, mcqIndex, normMode);
  const allArchetypes = LANGUAGE_ARCHETYPES[lang] || LANGUAGE_ARCHETYPES.javascript;

  // Split archetypes by mode tier: Assessment draws from Core first; Hiring/Layoff draw from Advanced first!
  const preferredTier = normMode === 'assessment' ? 'core' : 'advanced';
  const tierFirst = [
    ...allArchetypes.filter((a) => a.tier === preferredTier),
    ...allArchetypes.filter((a) => a.tier !== preferredTier),
  ];

  // Use sessionSeed to rotate within the tier so consecutive attempts never get the same boilerplate snippet
  const seedHash = hashSeed(`${sessionSeed || Date.now()}:${normMode}:${lang}:${mcqIndex}`);
  const tierCount = Math.max(1, allArchetypes.filter((a) => a.tier === preferredTier).length);
  const rotatedIndex = ((mcqIndex - 1) + (seedHash % tierCount)) % tierFirst.length;
  const archetype = tierFirst[rotatedIndex];
  const scenarioTheme = MCQ_SCENARIO_THEMES[(seedHash + mcqIndex) % MCQ_SCENARIO_THEMES.length];

  const skillArray = Array.isArray(skills) && skills.length > 0 ? skills : ['Core Programming', 'Problem Solving'];
  const focusedSkill = skillArray[(mcqIndex - 1 + (seedHash % skillArray.length)) % skillArray.length];
  const secondarySkill = skillArray[(mcqIndex + (seedHash % skillArray.length)) % skillArray.length];

  const targetCorrectLetters = ['B', 'C', 'A', 'D'];
  const preferredCorrectOption = targetCorrectLetters[(mcqIndex - 1 + (seedHash % 4)) % targetCorrectLetters.length];

  const modeDifficultyDirective =
    normMode === 'assessment'
      ? 'ROUND 1 — TECHNICAL SCREENING ASSESSMENT: Focus on clean core language semantics, data transformations, edge-case logic, and foundational correctness.'
      : normMode === 'hiring'
      ? 'ROUND 2 — SENIOR HIRING INTERVIEW: Focus on subtle production engineering traps (async ordering, mutation/reference bugs, closure binding, SQL join/window edge cases). Must be clearly distinct from Round 1 screening.'
      : 'PRODUCTION ENGINEERING EVALUATION: Focus on realistic reliability, performance, or subtle state-handling edge cases.';

  const previousBlock =
    Array.isArray(previousMcqs) && previousMcqs.length > 0
      ? `\nPREVIOUSLY GENERATED MCQS (FROM THIS SESSION OR EARLIER ROUNDS — STRICTLY DO NOT REPEAT, CLONE, OR RESEMBLE ANY OF THESE):\n${previousMcqs
          .slice(-8)
          .map((m, i) => `Prior MCQ #${i + 1} (${m.language || 'code'}): ${m.question}\nCode:\n${String(m.codeSnippet || '').slice(0, 320)}`)
          .join('\n---\n')}\n`
      : '';

  return `
You are a senior technical interviewer creating a FRESH, ORIGINAL Coding Multiple Choice Question (MCQ #${mcqIndex}).
Session Uniqueness Seed: ${sessionSeed || Date.now()}
Role: ${role || 'Software Engineer'}
Primary Target Skill: ${focusedSkill} (Secondary context: ${secondarySkill})
Target Programming Language: ${lang.toUpperCase()}
Mode: ${normMode.toUpperCase()} — ${modeDifficultyDirective}
Fresh Domain Context (use realistic variable names from this domain): ${scenarioTheme}

MANDATORY TECHNICAL ARCHETYPE FOR MCQ #${mcqIndex}:
- Category: "${archetype.name}"
- Requirement: ${archetype.instruction}
- Restriction: ${archetype.forbidden}
${previousBlock}
CRITICAL COMPETENCY & UNIQUENESS CONSTRAINTS:
1. Write a 100% ORIGINAL code snippet using variable names/logic inspired by "${scenarioTheme}" in ${lang.toUpperCase()} testing "${archetype.name}".
2. NEVER recycle textbook clichés like "console.log('start'); setTimeout(...); Promise.resolve()..." or "[10, 20, 30, 40, 50]" — invent fresh values, identifiers, and structure!
3. Do NOT refer to or follow up on any candidate conversation history.
4. Make the code snippet self-contained (6 to 14 lines), using ONLY built-in standard library constructs (no external imports), with a deterministic stdout print/console.log/SELECT output.
5. Trace the code execution step-by-step carefully to compute the EXACT stdout output.
6. Provide 4 STRICTLY UNIQUE options (A, B, C, D) — no two options may have the same text! Place the exact true output in Option "${preferredCorrectOption}" and 3 distinct, plausible distractor outputs in the other options.

CRITICAL FORMAT INSTRUCTION:
Return ONLY a valid, parseable JSON object without backticks, without code blocks, without markdown:
{
  "type": "mcq",
  "language": "${lang}",
  "question": "What is the exact output of the following ${lang.toUpperCase()} code snippet?",
  "codeSnippet": "<valid code snippet with newlines>",
  "options": [
    { "id": "A", "text": "<unique option A text>" },
    { "id": "B", "text": "<unique option B text>" },
    { "id": "C", "text": "<unique option C text>" },
    { "id": "D", "text": "<unique option D text>" }
  ],
  "correctOption": "${preferredCorrectOption}",
  "explanation": "<brief explanation of why Option ${preferredCorrectOption} is produced>"
}`;
}

/**
 * Normalizes code output strings so minor formatting differences (quote style, spacing, CRLF)
 * never cause a false mismatch.
 */
function normalizeOutput(str) {
  return String(str ?? '')
    .trim()
    .replace(/\r\n/g, '\n')
    .replace(/\s+/g, ' ');
}

function canonicalizeOutput(str) {
  return normalizeOutput(str)
    .replace(/"/g, "'")
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s*:\s*/g, ': ')
    .replace(/\[\s+/g, '[')
    .replace(/\s+\]/g, ']')
    .replace(/\{\s+/g, '{')
    .replace(/\s+\}/g, '}')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .toLowerCase();
}

function outputsMatch(a, b) {
  if (a === undefined || a === null || b === undefined || b === null) return false;
  const normA = normalizeOutput(a);
  const normB = normalizeOutput(b);
  if (!normA || !normB) return false;
  if (normA === normB) return true;
  return canonicalizeOutput(normA) === canonicalizeOutput(normB);
}

/**
 * Safely executes a self-contained JavaScript or Python MCQ snippet to determine
 * the 100% ground-truth stdout output. Returns null if the snippet cannot be executed.
 */
function executeCodeSnippet(codeSnippet, language = 'javascript') {
  if (!codeSnippet || typeof codeSnippet !== 'string') return null;
  const lang = String(language || 'javascript').toLowerCase().trim();

  if (lang === 'javascript' || lang === 'js' || lang === 'typescript' || lang === 'ts') {
    // Only run synchronous snippets directly; skip if setTimeout is used since vm.runInNewContext won't drain timers
    if (/\b(setTimeout|setInterval|fetch|require|process|fs)\b/.test(codeSnippet)) {
      return null;
    }
    try {
      const logs = [];
      const formatArg = (val) => {
        if (typeof val === 'string') return val;
        if (typeof val === 'number' || typeof val === 'boolean' || val === null || val === undefined) {
          return String(val);
        }
        return util.inspect(val, { depth: 4, compact: true, breakLength: Infinity });
      };
      const sandbox = {
        console: {
          log: (...args) => logs.push(args.map(formatArg).join(' '))
        }
      };
      vm.runInNewContext(codeSnippet, sandbox, { timeout: 400 });
      const out = logs.join('\n').trim();
      return out.length > 0 ? out : null;
    } catch {
      return null;
    }
  }

  if (lang === 'python' || lang === 'py') {
    // Block any file/network/process operations
    if (/\b(os\.|subprocess|sys\.|open\s*\(|shutil|socket|urllib|requests|input\s*\()\b/.test(codeSnippet)) {
      return null;
    }
    try {
      const res = spawnSync('python', ['-I', '-c', codeSnippet], {
        timeout: 1800,
        encoding: 'utf8',
        windowsHide: true
      });
      if (res.status === 0 && typeof res.stdout === 'string') {
        const out = res.stdout.trim().replace(/\r\n/g, '\n');
        return out.length > 0 ? out : null;
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Verifies an AI-generated MCQ against actual code execution and sanitizes options:
 * 1. Ensures 4 valid options (A, B, C, D).
 * 2. Executes the snippet to get the true stdout; if found, aligns `correctOption` with the matching option
 *    (or injects the true output into `correctOption` if the LLM miscalculated all 4 options).
 * 3. Deduplicates options so no two options ever share the same text.
 */
function verifyAndNormalizeMcq(mcqData) {
  if (!mcqData || typeof mcqData !== 'object') return mcqData;

  const validIds = ['A', 'B', 'C', 'D'];
  const rawOptions = Array.isArray(mcqData.options) ? mcqData.options : [];
  const options = validIds.map((id, idx) => {
    const existing = rawOptions.find((o) => String(o?.id || '').toUpperCase() === id) || rawOptions[idx] || {};
    return {
      id,
      text: String(existing.text ?? `Option ${id}`).trim()
    };
  });

  let declaredCorrect = String(mcqData.correctOption || 'A').trim().toUpperCase();
  const letterMatch = declaredCorrect.match(/\b([ABCD])\b/);
  declaredCorrect = letterMatch ? letterMatch[1] : 'A';

  // Execute code snippet to verify ground-truth output
  const actualOutput = executeCodeSnippet(mcqData.codeSnippet, mcqData.language);
  if (actualOutput) {
    const matchingOpt = options.find((opt) => outputsMatch(opt.text, actualOutput));
    if (matchingOpt) {
      declaredCorrect = matchingOpt.id;
    } else {
      // LLM miscalculated the output across all 4 options -> put the real output into declaredCorrect slot
      const targetOpt = options.find((opt) => opt.id === declaredCorrect) || options[0];
      targetOpt.text = actualOutput;
      declaredCorrect = targetOpt.id;
    }
  }

  // Deduplicate option texts: ensure the correct option's text is never duplicated in another option,
  // and no two distractors share identical text.
  const correctOptObj = options.find((o) => o.id === declaredCorrect) || options[0];
  const seenCanonical = new Set([canonicalizeOutput(correctOptObj.text)]);

  for (const opt of options) {
    if (opt.id === declaredCorrect) continue;
    let key = canonicalizeOutput(opt.text);
    if (seenCanonical.has(key)) {
      // Mutate duplicate distractor so it is visually and semantically distinct
      const baseText = opt.text.trim();
      if (/^\[.*\]$/.test(baseText)) {
        opt.text = baseText === '[]' ? '[None]' : '[]';
      } else if (/^\{.*\}$/.test(baseText)) {
        opt.text = baseText === '{}' ? "{'result': None}" : '{}';
      } else if (/^-?\d+(\.\d+)?$/.test(baseText)) {
        opt.text = String(Number(baseText) + 1);
      } else {
        opt.text = `${baseText} (Error / Undefined)`;
      }
      key = canonicalizeOutput(opt.text);
      if (seenCanonical.has(key)) {
        opt.text = `None (Option ${opt.id})`;
        key = canonicalizeOutput(opt.text);
      }
    }
    seenCanonical.add(key);
  }

  return {
    ...mcqData,
    options,
    correctOption: declaredCorrect
  };
}

/**
 * Grades an answered MCQ turn from an assessment transcript accurately:
 * - Extracts both the user's selected option ID (A/B/C/D) and the selected option text.
 * - Verifies ground-truth code output via `executeCodeSnippet`.
 * - Marks the answer CORRECT if:
 *   1. User's option ID matches the verified or declared `correctOption`, OR
 *   2. User's selected option text matches the text of the verified or declared `correctOption` (handles duplicate options), OR
 *   3. User's selected option text matches the actual executed stdout of `codeSnippet` (handles LLM miscalculation of `correctOption`).
 */
function evaluateMcqTurn(turn, idx = 0) {
  const rawAnswer = String(turn?.answer || '').trim();
  const options = Array.isArray(turn?.options) ? turn.options : [];

  // Extract option letter from "Option B: ..." or leading "B"
  const optMatch = rawAnswer.match(/^Option\s+([A-D])\s*:\s*(.*)$/i) || rawAnswer.match(/^([A-D])\b[:\s-]*(.*)$/i);
  const userOptionId = optMatch ? optMatch[1].toUpperCase() : '';
  const parsedAnswerText = optMatch ? optMatch[2].trim() : rawAnswer;

  const userOptionObj = options.find((o) => String(o?.id || '').toUpperCase() === userOptionId);
  const userText = userOptionObj?.text || parsedAnswerText;

  // Declared correct option from stored transcript
  const rawExpected = String(turn?.correctOption || 'A').trim().toUpperCase();
  const expMatch = rawExpected.match(/\b([A-D])\b/);
  const declaredCorrectId = expMatch ? expMatch[1] : 'A';
  const declaredCorrectObj = options.find((o) => String(o?.id || '').toUpperCase() === declaredCorrectId);
  const declaredCorrectText = declaredCorrectObj?.text ?? '';

  // Ground-truth code execution check
  const actualOutput = executeCodeSnippet(turn?.codeSnippet, turn?.language);
  let verifiedCorrectId = declaredCorrectId;
  let verifiedCorrectText = declaredCorrectText;

  if (actualOutput) {
    const trueOpt = options.find((o) => outputsMatch(o?.text, actualOutput));
    if (trueOpt) {
      verifiedCorrectId = String(trueOpt.id).toUpperCase();
      verifiedCorrectText = trueOpt.text;
    } else {
      verifiedCorrectText = actualOutput;
    }
  }

  let isCorrect = false;
  if (rawAnswer) {
    // 1. Option ID matches verified or declared correct option
    if (userOptionId && (userOptionId === verifiedCorrectId || userOptionId === declaredCorrectId)) {
      // If we have ground-truth execution and a matching option exists, prefer the ground-truth option
      if (actualOutput && options.some((o) => outputsMatch(o?.text, actualOutput))) {
        isCorrect = userOptionId === verifiedCorrectId || outputsMatch(userText, verifiedCorrectText);
      } else {
        isCorrect = true;
      }
    }
    // 2. Selected option text matches verified or declared correct option text (handles duplicate options like B & C having same text)
    if (!isCorrect && userText) {
      if (verifiedCorrectText && outputsMatch(userText, verifiedCorrectText)) {
        isCorrect = true;
      } else if (!actualOutput && declaredCorrectText && outputsMatch(userText, declaredCorrectText)) {
        isCorrect = true;
      }
    }
    // 3. Selected option text matches actual runtime output of the snippet directly
    if (!isCorrect && actualOutput && userText && outputsMatch(userText, actualOutput)) {
      isCorrect = true;
    }
  }

  return {
    number: idx + 1,
    topic: turn?.topic || `coding_mcq_${idx + 1}`,
    language: turn?.language || 'code',
    question: turn?.question || 'Coding Output MCQ',
    selectedOption: userOptionId || null,
    userAnswer: rawAnswer || 'No answer submitted',
    userAnswerText: userText || rawAnswer,
    correctOption: verifiedCorrectId,
    correctAnswerText: verifiedCorrectText || declaredCorrectText,
    isCorrect
  };
}

/**
 * Checks whether two MCQ code snippets are too similar so we never serve duplicate/similar MCQs
 */
function areMcqsTooSimilar(mcqA, mcqB) {
  if (!mcqA || !mcqB) return false;
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const codeA = norm(mcqA.codeSnippet);
  const codeB = norm(mcqB.codeSnippet);
  if (!codeA || !codeB) return false;
  if (codeA === codeB) return true;

  // Check token overlap (Jaccard similarity on identifiers/keywords)
  const tokensA = new Set(codeA.split(/[^a-z0-9_]+/).filter((t) => t.length > 2));
  const tokensB = new Set(codeB.split(/[^a-z0-9_]+/).filter((t) => t.length > 2));
  if (tokensA.size === 0 || tokensB.size === 0) return false;

  let intersection = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) intersection++;
  }
  const union = new Set([...tokensA, ...tokensB]).size;
  return union > 0 && intersection / union > 0.65;
}

/**
 * Get fallback MCQ question guaranteed to be distinct per mcqIndex, mode, and prior rounds
 */
function getFallbackCodingMcq(
  role = '',
  skills = [],
  mcqIndex = 1,
  existingMcqs = [],
  { resumeText = '', mode = 'hiring', sessionSeed = '' } = {}
) {
  const lang = detectRoleLanguage(role, skills, resumeText, mcqIndex, mode);
  const pool = FALLBACK_MCQS[lang] || FALLBACK_MCQS.javascript;
  const modeShift = String(mode || '').toLowerCase() === 'hiring' ? 2 : 0;
  const seedShift = sessionSeed ? hashSeed(sessionSeed) % pool.length : 0;
  const startOffset = (mcqIndex - 1 + modeShift + seedShift) % pool.length;

  for (let offset = 0; offset < pool.length; offset++) {
    const candidate = pool[(startOffset + offset) % pool.length];
    const collides = (existingMcqs || []).some((prev) => areMcqsTooSimilar(candidate, prev));
    if (!collides) {
      return { type: 'mcq', ...candidate };
    }
  }
  return {
    type: 'mcq',
    ...pool[startOffset]
  };
}

module.exports = {
  detectRoleLanguage,
  detectRoleLanguages,
  buildCodingMcqPrompt,
  getFallbackCodingMcq,
  areMcqsTooSimilar,
  verifyAndNormalizeMcq,
  evaluateMcqTurn,
  executeCodeSnippet,
  FALLBACK_MCQS
};
