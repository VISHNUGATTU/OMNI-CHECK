const zlib = require('zlib');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const fetch = require('node-fetch');

const GEMINI_PDF_MODEL_PREFERENCES = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
];

let cachedWorkerConfigured = false;
let cachedGeminiModelsPromise = null;

/**
 * Installs lightweight pure-JS DOMMatrix / ImageData / Path2D polyfills so pdf-parse v2
 * (pdfjs-dist v5) executes cleanly on Vercel serverless Node runtimes without @napi-rs/canvas.
 */
function ensurePdfJsServerlessPolyfills() {
  if (typeof globalThis.DOMMatrix === 'undefined') {
    globalThis.DOMMatrix = class DOMMatrix {
      constructor(init) {
        this.a = 1;
        this.b = 0;
        this.c = 0;
        this.d = 1;
        this.e = 0;
        this.f = 0;
        this.m11 = 1;
        this.m12 = 0;
        this.m13 = 0;
        this.m14 = 0;
        this.m21 = 0;
        this.m22 = 1;
        this.m23 = 0;
        this.m24 = 0;
        this.m31 = 0;
        this.m32 = 0;
        this.m33 = 1;
        this.m34 = 0;
        this.m41 = 0;
        this.m42 = 0;
        this.m43 = 0;
        this.m44 = 1;
        this.is2D = true;
        this.isIdentity = true;

        if (Array.isArray(init) && init.length >= 6) {
          [this.a, this.b, this.c, this.d, this.e, this.f] = init;
          this.m11 = this.a;
          this.m12 = this.b;
          this.m21 = this.c;
          this.m22 = this.d;
          this.m41 = this.e;
          this.m42 = this.f;
          this.isIdentity =
            this.a === 1 &&
            this.b === 0 &&
            this.c === 0 &&
            this.d === 1 &&
            this.e === 0 &&
            this.f === 0;
        } else if (init && typeof init === 'object' && 'a' in init) {
          this.a = init.a ?? 1;
          this.b = init.b ?? 0;
          this.c = init.c ?? 0;
          this.d = init.d ?? 1;
          this.e = init.e ?? 0;
          this.f = init.f ?? 0;
          this.m11 = this.a;
          this.m12 = this.b;
          this.m21 = this.c;
          this.m22 = this.d;
          this.m41 = this.e;
          this.m42 = this.f;
        }
      }

      multiply(other = {}) {
        const a2 = other.a ?? 1;
        const b2 = other.b ?? 0;
        const c2 = other.c ?? 0;
        const d2 = other.d ?? 1;
        const e2 = other.e ?? 0;
        const f2 = other.f ?? 0;
        return new DOMMatrix([
          this.a * a2 + this.c * b2,
          this.b * a2 + this.d * b2,
          this.a * c2 + this.c * d2,
          this.b * c2 + this.d * d2,
          this.a * e2 + this.c * f2 + this.e,
          this.b * e2 + this.d * f2 + this.f,
        ]);
      }

      inverse() {
        const det = this.a * this.d - this.b * this.c;
        if (!det) return new DOMMatrix();
        return new DOMMatrix([
          this.d / det,
          -this.b / det,
          -this.c / det,
          this.a / det,
          (this.c * this.f - this.d * this.e) / det,
          (this.b * this.e - this.a * this.f) / det,
        ]);
      }

      translate(tx = 0, ty = 0) {
        return this.multiply({ a: 1, b: 0, c: 0, d: 1, e: tx, f: ty });
      }

      scale(sx = 1, sy = sx) {
        return this.multiply({ a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 });
      }

      transformPoint(pt = {}) {
        const x = pt.x || 0;
        const y = pt.y || 0;
        return {
          x: this.a * x + this.c * y + this.e,
          y: this.b * x + this.d * y + this.f,
          z: pt.z || 0,
          w: pt.w || 1,
        };
      }

      static fromMatrix(other) {
        return new DOMMatrix(other);
      }

      static fromFloat32Array(arr) {
        return new DOMMatrix(Array.from(arr || []));
      }

      static fromFloat64Array(arr) {
        return new DOMMatrix(Array.from(arr || []));
      }
    };
  }

  if (typeof globalThis.ImageData === 'undefined') {
    globalThis.ImageData = class ImageData {
      constructor(dataOrWidth, widthOrHeight, height) {
        if (typeof dataOrWidth === 'number') {
          this.width = dataOrWidth;
          this.height = widthOrHeight;
          this.data = new Uint8ClampedArray(this.width * this.height * 4);
        } else {
          this.data = dataOrWidth;
          this.width = widthOrHeight;
          this.height = height || Math.floor(dataOrWidth.length / (4 * widthOrHeight));
        }
      }
    };
  }

  if (typeof globalThis.Path2D === 'undefined') {
    globalThis.Path2D = class Path2D {
      addPath() {}
      closePath() {}
      moveTo() {}
      lineTo() {}
      bezierCurveTo() {}
      quadraticCurveTo() {}
      arc() {}
      arcTo() {}
      ellipse() {}
      rect() {}
    };
  }
}

