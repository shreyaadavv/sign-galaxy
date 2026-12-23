import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { drawLiveHands, drawShoulderGuide } from '../lib/vision/ghostRenderer';
import {
  extractShoulders,
  initVision,
  normaliseHandsToShoulders,
  type VisionDetector,
} from '../lib/vision/mediapipeRunner';
import type { PoseShoulders, TemplateFrame } from '../lib/vision/types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Starfield } from '../components/ui/Starfield';

export function AddSignTemplate() {
  const { user } = useAuth();
  const [slug, setSlug] = useState('');
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [category, setCategory] = useState('greetings');
  const [handsCount, setHandsCount] = useState<1 | 2>(1);
  const [camReady, setCamReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [frames, setFrames] = useState<TemplateFrame[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<VisionDetector | null>(null);
  const recRef = useRef(false);
  const startRef = useRef(0);
  const bufferRef = useRef<TemplateFrame[]>([]);
  const shouldersRef = useRef<PoseShoulders>({
    leftShoulder: null,
    rightShoulder: null,
    midpoint: { x: 0.5, y: 0.55, z: 0 },
    width: 0.35,
  });

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0E1230] text-[#F8F8FA] flex items-center justify-center px-4">
        <Card className="max-w-md text-center space-y-4">
          <h1 className="font-display font-extrabold text-2xl text-[#FF7A66]">
            Admin Access Only
          </h1>
          <p className="text-sm text-[#F8F8FA]/80">
            Recording verified sign templates is restricted to admin accounts.
          </p>
          <Link to="/galaxy">
            <Button variant="visor">Back to Galaxy</Button>
          </Link>
        </Card>
      </div>
    );
  }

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
    if (!camReady) return;
    let raf = 0;
    const loop = (now: number) => {
      const v = videoRef.current;
      const c = canvasRef.current;
      const d = detectorRef.current;
      if (v && c && d && v.readyState >= 2) {
        if (c.width !== v.videoWidth || c.height !== v.videoHeight) {
          c.width = v.videoWidth || 640;
          c.height = v.videoHeight || 480;
        }
        const ctx = c.getContext('2d')!;
        ctx.clearRect(0, 0, c.width, c.height);

        const hRes = d.handLandmarker.detectForVideo(v, now);
        const pRes = d.poseLandmarker.detectForVideo(v, now);
        shouldersRef.current = extractShoulders(pRes.landmarks?.[0], shouldersRef.current);
        drawShoulderGuide(ctx, shouldersRef.current, c.width, c.height);
        const hands = hRes.landmarks ?? [];
        if (hands.length > 0) drawLiveHands(ctx, hands, c.width, c.height);

        if (recRef.current) {
          bufferRef.current.push({
            t: Math.round(now - startRef.current),
            hands: normaliseHandsToShoulders(hands, shouldersRef.current),
          });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [camReady]);

  function handleRecord() {
    bufferRef.current = [];
    startRef.current = performance.now();
    recRef.current = true;
    setRecording(true);
    setStatus(null);
    setTimeout(() => {
      recRef.current = false;
      setRecording(false);
      const valid = bufferRef.current.filter((f) => f.hands.length > 0);
      setFrames(valid);
      setStatus(`Captured ${valid.length} hand frames.`);
    }, 1600);
  }

  async function handleSave() {
    setStatus(null);
    try {
      await apiFetch('/api/signs', {
        method: 'POST',
        body: JSON.stringify({
          slug: slug.trim().toLowerCase(),
          word: word.trim().toUpperCase(),
          meaning: meaning.trim(),
          category,
          handsCount,
          durationMs: 1600,
          isPlaceholder: false,
          template: frames,
        }),
      });
      setStatus('Verified sign template saved to database!');
    } catch (err) {
      setStatus((err as Error).message);
    }
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-6">
      <Starfield />
      <div className="relative z-10 max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="font-display font-extrabold text-2xl text-[#FF7A66]">
            Admin: Add Verified Sign Template
          </h1>
          <Link to="/galaxy">
            <Button size="sm" variant="panel">Back to Galaxy</Button>
          </Link>
        </header>

        <Card className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            placeholder="slug (e.g. namaste)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0E1230] border-2 border-[#2B346F]"
          />
          <input
            placeholder="WORD (e.g. NAMASTE)"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0E1230] border-2 border-[#2B346F]"
          />
          <input
            placeholder="Meaning"
            value={meaning}
            onChange={(e) => setMeaning(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0E1230] border-2 border-[#2B346F]"
          />
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-[#0E1230] border-2 border-[#2B346F]"
            >
              <option value="greetings">greetings</option>
              <option value="daily">daily</option>
              <option value="people">people</option>
              <option value="emergency">emergency</option>
            </select>
            <select
              value={handsCount}
              onChange={(e) => setHandsCount(Number(e.target.value) as 1 | 2)}
              className="px-3 py-2 rounded-xl bg-[#0E1230] border-2 border-[#2B346F]"
            >
              <option value={1}>1 Hand</option>
              <option value={2}>2 Hands</option>
            </select>
          </div>
        </Card>

        {!camReady ? (
          <Button variant="visor" onClick={startCamera}>Start Admin Camera</Button>
        ) : (
          <div className="space-y-4">
            <div className="relative aspect-[4/3] max-w-xl bg-[#070919] rounded-2xl overflow-hidden border-2 border-[#2B346F]">
              <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="copper" disabled={recording} onClick={handleRecord}>
                {recording ? 'Recording (1.6s)...' : 'Record Landmarks'}
              </Button>
              <Button
                variant="aurora"
                disabled={frames.length < 5 || !slug || !word || !meaning}
                onClick={handleSave}
              >
                Save to Database
              </Button>
            </div>
            {status && <p className="text-sm font-bold text-[#4FD1B5]">{status}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
