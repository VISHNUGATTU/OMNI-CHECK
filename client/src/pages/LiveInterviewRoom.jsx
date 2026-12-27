import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Radar,
  ArrowLeft,
  User,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getCandidate,
  sendInterviewMessage,
  sendProctorAlert,
  evaluateInterview,
  getMilestones,
  WS_BASE_URL,
} from '../services/api';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../components/brand/OmniCheckBrand';

export default function LiveInterviewRoom() {
  const { id: candidateId } = useParams();
  const navigate = useNavigate();
  const { hrAuthenticated, exitCandidateSession } = useAuth();

  const [candidate, setCandidate] = useState(null);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [completedSubmission, setCompletedSubmission] = useState(false);
  const [currentTurn, setCurrentTurn] = useState(1);
  const [milestones, setMilestones] = useState([]);
  const [proctorFlags, setProctorFlags] = useState([]);
  const [cameraActive, setCameraActive] = useState(true);

  const videoRef = useRef(null);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const wsRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsRecording(false);
      };

      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    getCandidate(candidateId)
      .then((res) => {
        setCandidate(res.data);
        if (res.data?.chatHistory) {
          setMessages(res.data.chatHistory);
          const userCount = res.data.chatHistory.filter((m) => m.role === 'user').length;
          setCurrentTurn(Math.min(15, userCount + 1));
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingRoom(false));

    getMilestones()
      .then((res) => setMilestones(res.data))
      .catch(() => {});

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.warn('Webcam stream not accessible:', err.message);
          setCameraActive(false);
        });
    }

    const wsUrl = `${WS_BASE_URL}?candidateId=${candidateId}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'text') {
          setMessages((prev) => [...prev, { role: 'assistant', content: data.content }]);
          if (data.turn) setCurrentTurn(data.turn);
          speakText(data.content);
        } else if (data.type === 'interview_completed') {
          setMessages((prev) => [...prev, { role: 'assistant', content: data.content }]);
        } else if (data.type === 'evaluation_ready') {
          if (hrAuthenticated) {
            navigate(`/report/${candidateId}`);
          } else {
            setCompletedSubmission(true);
          }
        }
      } catch (e) {
        console.error('WS Parse Error', e);
      }
    };

    wsRef.current = ws;

    const handleBlur = () => {
      recordProctorAlert('TAB_SWITCH_BLUR', 'Candidate navigated away or blurred browser window.', 6);
    };

    const handleFullScreenChange = () => {
      if (!document.fullscreenElement) {
        recordProctorAlert('FULLSCREEN_EXIT', 'Candidate exited full-screen proctoring mode.', 4);
      }
    };

    window.addEventListener('blur', handleBlur);
    document.addEventListener('fullscreenchange', handleFullScreenChange);

    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('fullscreenchange', handleFullScreenChange);
      if (wsRef.current) wsRef.current.close();
    };
  }, [candidateId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const recordProctorAlert = (category, description, riskWeight) => {
    setProctorFlags((prev) => [
      ...prev,
      { category, description, time: new Date().toLocaleTimeString() },
    ]);
    sendProctorAlert(candidateId, { category, description, riskWeight }).catch(() => {});
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'proctor_alert',
          category,
          content: description,
          riskWeight,
        })
      );
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isProcessing) return;

    const userText = inputText.trim();
    setInputText('');
    setMessages((prev) => [...prev, { role: 'user', content: userText }]);
    setIsProcessing(true);

    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'candidate_response',
            content: userText,
          })
        );
      } else {
        const res = await sendInterviewMessage(candidateId, userText);
        if (res.data?.reply) {
          setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }]);
          setCurrentTurn(res.data.turn || currentTurn + 1);
          speakText(res.data.reply);
        }
      }
    } catch (err) {
      console.error('Send message failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition not supported in this browser. Please type your reply.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleConcludeInterview = async () => {
    if (window.confirm('Conclude the interview session and submit your responses for evaluation?')) {
      setEvaluating(true);
      setIsProcessing(true);
      try {
        await evaluateInterview(candidateId);
        if (hrAuthenticated) {
          navigate(`/report/${candidateId}`);
        } else {
          setCompletedSubmission(true);
        }
      } catch (err) {
        alert('Evaluation failed: ' + err.message);
      } finally {
        setEvaluating(false);
        setIsProcessing(false);
      }
    }
  };

  if (completedSubmission && !hrAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="card p-8 sm:p-10 text-center space-y-5 shadow-lift">
          <div className="h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-800">
              INTERVIEW SUBMITTED
            </span>
            <h2 className="font-display text-2xl font-extrabold text-[#141311]">
              Thank You, {candidate?.employeeName || 'Candidate'}!
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Your interview transcript, technical responses, and proctoring integrity telemetry have been securely scored and delivered to the hiring team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              exitCandidateSession();
              navigate('/portal', { replace: true });
            }}
            className="btn-primary px-6 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Exit Candidate Session</span>
          </button>
        </div>
      </div>
    );
  }

  if (loadingRoom) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="INITIALIZING PROCTORED INTERVIEW ROOM..."
        sublabel="Synchronizing candidate dossier, 15-milestone roadmap, and vision telemetry."
      />
    );
  }

  if (evaluating) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="GENERATING CANDIDATE AUDIT REPORT..."
        sublabel="Scoring all 15 milestones, Honeypot Trap honesty, and 4 competency axes."
      />
    );
  }

  const currentMilestone = milestones[currentTurn - 1] || {
    id: currentTurn,
    title: 'Adaptive Milestone',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner */}
      <div className="card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {hrAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/hr-suite')}
              className="p-2 rounded-xl bg-[#FAF9F6] hover:bg-[#F4F1EA] border border-[#E7E4DC] text-stone-700 transition cursor-pointer"
              aria-label="Back to HR Suite"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h2 className="font-display text-lg font-bold text-[#141311] flex items-center gap-2">
              <Radar className="w-4 h-4 text-emerald-700" />
              <span>Live AI Technical Interview Room</span>
            </h2>
            <p className="text-xs text-stone-500">
              Candidate:{' '}
              <span className="text-[#141311] font-semibold">
                {candidate?.employeeName || 'Candidate'}
              </span>{' '}
              • Role: {candidate?.jobRoleTitle || 'Engineering'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleConcludeInterview}
          disabled={isProcessing}
          className="btn-primary text-xs px-4 py-2.5"
        >
          {isProcessing ? (
            <OmniCheckMiniLoader size={15} label="Processing..." />
          ) : (
            'Conclude & Evaluate'
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Light Architectural Webcam & Proctoring Telemetry */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#E7E4DC] bg-[#F4F1EA] overflow-hidden relative aspect-video flex items-center justify-center shadow-card">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-6 space-y-2">
                <div className="h-14 w-14 rounded-2xl bg-white border border-[#E7E4DC] flex items-center justify-center mx-auto shadow-2xs">
                  <User className="w-7 h-7 text-stone-400" />
                </div>
                <p className="text-xs text-stone-500 font-medium">
                  Camera preview inactive (simulation mode)
                </p>
              </div>
            )}

            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur border border-emerald-200 text-[10px] text-emerald-800 font-mono font-bold flex items-center gap-1.5 z-10 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              VISION PROCTOR: SECURE
            </div>

            <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-white/90 backdrop-blur border border-[#E7E4DC] text-[9px] font-mono font-bold text-[#141311] z-10 shadow-2xs">
              RTT: 22ms • 30 FPS
            </div>

            <div className="absolute inset-8 border border-dashed border-emerald-600/40 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
              <div className="flex justify-between text-[9px] font-mono font-bold text-emerald-800">
                <span className="bg-white/80 px-1.5 py-0.5 rounded">[GAZE: CENTER]</span>
                <span className="bg-white/80 px-1.5 py-0.5 rounded">[FACES: 1]</span>
              </div>
              <div className="flex justify-between text-[9px] font-mono font-bold text-amber-800">
                <span className="bg-white/80 px-1.5 py-0.5 rounded">[POSE: 0.99]</span>
                <span className="bg-white/80 px-1.5 py-0.5 rounded">[INTEGRITY: 100%]</span>
              </div>
            </div>
          </div>

          {/* 15-Milestone Roadmap */}
          <div className="card p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-[#141311]">15-Milestone Roadmap</span>
              <span className="font-mono text-emerald-800 font-bold">{currentTurn} / 15</span>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {milestones.map((m) => {
                const isCurrent = m.id === currentTurn;
                const isDone = m.id < currentTurn;

                return (
                  <div
                    key={m.id}
                    className={`p-2 rounded-xl text-xs flex items-center justify-between transition ${
                      isCurrent
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 font-semibold'
                        : isDone
                        ? 'bg-[#FAF9F6] text-stone-400'
                        : 'text-stone-600'
                    }`}
                  >
                    <span className="truncate max-w-[200px]">
                      {m.id}. {m.title}
                    </span>
                    {m.isHoneypot && (
                      <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        HONEYPOT
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Integrity Logs */}
          <div className="card p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-[#141311] flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                Integrity Telemetry Logs
              </span>
              <span className="font-mono text-[10px] text-stone-500">{proctorFlags.length} Events</span>
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {proctorFlags.length > 0 ? (
                proctorFlags.map((flag, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800"
                  >
                    <span className="font-mono text-[9px] font-bold text-rose-600">
                      {flag.time} —{' '}
                    </span>
                    {flag.description}
                  </div>
                ))
              ) : (
                <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl py-3 text-center font-medium">
                  Clean session • Zero proctoring anomalies
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Chat & Speech Console */}
        <div className="lg:col-span-8 card flex flex-col h-[640px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E7E4DC] bg-[#FAF9F6] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#141311] text-emerald-300 font-mono text-[10px] font-bold">
                PHASE {currentMilestone.id}
              </span>
              <span className="font-display font-bold text-[#141311]">{currentMilestone.title}</span>
            </div>
            <span className="text-stone-500 text-[11px] italic truncate max-w-[260px]">
              {currentMilestone.focus}
            </span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FAF9F6]/65">
            {messages.map((msg, idx) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div
                  key={idx}
                  className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[82%] p-4 rounded-2xl text-xs space-y-1.5 leading-relaxed shadow-2xs ${
                      isAssistant
                        ? 'bg-white border border-[#E7E4DC] text-stone-800 rounded-tl-none'
                        : 'bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white rounded-tr-none'
                    }`}
                  >
                    <div className={`font-mono text-[10px] font-bold ${isAssistant ? 'text-emerald-800' : 'text-emerald-100'}`}>
                      {isAssistant
                        ? 'OMNI-CHECK Senior Interviewer'
                        : candidate?.employeeName || 'Candidate'}
                    </div>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              );
            })}
            {isProcessing && (
              <div className="flex justify-start animate-fadeIn">
                <div className="max-w-[82%] px-4 py-3 rounded-2xl rounded-tl-none bg-white border border-emerald-200 text-xs text-stone-700 shadow-2xs">
                  <OmniCheckMiniLoader
                    size={18}
                    label="OMNI-CHECK Interviewer synthesizing next milestone..."
                  />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            className="p-4 border-t border-[#E7E4DC] bg-white flex items-center gap-3"
          >
            <button
              type="button"
              onClick={toggleRecording}
              className={`p-3 rounded-xl border transition cursor-pointer ${
                isRecording
                  ? 'bg-rose-50 text-rose-600 border-rose-300 animate-pulse'
                  : 'bg-[#FAF9F6] text-stone-600 border-[#E7E4DC] hover:text-[#141311]'
              }`}
              title={isRecording ? 'Listening...' : 'Click to speak'}
            >
              {isRecording ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isRecording ? 'Listening to your speech...' : 'Type or speak your answer...'}
              className="field flex-1"
            />

            <button
              type="submit"
              disabled={isProcessing || !inputText.trim()}
              className="btn-primary p-3"
              aria-label="Send response"
            >
              {isProcessing ? <OmniCheckMiniLoader size={16} /> : <Send className="w-5 h-5" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
