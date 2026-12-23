import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { drawGhostHands, drawLiveHands, drawShoulderGuide } from '../lib/vision/ghostRenderer';
import { extractShoulders, initVision, type VisionDetector } from '../lib/vision/mediapipeRunner';
import type { PoseShoulders, SignRecord } from '../lib/vision/types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Starfield } from '../components/ui/Starfield';

export function MirrorPractice() {
  const [signs, setSigns] = useState<SignRecord[]>([]);
  const [selectedSlug, setSelectedSlug] = useState('hello');
  const [camReady, setCamReady] = useState(false);
  const [slowMo, setSlowMo] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const camCanvasRef = useRef<HTMLCanvasElement>(null);
  const guideCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<VisionDetector | null>(null);
  const shouldersRef = useRef<PoseShoulders>({
    leftShoulder: null,
    rightShoulder: null,
    midpoint: { x: 0.5, y: 0.55, z: 0 },
    width: 0.35,
  });

  useEffect(() => {
    apiFetch<{ signs: SignRecord[] }>('/api/signs')
      .then((d) => setSigns(d.signs))
      .catch(() => {});
  }, []);

  const activeSign = signs.find((s) => s.slug === selectedSlug) ?? signs[0];

  async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    streamRef.current = stream;
    detectorRef.current = await initVision();
    setCamReady(true);
  }

  useEffect(() => {
    if (!camReady || !streamRef.current || !videoRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    videoRef.current.play().catch(() => {});
  }, [camReady]);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const loop = (now: number) => {
      // Draw ghost reference on left pane
      const gc = guideCanvasRef.current;
      if (gc && activeSign && activeSign.template.length > 0) {
        const gctx = gc.getContext('2d')!;
        gctx.clearRect(0, 0, gc.width, gc.height);
        const speed = slowMo ? 0.5 : 1;
        const dur = activeSign.durationMs || 1500;
        const idx = Math.min(
          activeSign.template.length - 1,
          Math.floor((((now - start) * speed) % dur) / dur * activeSign.template.length)
        );
        drawGhostHands(
          gctx,
          activeSign.template[idx],
          { leftShoulder: null, rightShoulder: null, midpoint: { x: 0.5, y: 0.55, z: 0 }, width: 0.45 },
          gc.width,
          gc.height,
          false
        );
      }

      // Draw live camera tracking on right pane
      const v = videoRef.current;
      const cc = camCanvasRef.current;
      const d = detectorRef.current;
      if (camReady && v && cc && d && v.readyState >= 2) {
        if (cc.width !== v.videoWidth || cc.height !== v.videoHeight) {
          cc.width = v.videoWidth || 640;
          cc.height = v.videoHeight || 480;
        }
        const ctx = cc.getContext('2d')!;
        ctx.clearRect(0, 0, cc.width, cc.height);
        const hRes = d.handLandmarker.detectForVideo(v, now);
        const pRes = d.poseLandmarker.detectForVideo(v, now);
        shouldersRef.current = extractShoulders(pRes.landmarks?.[0], shouldersRef.current);
        drawShoulderGuide(ctx, shouldersRef.current, cc.width, cc.height);
        if ((hRes.landmarks ?? []).length > 0) {
          drawLiveHands(ctx, hRes.landmarks, cc.width, cc.height);
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeSign, slowMo, camReady]);

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-6">
      <Starfield />
      <div className="relative z-10 max-w-6xl mx-auto space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#FFDD76]">
            Free Mirror Practice
          </h1>
          <div className="flex gap-2">
            <select
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#1A2048] border-2 border-[#2B346F] text-sm font-bold"
            >
              {signs.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.word}
                </option>
              ))}
            </select>
            <Button size="sm" variant="panel" active={slowMo} onClick={() => setSlowMo((v) => !v)}>
              {slowMo ? '0.5x Slow' : '1x Speed'}
            </Button>
            <Link to="/galaxy">
              <Button size="sm" variant="panel">Back to Galaxy</Button>
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Reference Signer / Ghost Pane */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-lg text-[#FFDD76]">
                {activeSign?.word ?? 'Sign'}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#3A291A] text-[#FFDD76]">
                {activeSign?.isPlaceholder ? 'Placeholder Guide' : 'Verified Guide'}
              </span>
            </div>
            <div className="aspect-[4/3] bg-[#0E1230] border border-[#2B346F] rounded-xl overflow-hidden">
              <canvas ref={guideCanvasRef} width={480} height={360} className="w-full h-full" />
            </div>
            <p className="text-xs text-[#F8F8FA]/80">{activeSign?.meaning}</p>
          </Card>

          {/* User Mirror Camera */}
          <Card className="space-y-3">
            <span className="font-display font-bold text-lg text-[#4FD1B5] block">
              Your Mirror Camera
            </span>
            {!camReady ? (
              <div className="aspect-[4/3] bg-[#0E1230] border border-[#2B346F] rounded-xl flex items-center justify-center">
                <Button variant="visor" onClick={startCamera}>Enable Mirror Camera</Button>
              </div>
            ) : (
              <div className="relative aspect-[4/3] bg-[#070919] rounded-xl overflow-hidden border border-[#2B346F]">
                <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
                <canvas ref={camCanvasRef} className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
