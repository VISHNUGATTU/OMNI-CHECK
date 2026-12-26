const fetch = require('node-fetch');

function normalizeBaseUrl(raw) {
  return String(raw || 'http://localhost:8000').trim().replace(/\/+$/, '');
}

/**
 * Normalizes the Python Kleene rule_engine.py output into the unified
 * compliance result format expected by the OMNI-CHECK frontend.
 */
function normalizePythonEvaluation(pyResult, compiledRules = []) {
  if (!pyResult || typeof pyResult !== 'object') return null;

  // If already in normalized shape, return as-is
  if (pyResult.status && Array.isArray(pyResult.ruleEvaluations)) {
    return pyResult;
  }

  const decisionMap = {
    COMPLIANT: 'compliant',
    NOT_APPLICABLE: 'compliant',
    NON_COMPLIANT: 'violation',
    ACTION_REQUIRED: 'violation',
    INDETERMINATE: 'indeterminate',
  };

  const verdictMap = {
    COMPLIANT: 'compliant',
    EXEMPT: 'compliant',
    NOT_APPLICABLE: 'compliant',
    VIOLATION: 'violation',
    ACTION_REQUIRED: 'violation',
    INDETERMINATE: 'indeterminate',
  };

  const ruleLookup = new Map(
    (compiledRules || []).map((r) => [r.rule_id || r.id, r])
  );

  const rawResults = Array.isArray(pyResult.rule_results) ? pyResult.rule_results : [];
  const indeterminateReasons = [];

  const ruleEvaluations = rawResults.map((r, idx) => {
    const id = r.rule_id || `RULE-${idx + 1}`;
    const srcRule = ruleLookup.get(id) || {};
    const verdict = verdictMap[String(r.verdict || '').toUpperCase()] || 'indeterminate';
    const rationaleParts = [
      ...(Array.isArray(r.reasons) ? r.reasons : []),
      ...(Array.isArray(r.missing_facts) && r.missing_facts.length
        ? [`Missing facts: ${r.missing_facts.join(', ')}`]
        : []),
      ...(Array.isArray(r.missing_evidence) && r.missing_evidence.length
        ? [`Missing evidence: ${r.missing_evidence.map((e) => e.type || e).join(', ')}`]
        : []),
    ];
    const rationale = rationaleParts.join(' | ') || r.expression || 'Evaluated by Python 3-Valued Kleene Kernel.';

    if (verdict === 'indeterminate') {
      indeterminateReasons.push(`[${id}] ${rationale}`);
    }

    return {
      ruleId: id,
      ruleType: r.rule_type || srcRule.rule_type || 'REQUIRE',
      entity: srcRule.entity || '',
      severity: r.severity || srcRule.severity || 'medium',
      action: r.action_required || srcRule.action || '',
      sourceText: srcRule.source_text || r.expression || '',
      verdict,
      truthValue: verdict === 'compliant' ? true : verdict === 'violation' ? false : null,
      rationale,
    };
  });

  const total = ruleEvaluations.length;
  const compliantCount = ruleEvaluations.filter((e) => e.verdict === 'compliant').length;
  const complianceScore = total > 0 ? Math.round((compliantCount / total) * 100) : 100;
  const status = decisionMap[String(pyResult.decision || '').toUpperCase()] || 'indeterminate';

  const summary =
    status === 'compliant'
      ? `All ${total} policy rules satisfied by the Python 3-Valued Kleene Kernel.`
      : status === 'violation'
      ? `Compliance violation detected by the Python 3-Valued Kleene Kernel (${total - compliantCount} non-compliant rule(s)).`
      : pyResult.note || 'Indeterminate: missing required facts or evidence under 3-valued Kleene logic.';

  return {
    status,
    summary,
    complianceScore,
    ruleEvaluations,
    indeterminateReasons,
    engineSource: 'huggingface_python_kleene_kernel',
  };
}

class AIEngineClient {
  constructor() {
    this.isAvailable = null;
    this.lastCheck = 0;
  }

  getBaseUrl() {
    return normalizeBaseUrl(process.env.AI_ENGINE_URL);
  }

  getHeaders(includeJson = false) {
    const headers = {};
    if (includeJson) {
      headers['Content-Type'] = 'application/json';
    }
    // Supports private Hugging Face Spaces via optional HF_TOKEN secret
    const hfToken = (process.env.HF_TOKEN || process.env.HUGGINGFACE_TOKEN || '').trim();
    if (hfToken) {
      headers['Authorization'] = `Bearer ${hfToken}`;
    }
    return headers;
  }

  // Health probe with 15-second cache (tuned for Hugging Face Spaces)
  async checkHealth() {
    const now = Date.now();
    if (this.isAvailable !== null && (now - this.lastCheck < 15000)) {
      return this.isAvailable;
    }

    const baseUrl = this.getBaseUrl();
    if (!baseUrl) {
      this.isAvailable = false;
      this.lastCheck = now;
      return false;
    }

    try {
      const resp = await fetch(`${baseUrl}/health`, {
        headers: this.getHeaders(false),
        timeout: 6000
      });
      this.isAvailable = resp.ok;
      this.lastCheck = now;
    } catch (e) {
      this.isAvailable = false;
      this.lastCheck = now;
    }
    return this.isAvailable;
  }

  // Delegate policy compilation to Python AI Engine (Hugging Face Space)
  async compilePolicy(policyText) {
    const alive = await this.checkHealth();
    if (!alive) return null; // Fallback to local JS compiler

    try {
      const resp = await fetch(`${this.getBaseUrl()}/compile`, {
        method: 'POST',
        headers: this.getHeaders(true),
        body: JSON.stringify({ policy_text: policyText }),
        timeout: 35000
      });

      if (resp.ok) {
        return await resp.json();
      }
      console.warn(`[AIEngineClient] /compile returned HTTP ${resp.status}, falling back to JS compiler.`);
    } catch (err) {
      console.warn('[AIEngineClient] Compile delegation error, falling back to local JS:', err.message);
    }
    return null;
  }

  // Delegate rule evaluation to Python 3-Valued Kleene Engine (Hugging Face Space)
  async evaluateRules(rules, facts, evidence) {
    const alive = await this.checkHealth();
    if (!alive) return null; // Fallback to local JS rule engine

    try {
      const resp = await fetch(`${this.getBaseUrl()}/evaluate`, {
        method: 'POST',
        headers: this.getHeaders(true),
        body: JSON.stringify({ rules, facts, evidence }),
        timeout: 15000
      });

      if (resp.ok) {
        const raw = await resp.json();
        return normalizePythonEvaluation(raw, rules);
      }
      console.warn(`[AIEngineClient] /evaluate returned HTTP ${resp.status}, falling back to JS rule engine.`);
    } catch (err) {
      console.warn('[AIEngineClient] Evaluation delegation error, falling back to local JS:', err.message);
    }
    return null;
  }
}

module.exports = new AIEngineClient();