/**
 * Cleans Unicode ligatures, broken hyphenated line-wraps, stray icon glyphs, and messy whitespace.
 */
function normalizeExtractedText(raw) {
  let text = String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/\u00A0/g, ' ')
    // Standard Unicode typographic ligatures
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl')
    .replace(/\uFB05|\uFB06/g, 'st')
    // Strip Private-Use Area FontAwesome / icon glyphs and replacement characters
    .replace(/[\uE000-\uF8FF\uFFFD]/g, '')
    // Join soft-hyphenated words split across line wraps (e.g. "struc-\ntured" -> "structured")
    .replace(/([a-z]{2,})-\s*\n\s*([a-z]{2,})/g, '$1$2')
    // Remove standalone page footer markers like "-- 1 of 2 --" or bare page numbers "1", "2"
    .replace(/^\s*--\s*\d+\s+of\s+\d+\s*--\s*$/gim, '')
    // Strip stray FontAwesome/LaTeX icon glyphs (phone/linkedin/github/link symbols)
    .replace(/[Ó¯‡Œ]/g, '')
    // Clean extra spaces on each line while preserving newlines
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => !/^\d{1,2}$/.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Remove isolated FontAwesome icon placeholder characters emitted by LaTeX resumes
  text = text
    .replace(/(?:^|\s)[RWÓ¯‡Œ]\s*(?=[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gm, ' ')
    .replace(/\s+[RWÓ¯‡Œ]\s+(?=(?:\+?\d{8,}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}|$))/gm, ' ')
    .replace(/\s+[W]\s*$/gm, '');

  return text.trim();
}

/**
 * Evaluates whether extracted text is clean and properly spaced vs glued/corrupted.
 */
function isExtractedTextClean(text) {
  if (!text || text.length < 30) return false;
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 5) return false;

  const avgWordLen = words.reduce((sum, w) => sum + w.length, 0) / words.length;
  const veryLongTokens = words.filter(
    (w) => w.length >= 24 && !/^https?:\/\//i.test(w) && !w.includes('@') && !w.includes('/')
  ).length;
  const longTokenRatio = veryLongTokens / words.length;
  const hasLatexBraces = /\d{4}\{\d{4}/.test(text);

  // Clean natural text has avg word length ~5-9 and minimal glued >24-char words
  if (avgWordLen > 12 || longTokenRatio > 0.08 || hasLatexBraces) {
    return false;
  }
  return true;
}

/**
 * Configures pdf-parse v2 worker safely on Windows, Linux, and Vercel serverless.
 * Prefers pdf-parse/worker's embedded Data-URI so Vercel NFT never misses pdf.worker.mjs.
 */
