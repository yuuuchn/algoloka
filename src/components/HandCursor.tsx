import React, { useEffect, useRef, useState } from 'react';
import { CameraOff, Hand, Loader2, RefreshCw } from 'lucide-react';

interface HandCursorProps {
  enabled: boolean;
  onDisable: () => void;
  onStatusMessage?: (msg: string) => void;
}

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

function formatSensorError(err: unknown): string {
  const e = err as { name?: string; message?: string } | null;
  const name = e?.name || '';
  const msg = (e?.message || '').toLowerCase();

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || msg.includes('permission')) {
    return 'Izin kamera ditolak. Klik ikon gembok/kamera di bilah alamat browser lalu pilih "Izinkan", kemudian tekan Coba Lagi.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Kamera tidak ditemukan pada perangkat ini. Pastikan webcam terpasang atau aktif.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi kamera lain lalu coba lagi.';
  }
  if (name === 'SecurityError' || msg.includes('secure context') || msg.includes('permissions policy')) {
    return 'Akses kamera diblokir oleh kebijakan browser/preview. Coba muat ulang halaman atau buka tautan aplikasi di tab baru.';
  }
  return 'Model sensor tangan gagal dimuat (periksa koneksi internet). Tekan Coba Lagi atau lanjut gunakan mouse/sentuh.';
}

/**
 * Opt-in MediaPipe Hand Tracking cursor (default OFF).
 * Dynamically imports @mediapipe/tasks-vision@1.5.0 with GPU→CPU fallback.
 * Index fingertip (landmark 8) moves the pointer; thumb-index pinch (4 & 8) clicks.
 */
