// Vercel Serverless Function Entrypoint — exports callable Express (req, res) handler
let app = null;
let bootError = null;

try {
  app = require('../server');
} catch (err) {
  bootError = err;
  console.error('[Vercel Boot Error]', err);
}

module.exports = (req, res) => {
  if (bootError || typeof app !== 'function') {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'Server failed to initialize on Vercel',
        detail: bootError ? bootError.message : 'Exported app is not a function',
        stack: bootError ? String(bootError.stack || '').split('\n').slice(0, 6) : [],
      })
    );
    return;
  }
  return app(req, res);
};