function configurePdfParseWorker(pdfParse) {
  if (cachedWorkerConfigured || !pdfParse?.PDFParse || typeof pdfParse.PDFParse.setWorker !== 'function') {
    return;
  }
  try {
    // 1. Prefer inline Data-URI worker (works across Vercel Serverless, Linux, macOS, and Windows with zero file-path issues)
    const workerMod = require('pdf-parse/worker');
    if (workerMod && typeof workerMod.getData === 'function') {
      const dataUri = workerMod.getData();
      if (dataUri && dataUri.startsWith('data:')) {
        pdfParse.PDFParse.setWorker(dataUri);
        cachedWorkerConfigured = true;
        return;
      }
    }
  } catch (err) {
    console.warn('[PDFParser] Inline Data-URI worker notice:', err.message);
  }

  try {
    // 2. Fallback to file:// URL of bundled pdf.worker.mjs
    const candidateWorkerPaths = [
      path.join(__dirname, '../node_modules/pdf-parse/dist/pdf-parse/cjs/pdf.worker.mjs'),
      path.join(__dirname, '../node_modules/pdf-parse/dist/worker/cjs/pdf.worker.mjs'),
    ];
    const existingWorker = candidateWorkerPaths.find((p) => fs.existsSync(p));
    if (existingWorker) {
      pdfParse.PDFParse.setWorker(pathToFileURL(existingWorker).href);
      cachedWorkerConfigured = true;
    }
  } catch (err) {
    console.warn('[PDFParser] Worker file URL notice:', err.message);
  }
}

/**
 * Tier 1: Pure-JS pdf-parse v2 (with serverless DOMMatrix/Path2D/ImageData polyfills + worker config).
 */
async function extractTextViaPdfParse(fileBuffer) {
  ensurePdfJsServerlessPolyfills();
  const pdfParse = require('pdf-parse');
  configurePdfParseWorker(pdfParse);

  if (pdfParse && typeof pdfParse.PDFParse === 'function') {
    const parser = new pdfParse.PDFParse({ data: fileBuffer });
    try {
      const result = await parser.getText();
      return normalizeExtractedText(result?.text || '');
    } finally {
      if (typeof parser.destroy === 'function') {
        await parser.destroy().catch(() => {});
      }
    }
  }

  const parseFunction = typeof pdfParse === 'function' ? pdfParse : pdfParse?.default;
  if (typeof parseFunction === 'function') {
    const data = await parseFunction(fileBuffer);
    return normalizeExtractedText(data?.text || '');
  }

  return '';
}

async function discoverAvailableGeminiModels(apiKey) {
  if (!cachedGeminiModelsPromise) {
    const url = new URL('https://generativelanguage.googleapis.com/v1beta/models');
    url.searchParams.set('key', apiKey);
    cachedGeminiModelsPromise = fetch(url.toString(), { timeout: 8000 })
      .then(async (resp) => {
        if (!resp.ok) return GEMINI_PDF_MODEL_PREFERENCES;
        const data = await resp.json();
        const available = (data.models || [])
          .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
          .map((m) => String(m.name || '').replace(/^models\//, ''))
          .filter((name) => {
            const lower = name.toLowerCase();
            return (
              lower.includes('flash') &&
              !lower.includes('tts') &&
              !lower.includes('image') &&
              !lower.includes('audio') &&
              !lower.includes('embedding')
            );
          });
        const availableSet = new Set(available);
        const ordered = [
          ...GEMINI_PDF_MODEL_PREFERENCES.filter((m) => availableSet.has(m)),
          ...available.filter((m) => !GEMINI_PDF_MODEL_PREFERENCES.includes(m)),
        ];
        return ordered.length > 0 ? ordered : GEMINI_PDF_MODEL_PREFERENCES;
      })
      .catch(() => {
        cachedGeminiModelsPromise = null;
        return GEMINI_PDF_MODEL_PREFERENCES;
      });
  }
  return cachedGeminiModelsPromise;
}

/**
 * Tier 2: Gemini Multimodal PDF extraction using active Gemini 3.x Flash models
 * (handles both scanned image PDFs and broken-encoding LaTeX PDFs cleanly).
 */
async function extractTextViaGemini(fileBuffer) {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || fileBuffer.length > 12 * 1024 * 1024) return '';

  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const ai = new GoogleGenerativeAI(apiKey);
    const candidateModels = await discoverAvailableGeminiModels(apiKey);
    const base64Pdf = fileBuffer.toString('base64');

    for (const modelName of candidateModels.slice(0, 4)) {
      try {
        const model = ai.getGenerativeModel({ model: modelName });
        const result = await model.generateContent([
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Pdf,
            },
          },
          'Extract all readable text from this PDF resume/document verbatim in clean, well-spaced plain text. Preserve headings, bullet points, dates, metrics, projects, education, and skills. Do not add markdown code fences or commentary.',
        ]);
        const text = normalizeExtractedText(result?.response?.text?.() || '');
        if (text.length >= 20) {
          return text;
        }
      } catch (modelErr) {
        console.warn(`[PDFParser] Gemini ${modelName} fallback failed:`, modelErr.message);
      }
    }
  } catch (err) {
    console.warn('[PDFParser] Gemini PDF fallback error:', err.message);
  }
  return '';
}