export const HandCursor: React.FC<HandCursorProps> = ({
  enabled,
  onDisable,
  onStatusMessage,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastTsRef = useRef(0);
  const lastPinchRef = useRef(0);
  const smoothedPosRef = useRef({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  });
  const landmarkerRef = useRef<{
    close?: () => void;
    detectForVideo: (
      v: HTMLVideoElement,
      t: number
    ) => { landmarks?: Array<Array<{ x: number; y: number }>> };
  } | null>(null);

  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [pinching, setPinching] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Menyiapkan kamera...');
  const [errorMsg, setErrorMsg] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setErrorMsg('');
      setHandDetected(false);
      setPinching(false);
      setCursorPos({ x: -100, y: -100 });
      return;
    }

    let cancelled = false;

    const cleanup = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (landmarkerRef.current?.close) {
        try {
          landmarkerRef.current.close();
        } catch {
          // Ignore close errors
        }
        landmarkerRef.current = null;
      }
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    };

    const startSensor = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setErrorMsg('Browser ini tidak mendukung akses kamera untuk sensor tangan.');
        return;
      }

      setLoading(true);
      setLoadingText('Meminta izin kamera...');
      setErrorMsg('');
      setHandDetected(false);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        setLoadingText('Memuat model sensor...');
        const vision = await import('@mediapipe/tasks-vision');
        const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

        let handLandmarker: typeof landmarkerRef.current = null;
        try {
          handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath: HAND_MODEL_URL,
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.45,
            minHandPresenceConfidence: 0.45,
            minTrackingConfidence: 0.45,
          });
        } catch {
          // Fallback to CPU when WebGL/GPU delegate is unavailable on device/mobile
          handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath: HAND_MODEL_URL,
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.45,
            minHandPresenceConfidence: 0.45,
            minTrackingConfidence: 0.45,
          });
        }

        if (cancelled) {
          handLandmarker?.close?.();
          cleanup();
          return;
        }

        landmarkerRef.current = handLandmarker;
        setLoading(false);
        onStatusMessage?.('Sensor tangan aktif! Arahkan telunjuk untuk gerak, cubit untuk klik.');

        let lastVideoTime = -1;
        const detectLoop = () => {
          if (cancelled || !videoRef.current || !landmarkerRef.current) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;

          if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const nowTs = Math.max(performance.now(), lastTsRef.current + 1);
            lastTsRef.current = nowTs;

            try {
              const result = landmarkerRef.current.detectForVideo(video, nowTs);
              const hand = result.landmarks?.[0];

              if (canvas) {
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.clearRect(0, 0, canvas.width, canvas.height);
                  if (hand && hand[8] && hand[4]) {
                    const tx = (1 - hand[4].x) * canvas.width;
                    const ty = hand[4].y * canvas.height;
                    const ix = (1 - hand[8].x) * canvas.width;
                    const iy = hand[8].y * canvas.height;

                    ctx.strokeStyle = '#38BDF8';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(tx, ty);
                    ctx.lineTo(ix, iy);
                    ctx.stroke();

                    ctx.fillStyle = '#F59E0B';
                    ctx.beginPath();
                    ctx.arc(tx, ty, 4, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = '#38BDF8';
                    ctx.beginPath();
                    ctx.arc(ix, iy, 5, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
              }

              if (hand && hand[8] && hand[4]) {
                setHandDetected(true);
                const targetX = (1 - hand[8].x) * window.innerWidth;
                const targetY = hand[8].y * window.innerHeight;
                const nextX = smoothedPosRef.current.x + (targetX - smoothedPosRef.current.x) * 0.35;
                const nextY = smoothedPosRef.current.y + (targetY - smoothedPosRef.current.y) * 0.35;
                smoothedPosRef.current = { x: nextX, y: nextY };
                setCursorPos({ x: nextX, y: nextY });

                const dx = hand[8].x - hand[4].x;
                const dy = hand[8].y - hand[4].y;
                const dist = Math.hypot(dx, dy);
                const isPinch = dist < 0.05;
                setPinching(isPinch);

                const now = Date.now();
                if (isPinch && now - lastPinchRef.current > 700) {
                  lastPinchRef.current = now;
                  const hit = document.elementFromPoint(nextX, nextY) as HTMLElement | null;
                  const clickable =
                    (hit?.closest('button, a, [role="button"], input, label, select') as HTMLElement | null) ||
                    hit;
                  if (clickable && typeof clickable.click === 'function') {
                    clickable.click();
                  }
                }
              } else {
                setHandDetected(false);
                setPinching(false);
              }
            } catch {
              // Skip transient frame errors
            }
          }
          rafRef.current = requestAnimationFrame(detectLoop);
        };
        rafRef.current = requestAnimationFrame(detectLoop);
      } catch (err) {
        console.error('HandCursor init error:', err);
        cleanup();
        setLoading(false);
        setErrorMsg(formatSensorError(err));
      }
    };

    void startSensor();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [enabled, retryCount, onStatusMessage]);

  if (!enabled) return null;

  return (
    <>
      {/* Virtual Hand Pointer */}
      {!loading && !errorMsg && handDetected && cursorPos.x >= 0 && (
        <div
          aria-hidden="true"
          className={`fixed z-[60] pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-transform duration-75 ${
            pinching
              ? 'w-8 h-8 bg-sky-500/45 border-sky-400 scale-90 shadow-[0_0_0_6px_rgba(56,189,248,0.2)]'
              : 'w-5 h-5 bg-white/75 border-[#0284C7] shadow-md'
          }`}
          style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px` }}
        />
      )}

      {/* Compact Camera Corner Box */}
      <div className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-40 w-44 sm:w-52 bg-[#0F172A] text-white rounded-xl border border-slate-700 shadow-xl overflow-hidden">
        <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-800">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
            <Hand className="w-3.5 h-3.5 text-sky-400" />
            Sensor Tangan
          </span>
          <button
            type="button"
            onClick={onDisable}
            aria-label="Matikan sensor tangan"
            className="text-[10px] font-semibold text-red-300 hover:text-red-200 cursor-pointer"
          >
            Matikan
          </button>
        </div>

        <div className="relative bg-slate-900 aspect-[4/3] flex items-center justify-center p-2">
          <video
            ref={videoRef}
            muted
            playsInline
            className={`w-full h-full object-cover rounded-lg -scale-x-100 ${
              errorMsg ? 'hidden' : 'block'
            }`}
          />
          <canvas
            ref={canvasRef}
            width={208}
            height={156}
            className={`absolute inset-2 w-[calc(100%-1rem)] h-[calc(100%-1rem)] pointer-events-none ${
              errorMsg || loading ? 'hidden' : 'block'
            }`}
          />

          {loading && (
            <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center gap-1.5 text-center p-2">
              <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
              <p className="text-[10px] text-slate-300">{loadingText}</p>
            </div>
          )}

          {errorMsg && (
            <div className="flex flex-col items-center justify-center text-center gap-2 p-2">
              <CameraOff className="w-5 h-5 text-amber-400 shrink-0" />
              <p className="text-[10px] text-slate-200 leading-snug">{errorMsg}</p>
              <button
                type="button"
                onClick={() => setRetryCount((c) => c + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Coba Lagi
              </button>
            </div>
          )}
        </div>

        {!loading && !errorMsg && (
          <div className="px-3 py-1.5 bg-slate-950/90 border-t border-slate-800 text-[10px] text-center text-slate-300">
            {pinching
              ? 'Klik terpicu!'
              : handDetected
              ? 'Tangan terdeteksi · Cubit untuk klik'
              : 'Arahkan telunjuk & jempol ke kamera'}
          </div>
        )}
      </div>
    </>
  );
};
