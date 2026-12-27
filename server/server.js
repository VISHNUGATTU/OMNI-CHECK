require('dotenv').config();
const http = require('http');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB, isMongoConnected } = require('./config/db');
const { REPORTS_DIR, UPLOADS_DIR, IS_SERVERLESS, ensureDir } = require('./utils/runtimePaths');

const authRoutes = require('./routes/authRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const complianceRoutes = require('./routes/complianceRoutes');
const hrRoutes = require('./routes/hrRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
const interviewEngine = require('./services/interviewEngine');
const aiEngineClient = require('./services/aiEngineClient');
const { CandidateAssessment } = require('./models/schemas');

ensureDir(REPORTS_DIR);
ensureDir(UPLOADS_DIR);

const app = express();

app.use(cors({
  origin: true,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'X-HR-Token', 'X-Candidate-Token'],
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Ensure MongoDB connection is initialized lazily across Vercel serverless cold starts
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.warn('[Server] Lazy DB init notice:', err.message);
  }
  next();
});

// Serve static reports & uploads locally; explicit route handles Vercel serverless
if (!IS_SERVERLESS) {
  app.use('/reports', express.static(REPORTS_DIR));
  app.use('/uploads', express.static(UPLOADS_DIR));
}

app.get('/reports/:filename', (req, res) => {
  const safeFilename = path.basename(req.params.filename);
  const filePath = path.join(REPORTS_DIR, safeFilename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Report PDF not found.' });
  }
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);
  return res.sendFile(filePath);
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api', assessmentRoutes);

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'OMNI-CHECK Backend Server',
    runtime: IS_SERVERLESS ? 'vercel-fluid-serverless' : 'node-server',
    database: isMongoConnected() ? 'mongodb' : 'local-json-fallback',
    aiEngineConfigured: Boolean(process.env.AI_ENGINE_URL),
    health: '/health',
    api: '/api',
    websocket: IS_SERVERLESS ? 'rest-fallback (/api/hr/candidates/:id/message)' : '/ws',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', async (req, res) => {
  if (req.query.probe === 'ai') {
    await aiEngineClient.checkHealth(true);
  }
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    runtime: IS_SERVERLESS ? 'vercel-fluid-serverless' : 'node-server',
    database: isMongoConnected() ? 'mongodb' : 'local-json-fallback',
    aiEngine: aiEngineClient.getStatusSnapshot(),
    framework: 'OMNI-CHECK Universal MERN + AI Kernel',
    timestamp: new Date().toISOString()
  });
});

// Explicit Express error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// --- STANDALONE HTTP + WEBSOCKET SERVER (Local Dev / Docker / VPS) ---
if (!IS_SERVERLESS && require.main === module) {
  const { WebSocketServer } = require('ws');
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', async (ws, req) => {
    await connectDB();

    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const candidateId = url.searchParams.get('candidateId');

    console.log(`[WS] Client connected for candidate: ${candidateId}`);

    if (!candidateId) {
      ws.send(JSON.stringify({ type: 'error', content: 'candidateId query parameter required' }));
      return;
    }

    const candidate = await CandidateAssessment.findById(candidateId);
    if (!candidate) {
      ws.send(JSON.stringify({ type: 'error', content: 'Candidate not found' }));
      return;
    }

    const welcomeText = `Hello ${candidate.employeeName}. I am your OMNI-CHECK AI Senior Technical Interviewer for the ${candidate.jobRoleTitle} role. Let us begin with your career background and flagship projects.`;
    ws.send(JSON.stringify({ type: 'text', content: welcomeText, turn: 1 }));

    ws.on('message', async (messageRaw) => {
      try {
        const data = JSON.parse(messageRaw.toString());

        if (data.type === 'proctor_alert') {
          await interviewEngine.logProctorAlert(candidateId, {
            category: data.category || 'PROCTOR_FLAG',
            description: data.content || 'Potential integrity event detected',
            riskWeight: data.riskWeight || 5
          });
          return;
        }

        if (data.type === 'candidate_response') {
          const rawText = data.content || '';
          const cleanedText = await interviewEngine.cleanTranscript({ rawText, candidate });
          ws.send(JSON.stringify({ type: 'user_text', content: cleanedText }));

          const history = candidate.chatHistory || [];
          history.push({ role: 'user', content: cleanedText, timestamp: new Date() });
          const turnCount = history.filter(m => m.role === 'user').length;

          const nextQ = await interviewEngine.getNextQuestion({
            candidate,
            chatHistory: history,
            currentTurn: turnCount + 1
          });

          history.push({ role: 'assistant', content: nextQ.question, timestamp: new Date() });

          await CandidateAssessment.findByIdAndUpdate(candidateId, {
            chatHistory: history,
            status: turnCount >= 15 ? 'Completed' : 'In Progress'
          });

          ws.send(JSON.stringify({
            type: 'text',
            content: nextQ.question,
            milestone: nextQ.milestone,
            turn: turnCount + 1,
            isHoneypot: nextQ.isHoneypot
          }));

          if (turnCount >= 15 || rawText.toLowerCase().includes('end interview') || rawText.toLowerCase().includes('stop interview')) {
            ws.send(JSON.stringify({
              type: 'interview_completed',
              content: `Thank you for your time, ${candidate.employeeName}. This concludes our interview. Generating your comprehensive evaluation report now.`
            }));

            interviewEngine.evaluateCandidate(candidateId)
              .then(evaluated => {
                ws.send(JSON.stringify({ type: 'evaluation_ready', report: evaluated }));
              })
              .catch(err => {
                console.error('[WS Evaluation Error]', err.message);
              });
          }
        }
      } catch (e) {
        console.error('[WS Message Error]', e.message);
        ws.send(JSON.stringify({ type: 'error', content: 'Error processing message: ' + e.message }));
      }
    });

    ws.on('close', () => {
      console.log(`[WS] Connection closed for candidate: ${candidateId}`);
    });
  });

  const PORT = process.env.PORT || 5000;
  connectDB().then(() => {
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`====================================================`);
      console.log(`OMNI-CHECK MERN + AI Unified Server Running`);
      console.log(`HTTP & REST APIs: http://localhost:${PORT}`);
      console.log(`WebSocket Server: ws://localhost:${PORT}/ws`);
      console.log(`Uploads & Reports: http://localhost:${PORT}/reports`);
      console.log(`====================================================`);
    });
  });
}

// Export the Express app directly (callable (req, res) handler for Vercel Node.js Functions)
module.exports = app;
module.exports.app = app;
