import React, { useCallback, useEffect, useRef, useState } from 'react';
import { logCandidateProctorEvent } from '../../services/api';
import { Video, VideoOff, ShieldCheck, AlertTriangle, Maximize2, Minimize2 } from 'lucide-react';

export default function ProctoringMonitorBar({ inviteId = '', active = true }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const lastEventAtRef = useRef({});
  const enteredFullscreenRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(
    () => typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia
  );
  const [integrityScore, setIntegrityScore] = useState(100);
  const [alerts, setAlerts] = useState([]);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [warningToast, setWarningToast] = useState('');

  const recordViolation = useCallback(
    (category, description, riskWeight = 6) => {
      const now = Date.now();
      const prev = lastEventAtRef.current[category] || 0;
      if (now - prev < 3500) return; // debounce rapid double events
      lastEventAtRef.current[category] = now;

      const entry = {
        category,
        description,
        riskWeight,
        time: new Date().toLocaleTimeString(),
      };

      setAlerts((curr) => [entry, ...curr].slice(0, 10));
      setIntegrityScore((curr) => Math.max(0, curr - riskWeight));
      setWarningToast(description);
      setTimeout(() => setWarningToast(''), 4000);

      if (inviteId) {
        logCandidateProctorEvent(inviteId, { category, description, riskWeight })
          .then((res) => {
            if (typeof res.data?.integrityScore === 'number') {
              setIntegrityScore(res.data.integrityScore);
            }
          })
          .catch(() => {});
      }
    },
    [inviteId]
  );

  // Initialize live webcam proctoring stream
  useEffect(() => {
    if (!active) return undefined;
    let mounted = true;

    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((stream) => {
          if (!mounted) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          setCameraActive(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(() => {
          if (mounted) {
            setCameraActive(false);
            setCameraError(true);
          }
        });
    }

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [active]);

  // Deterministically bind stream once <video> mounts after cameraActive flips true
  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraActive]);

  // Attach live Tab Switch, Window Blur, Copy/Paste, and Fullscreen listeners
  useEffect(() => {
    if (!active) return undefined;

    const handleVisibility = () => {
      if (document.hidden) {
        recordViolation('TAB_SWITCH', 'Tab switch or window minimized detected during proctored test.', 8);
      }
    };

    const handleBlur = () => {
      recordViolation('WINDOW_BLUR', 'Browser window lost focus during active assessment.', 5);
    };

    const handleCopy = () => {
      recordViolation('COPY_ATTEMPT', 'Clipboard copy attempt logged by proctoring monitor.', 6);
    };

    const handlePaste = () => {
      recordViolation('PASTE_ATTEMPT', 'Clipboard paste attempt logged by proctoring monitor.', 8);
    };

    const handleFullscreenChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (fs) {
        enteredFullscreenRef.current = true;
      } else if (enteredFullscreenRef.current) {
        recordViolation('FULLSCREEN_EXIT', 'Exited fullscreen proctoring mode.', 5);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [active, recordViolation]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browser fullscreen refusal
    }
  };

  if (!active) return null;

  const statusTone =
    integrityScore >= 85
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : integrityScore >= 60
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';

  return (
    <div className="space-y-2.5">
      {warningToast && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs font-semibold text-rose-800 animate-fadeIn">
          <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>Proctoring Notice: {warningToast}</span>
        </div>
      )}

      <div className="card p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Compact Live Webcam Tile */}
          <div className="w-24 h-16 rounded-xl bg-[#F4F1EA] border border-[#E7E4DC] overflow-hidden relative flex items-center justify-center shrink-0">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center">
                {cameraError ? (
                  <VideoOff className="h-4 w-4 text-amber-600 mx-auto" />
                ) : (
                  <Video className="h-4 w-4 text-stone-400 mx-auto" />
                )}
              </div>
            )}
            <span
              className={`absolute top-1 left-1 h-2 w-2 rounded-full ${
                cameraActive ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'
              }`}
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                REAL-TIME PROCTORING ACTIVE
              </span>
              <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusTone}`}>
                INTEGRITY: {integrityScore}%
              </span>
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5 truncate">
              {cameraActive
                ? 'Webcam stream active • Tab focus & clipboard monitored'
                : 'Tab focus & clipboard monitored • Allow webcam for video proctoring'}
              {alerts.length > 0 ? ` • ${alerts.length} flag${alerts.length === 1 ? '' : 's'}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="btn-secondary px-3 py-2 text-xs shrink-0 self-start sm:self-center"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Exit Fullscreen</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5 text-emerald-700" />
              <span>Fullscreen Proctor</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
