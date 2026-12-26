const fs = require('fs');
const os = require('os');
const path = require('path');

const IS_SERVERLESS = Boolean(
  process.env.VERCEL ||
  process.env.VERCEL_ENV ||
  process.env.AWS_LAMBDA_FUNCTION_NAME
);

const SERVER_ROOT = path.join(__dirname, '..');
const WRITABLE_ROOT = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'omnicheck')
  : SERVER_ROOT;

const DATA_DIR = path.join(WRITABLE_ROOT, 'data');
const UPLOADS_DIR = path.join(WRITABLE_ROOT, 'uploads');
const REPORTS_DIR = path.join(WRITABLE_ROOT, 'reports');
const BUNDLED_DATA_DIR = path.join(SERVER_ROOT, 'data');

function ensureDir(dirPath) {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    return true;
  } catch (err) {
    console.warn(`[RuntimePaths] Could not create directory ${dirPath}:`, err.message);
    return false;
  }
}

/**
 * Resolves a JSON data file path. On Vercel serverless, seeds the writable /tmp copy
 * from any bundled file in server/data/ on cold start.
 */
function resolveDataFile(filename) {
  ensureDir(DATA_DIR);
  const targetPath = path.join(DATA_DIR, filename);

  if (IS_SERVERLESS && !fs.existsSync(targetPath)) {
    const bundledPath = path.join(BUNDLED_DATA_DIR, filename);
    if (fs.existsSync(bundledPath)) {
      try {
        fs.copyFileSync(bundledPath, targetPath);
      } catch (err) {
        console.warn(`[RuntimePaths] Could not seed ${filename} to /tmp:`, err.message);
      }
    }
  }

  return targetPath;
}

module.exports = {
  IS_SERVERLESS,
  SERVER_ROOT,
  WRITABLE_ROOT,
  DATA_DIR,
  UPLOADS_DIR,
  REPORTS_DIR,
  ensureDir,
  resolveDataFile,
};
