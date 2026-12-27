const zlib = require('zlib');
const fetch = require('node-fetch');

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

function normalizeExtractedText(raw) {
  return String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Tier 1: Pure-JS pdf-parse (with serverless DOMMatrix/Path2D/ImageData polyfills).
 */
async function extractTextViaPdfParse(fileBuffer) {
  ensurePdfJsServerlessPolyfills();
  const pdfParse = require('pdf-parse');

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

/**
 * Tier 2: OMNI-CHECK Python AI Engine (/extract powered by PyMuPDF on Hugging Face Space).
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
      timeout: 25000,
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
 * Tier 3: Gemini Multimodal PDF extraction (works even for scanned / image-based PDFs).
 */
async function extractTextViaGemini(fileBuffer) {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || fileBuffer.length > 12 * 1024 * 1024) return '';

  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const ai = new GoogleGenerativeAI(apiKey);
    const candidateModels = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
    const base64Pdf = fileBuffer.toString('base64');

    for (const modelName of candidateModels) {
      try {
        const model = ai.getGenerativeModel({ model: modelName });
        const result = await model.generateContent([
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Pdf,
            },
          },
          'Extract all readable text from this PDF document verbatim in clean plain text. Preserve section headings, bullet points, project details, education, experience, and skills. Output plain text only without markdown code fences or commentary.',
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
 * Tier 4: Zero-dependency pure-Node zlib PDF content-stream text extractor.
 * Safely inflates FlateDecode streams and decodes PDF Tj / TJ string literals.
 */
function decodePdfLiteralString(str) {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\([()\\])/g, '$1')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

function extractTextOperatorsFromStream(streamText) {
  const parts = [];
  // Match simple "(text) Tj" operators
  const tjRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
  let match;
  while ((match = tjRegex.exec(streamText)) !== null) {
    parts.push(decodePdfLiteralString(match[1]));
  }
  // Match array "[ (a) -20 (b) ] TJ" operators
  const tjArrayRegex = /\[([^\]]+)\]\s*TJ/g;
  while ((match = tjArrayRegex.exec(streamText)) !== null) {
    const inner = match[1];
    const litRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
    let lit;
    const lineChunks = [];
    while ((lit = litRegex.exec(inner)) !== null) {
      lineChunks.push(decodePdfLiteralString(lit[1]));
    }
    if (lineChunks.length > 0) parts.push(lineChunks.join(''));
  }
  return parts.join(' ');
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

    const combined = normalizeExtractedText(
      chunks.join('\n').replace(/[^\x20-\x7E\n\r\t]/g, ' ')
    );
    return combined;
  } catch (err) {
    console.warn('[PDFParser] Native stream extractor error:', err.message);
    return '';
  }
}

const extractTextFromPDF = async (fileBuffer, filename = 'document.pdf') => {
  if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
    throw new Error('Invalid file buffer received.');
  }

  let lastError = null;

  // Tier 1: Pure-JS polyfilled pdf-parse (works locally on Vercel Node without canvas)
  try {
    const localText = await extractTextViaPdfParse(fileBuffer);
    if (localText.length >= 20) {
      return localText;
    }
  } catch (err) {
    lastError = err;
    console.warn('[PDFParser] Tier 1 (pdf-parse) failed:', err.message);
  }

  // Tier 2: Python AI Engine /extract (PyMuPDF)
  const aiEngineText = await extractTextViaAiEngine(fileBuffer, filename);
  if (aiEngineText.length >= 20) {
    return aiEngineText;
  }

  // Tier 3: Gemini Multimodal PDF extraction (handles scanned / image-based resumes)
  const geminiText = await extractTextViaGemini(fileBuffer);
  if (geminiText.length >= 20) {
    return geminiText;
  }

  // Tier 4: Zero-dependency native zlib PDF stream extraction
  const nativeText = extractTextViaNativePdfStreams(fileBuffer);
  if (nativeText.length >= 20) {
    return nativeText;
  }

  const reason = lastError?.message || 'PDF appears empty or scanned without extractable text.';
  console.error('PDF Parsing Engine Error:', reason);
  throw new Error(`Failed to parse PDF text: ${reason}`);
};

module.exports = { extractTextFromPDF };