/**
 * Tier 3: OMNI-CHECK Python AI Engine (/extract powered by PyMuPDF on Hugging Face Space).
 */
async function extractTextViaAiEngine(fileBuffer, filename = 'document.pdf') {
  const baseUrl = String(process.env.AI_ENGINE_URL || '').trim().replace(/\/+$/, '');
  if (!baseUrl) return '';

  try {
    const boundary = `----OmniCheckBoundary${Date.now()}`;
    const header = Buffer.from(
      `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="file"; filename="${filename}"\r\n` +
        `Content-Type: application/pdf\r\n\r\n`,
      'utf8'
    );
    const footer = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
    const body = Buffer.concat([header, fileBuffer, footer]);

    const headers = {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': String(body.length),
    };
    const hfToken = (process.env.HF_TOKEN || process.env.HUGGINGFACE_TOKEN || '').trim();
    if (hfToken) {
      headers.Authorization = `Bearer ${hfToken}`;
    }

    const resp = await fetch(`${baseUrl}/extract`, {
      method: 'POST',
      headers,
      body,
      timeout: 20000,
    });

    if (resp.ok) {
      const data = await resp.json();
      if (data?.text) return normalizeExtractedText(data.text);
    } else {
      console.warn(`[PDFParser] AI Engine /extract returned HTTP ${resp.status}`);
    }
  } catch (err) {
    console.warn('[PDFParser] AI Engine /extract fallback error:', err.message);
  }
  return '';
}

/**
 * Tier 4: Zero-dependency pure-Node zlib PDF content-stream extractor with TJ kerning-gap spacing,
 * line-positioning newlines, and LaTeX OT1 ligature decoding.
 */
function decodePdfLiteralString(str) {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\([()\\])/g, '$1')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
    // Standard LaTeX OT1 ligatures encoded in control-char slots
    .replace(/\x0b/g, 'ff')
    .replace(/\x0c/g, 'fi')
    .replace(/\x0d/g, 'fl')
    .replace(/\x0e/g, 'ffi')
    .replace(/\x0f/g, 'ffl');
}

