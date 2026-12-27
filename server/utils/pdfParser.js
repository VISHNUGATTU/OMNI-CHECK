const fetch = require('node-fetch');

/**
 * Fallback PDF extraction via the OMNI-CHECK Python AI Engine (PyMuPDF on Hugging Face Space)
 * when native canvas/pdfjs dependencies are unavailable in a serverless runtime.
 */
async function extractTextViaAiEngine(fileBuffer, filename = 'document.pdf') {
  const baseUrl = String(process.env.AI_ENGINE_URL || '').trim().replace(/\/+$/, '');
  if (!baseUrl) return null;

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
      headers['Authorization'] = `Bearer ${hfToken}`;
    }

    const resp = await fetch(`${baseUrl}/extract`, {
      method: 'POST',
      headers,
      body,
      timeout: 30000,
    });

    if (resp.ok) {
      const data = await resp.json();
      if (data?.text) return data.text;
    }
  } catch (err) {
    console.warn('[PDFParser] AI Engine /extract fallback error:', err.message);
  }
  return null;
}

const extractTextFromPDF = async (fileBuffer, filename = 'document.pdf') => {
  try {
    if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
      throw new Error('Invalid file buffer received.');
    }

    let text = '';

    // Lazy-load pdf-parse so serverless cold starts never crash if pdfjs-dist/canvas isn't supported
    try {
      const pdfParse = require('pdf-parse');

      if (pdfParse && typeof pdfParse.PDFParse === 'function') {
        const parser = new pdfParse.PDFParse({ data: fileBuffer });
        try {
          const result = await parser.getText();
          text = result?.text || '';
        } finally {
          if (typeof parser.destroy === 'function') {
            await parser.destroy().catch(() => {});
          }
        }
      } else {
        const parseFunction = typeof pdfParse === 'function' ? pdfParse : pdfParse?.default;
        if (typeof parseFunction === 'function') {
          const data = await parseFunction(fileBuffer);
          text = data?.text || '';
        }
      }
    } catch (localErr) {
      console.warn('[PDFParser] Local pdf-parse failed, trying AI Engine /extract:', localErr.message);
      const remoteText = await extractTextViaAiEngine(fileBuffer, filename);
      if (remoteText !== null) {
        text = remoteText;
      } else {
        throw localErr;
      }
    }

    return (text || '')
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } catch (error) {
    console.error('PDF Parsing Engine Error:', error);
    throw new Error(`Failed to parse PDF text: ${error.message}`);
  }
};

module.exports = { extractTextFromPDF };
