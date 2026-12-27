const { verifyToken } = require('../utils/authToken');

function extractTokensFromRequest(req) {
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;
  const hrHeaderToken = (req.headers['x-hr-token'] || '').trim() || null;
  const candidateHeaderToken = (req.headers['x-candidate-token'] || '').trim() || null;
  const queryToken = typeof req.query?.token === 'string' ? req.query.token.trim() : null;

  const candidates = [hrHeaderToken, candidateHeaderToken, bearerToken, queryToken].filter(Boolean);
  let complianceUser = null;
  let hrAdmin = null;
  let candidateUser = null;

  for (const raw of candidates) {
    const payload = verifyToken(raw);
    if (!payload) continue;
    if (payload.scope === 'hr_admin' && !hrAdmin) {
      hrAdmin = payload;
    } else if (payload.scope === 'candidate' && !candidateUser) {
      candidateUser = payload;
    } else if (payload.scope === 'compliance_user' && !complianceUser) {
      complianceUser = payload;
    }
  }

  return { complianceUser, hrAdmin, candidateUser };
}

function attachAuthContext(req, res, next) {
  const { complianceUser, hrAdmin, candidateUser } = extractTokensFromRequest(req);
  req.complianceUser = complianceUser;
  req.hrAdmin = hrAdmin;
  req.candidateUser = candidateUser;
  next();
}

function requireHrAuth(req, res, next) {
  const { hrAdmin } = extractTokensFromRequest(req);
  if (!hrAdmin) {
    return res.status(401).json({
      error: 'HR_PASSCODE_REQUIRED',
      message: 'HR Portal access requires a valid HR passcode.',
    });
  }
  req.hrAdmin = hrAdmin;
  return next();
}

function requireCandidateAuth(req, res, next) {
  const { candidateUser } = extractTokensFromRequest(req);
  if (!candidateUser || !candidateUser.email) {
    return res.status(401).json({
      error: 'CANDIDATE_LOGIN_REQUIRED',
      message: 'Please sign in with your registered email and HR passcode.',
    });
  }
  req.candidateUser = candidateUser;
  return next();
}

function requireCandidateOrHrAuth(req, res, next) {
  const { candidateUser, hrAdmin } = extractTokensFromRequest(req);
  if (!candidateUser && !hrAdmin) {
    return res.status(401).json({
      error: 'CANDIDATE_PASSCODE_REQUIRED',
      message: 'Please enter your registered email and scheduled candidate passcode.',
    });
  }
  req.candidateUser = candidateUser;
  req.hrAdmin = hrAdmin;
  return next();
}

function requireComplianceOrHrAuth(req, res, next) {
  const { complianceUser, hrAdmin } = extractTokensFromRequest(req);
  if (!complianceUser && !hrAdmin) {
    return res.status(401).json({
      error: 'GOOGLE_LOGIN_REQUIRED',
      message: 'Please sign in with Google to run an open-source Compliance audit.',
    });
  }
  req.complianceUser = complianceUser;
  req.hrAdmin = hrAdmin;
  return next();
}

module.exports = {
  extractTokensFromRequest,
  attachAuthContext,
  requireHrAuth,
  requireCandidateAuth,
  requireCandidateOrHrAuth,
  requireComplianceOrHrAuth,
};