function extractTextOperatorsFromStream(streamText) {
  const out = [];
  // Tokenize PDF text operators in stream order: (...) Tj, [...] TJ, Td/TD/T*/Tm (line breaks)
  const opRegex =
    /(\((?:[^()\\]|\\.)*\)\s*Tj|\[(?:[^\]\\]|\\.)*\]\s*TJ|[-+]?\d*\.?\d+\s+[-+]?\d*\.?\d+\s+T[dD]|T\*|ET)/g;
  let match;

  while ((match = opRegex.exec(streamText)) !== null) {
    const token = match[1];
    if (token === 'T*' || token === 'ET') {
      out.push('\n');
      continue;
    }
    if (/T[dD]$/.test(token)) {
      const nums = token.match(/[-+]?\d*\.?\d+/g);
      const ty = nums && nums.length >= 2 ? parseFloat(nums[1]) : 0;
      if (Math.abs(ty) >= 2) {
        out.push('\n');
      } else {
        out.push(' ');
      }
      continue;
    }
    if (token.endsWith('Tj')) {
      const inner = token.slice(1, token.lastIndexOf(')'));
      out.push(decodePdfLiteralString(inner));
      continue;
    }
    if (token.endsWith('TJ')) {
      const inner = token.slice(1, token.lastIndexOf(']'));
      // Parse literal strings and numeric kerning offsets inside [...] TJ
      const elemRegex = /\(((?:[^()\\]|\\.)*)\)|([-+]?\d+(?:\.\d+)?)/g;
      let elem;
      let buf = '';
      while ((elem = elemRegex.exec(inner)) !== null) {
        if (elem[1] !== undefined) {
          buf += decodePdfLiteralString(elem[1]);
        } else if (elem[2] !== undefined) {
          const kern = parseFloat(elem[2]);
          // In PDF TJ arrays, negative displacements <= -130 represent real word spaces
          if (kern <= -130 && buf.length > 0 && !buf.endsWith(' ')) {
            buf += ' ';
          }
        }
      }
      if (buf) out.push(buf);
    }
  }

  return out
    .join('')
    .replace(/(\d{4})\{(\d{4})/g, '$1–$2')
    .replace(/([A-Za-z])\{([A-Za-z])/g, '$1 – $2');
}

function extractTextViaNativePdfStreams(fileBuffer) {
  try {
    const latin1 = fileBuffer.toString('latin1');
    const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    const chunks = [];
    let match;

    while ((match = streamRegex.exec(latin1)) !== null) {
      const rawStreamBuf = Buffer.from(match[1], 'latin1');
      let decoded = '';
      try {
        decoded = zlib.inflateSync(rawStreamBuf).toString('latin1');
      } catch {
        try {
          decoded = zlib.inflateRawSync(rawStreamBuf).toString('latin1');
        } catch {
          decoded = match[1];
        }
      }
      if (decoded.includes('Tj') || decoded.includes('TJ')) {
        const extracted = extractTextOperatorsFromStream(decoded);
        if (extracted.trim()) chunks.push(extracted.trim());
      }
    }

    return normalizeExtractedText(
      chunks.join('\n').replace(/[^\x20-\x7E\n\r\t–—•]/g, ' ')
    );
  } catch (err) {
    console.warn('[PDFParser] Native stream extractor error:', err.message);
    return '';
  }
}

const extractTextFromPDF = async (fileBuffer, filename = 'document.pdf') => {
  if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
    throw new Error('Invalid file buffer received.');
  }

  let bestCandidate = '';
  let lastError = null;

  // Tier 1: Pure-JS polyfilled pdf-parse v2 (fast, accurate word spacing & line breaks)
  try {
    const localText = await extractTextViaPdfParse(fileBuffer);
    if (localText.length > bestCandidate.length) bestCandidate = localText;
    if (isExtractedTextClean(localText)) {
      return localText;
    }
  } catch (err) {
    lastError = err;
    console.warn('[PDFParser] Tier 1 (pdf-parse) failed:', err.message);
  }

  // Tier 2: Gemini 3.x Flash Multimodal PDF extraction (handles scanned PDFs & broken LaTeX fonts)
  const geminiText = await extractTextViaGemini(fileBuffer);
  if (isExtractedTextClean(geminiText)) {
    return geminiText;
  }
  if (geminiText.length > bestCandidate.length) bestCandidate = geminiText;

  // Tier 3: Python AI Engine /extract (PyMuPDF)
  const aiEngineText = await extractTextViaAiEngine(fileBuffer, filename);
  if (isExtractedTextClean(aiEngineText)) {
    return aiEngineText;
  }
  if (aiEngineText.length > bestCandidate.length) bestCandidate = aiEngineText;

  // Tier 4: Zero-dependency native zlib PDF stream extraction (with TJ kerning spacing)
  const nativeText = extractTextViaNativePdfStreams(fileBuffer);
  if (isExtractedTextClean(nativeText)) {
    return nativeText;
  }
  if (nativeText.length > bestCandidate.length) bestCandidate = nativeText;

  if (bestCandidate.length >= 20) {
    return bestCandidate;
  }

  const reason = lastError?.message || 'PDF appears empty or scanned without extractable text.';
  console.error('PDF Parsing Engine Error:', reason);
  throw new Error(`Failed to parse PDF text: ${reason}`);
};

module.exports = { extractTextFromPDF };
