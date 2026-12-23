import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, getApiBase } from '../lib/api';
import { recogniseBestSign } from '../lib/vision/dtwMatcher';
import { drawLiveHands } from '../lib/vision/ghostRenderer';
import {
  extractShoulders,
  initVision,
  normaliseHandsToShoulders,
  type VisionDetector,
} from '../lib/vision/mediapipeRunner';
import type { PoseShoulders, SignRecord, TemplateFrame } from '../lib/vision/types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { Starfield } from '../components/ui/Starfield';

const RobotScene = lazy(() =>
  import('../components/robot/RobotScene').then((m) => ({ default: m.RobotScene }))
);

interface SavedRecording {
  id: string;
  shareToken: string;
  title: string;
  confirmedText: string;
  hasVideo: boolean;
}

export function SignMessage() {
  const [signs, setSigns] = useState<SignRecord[]>([]);
  const [camReady, setCamReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [voiceOn, setVoiceOn] = useState(false);

  const [tokens, setTokens] = useState<string[]>([]);
  const [reviewMode, setReviewMode] = useState(false);
  const [confirmedText, setConfirmedText] = useState('');
  const [title, setTitle] = useState('Message for Family');
  const [expiresInHours, setExpiresInHours] = useState(168);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [myRecordings, setMyRecordings] = useState<SavedRecording[]>([]);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectorRef = useRef<VisionDetector | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const recordingRef = useRef(false);
  const segmentRef = useRef<TemplateFrame[]>([]);
  const lastHandSeenRef = useRef<number>(0);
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
    apiFetch<{ recordings: SavedRecording[] }>('/api/recordings/mine')
      .then((d) => setMyRecordings(d.recordings))
      .catch(() => {});
  }, []);

  function speakWord(word: string) {
    if (!voiceOn || !('speechSynthesis' in window) || word === '[not understood]') return;
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(word));
  }

  async function enableCamera() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      detectorRef.current = await initVision();
      setCamReady(true);
    } catch (err) {
      setError(`Camera error: ${(err as Error).message}`);
    }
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

        const hands = hRes.landmarks ?? [];
        if (hands.length > 0) {
          drawLiveHands(ctx, hands, c.width, c.height);
        }

        if (recordingRef.current) {
          if (hands.length > 0) {
            lastHandSeenRef.current = now;
            segmentRef.current.push({
              t: now,
              hands: normaliseHandsToShoulders(hands, shouldersRef.current),
            });
          } else if (
            segmentRef.current.length >= 6 &&
            now - lastHandSeenRef.current > 850
          ) {
            // Pause detected: classify one sign at a time
            const seg = segmentRef.current;
            segmentRef.current = [];
            const match = recogniseBestSign(seg, signs);
            const word = match ? match.sign.word : '[not understood]';
            setTokens((prev) => [...prev, word]);
            speakWord(word);
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [camReady, signs, voiceOn]);

  async function startRecording() {
    if (!streamRef.current) return;
    setError(null);
    setShareUrl(null);
    setTokens([]);
    setReviewMode(false);
    setVideoBlob(null);

    for (let s = 3; s >= 1; s--) {
      setCountdown(s);
      await new Promise((r) => setTimeout(r, 700));
    }
    setCountdown(null);

    chunksRef.current = [];
    const mr = new MediaRecorder(streamRef.current);
    mr.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    mr.onstop = () => {
      setVideoBlob(new Blob(chunksRef.current, { type: mr.mimeType || 'video/webm' }));
    };
    mediaRecorderRef.current = mr;
    mr.start();

    segmentRef.current = [];
    lastHandSeenRef.current = performance.now();
    recordingRef.current = true;
    setRecording(true);
  }

  function stopRecording() {
    recordingRef.current = false;
    setRecording(false);
    mediaRecorderRef.current?.stop();

    let finalTokens = [...tokens];
    if (segmentRef.current.length >= 6) {
      const match = recogniseBestSign(segmentRef.current, signs);
      finalTokens.push(match ? match.sign.word : '[not understood]');
      segmentRef.current = [];
    }
    setTokens(finalTokens);
    setConfirmedText(finalTokens.join(' '));
    setReviewMode(true);
  }

  async function handleSaveAndShare() {
    if (!confirmedText.trim()) {
      setError('Please review or type your message text before sharing.');
      return;
    }
    setError(null);
    const form = new FormData();
    form.append('title', title);
    form.append('confirmedText', confirmedText.trim());
    form.append('expiresInHours', String(expiresInHours));
    if (videoBlob) {
      form.append('video', videoBlob, 'signed-message.webm');
    }

    try {
      const res = await fetch(`${getApiBase()}/api/recordings`, {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save message');

      const link = `${window.location.origin}/m/${data.recording.shareToken}`;
      setShareUrl(link);
      setMyRecordings((prev) => [data.recording, ...prev]);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/recordings/${id}`, { method: 'DELETE' });
    setMyRecordings((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] overflow-x-clip">
      <Starfield />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-6 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#FFDD76]">
              Sign a Message
            </h1>
            <p className="text-xs text-[#EABCA6]">
              Pause briefly between signs (recognises one sign at a time). You can always type or edit before sending.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="panel"
              active={voiceOn}
              onClick={() => setVoiceOn((v) => !v)}
            >
              Voice: {voiceOn ? 'ON' : 'OFF'}
            </Button>
            <Link to="/galaxy">
              <Button size="sm" variant="panel">Back to Galaxy</Button>
            </Link>
          </div>
        </header>

        <div className="bg-[#3A291A] border-2 border-[#EABCA6] rounded-xl px-4 py-2.5 text-xs font-bold text-[#FFDD76]">
          Disclaimer: Interpretation covers only listed signs, recognises one sign per pause (not continuous translation), and may be wrong. Not for medical or emergency use.
        </div>

        {/* Desktop: Robot left (lg:order-1), Camera right (lg:order-2). Mobile: Camera top (order-1), Robot bottom (order-2). */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Camera Column */}
          <Card className="order-1 lg:order-2 lg:col-span-7 space-y-4">
            {!camReady ? (
              <div className="text-center py-10 space-y-4">
                <p className="text-sm text-[#F8F8FA]/85">
                  Turn on your camera to record a signed message, or type your message directly below.
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button variant="visor" onClick={enableCamera}>
                    Enable Camera
                  </Button>
                  <Button variant="panel" onClick={() => setReviewMode(true)}>
                    Type Message Instead
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="relative aspect-[4/3] bg-[#070919] rounded-2xl overflow-hidden border-2 border-[#2B346F]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="absolute inset-0 w-full h-full object-cover -scale-x-100"
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full object-cover -scale-x-100"
                  />
                  {countdown !== null && (
                    <div className="absolute inset-0 grid place-items-center bg-[#0E1230]/60 font-display font-extrabold text-7xl text-[#FFDD76]">
                      {countdown}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 justify-center">
                  {!recording ? (
                    <Button variant="visor" onClick={startRecording}>
                      Start Recording (3-2-1)
                    </Button>
                  ) : (
                    <Button variant="mars" onClick={stopRecording}>
                      Stop &amp; Review
                    </Button>
                  )}
                </div>
              </>
            )}
          </Card>

          {/* Robot + Speech Bubble Column */}
          <Card className="order-2 lg:order-1 lg:col-span-5 space-y-4">
            <div className="h-60 bg-[#0E1230] rounded-xl overflow-hidden border border-[#2B346F]">
              <Suspense fallback={<LoadingScreen label="Robot..." />}>
                <RobotScene mood={recording ? 'listening' : 'idle'} />
              </Suspense>
            </div>

            <div className="bg-[#0E1230] border-2 border-[#FFDD76] rounded-xl p-4 min-h-[90px]">
              <div className="text-[11px] font-bold uppercase text-[#EABCA6] mb-1">
                Robot Live Captions
              </div>
              <p className="text-base font-bold text-[#F8F8FA]">
                {tokens.length > 0
                  ? tokens.join(' · ')
                  : 'Waiting for your signs (pause briefly after each sign)...'}
              </p>
            </div>
          </Card>
        </div>

        {/* Mandatory Review, Edit & Confirm */}
        {reviewMode && (
          <Card className="border-[#4FD1B5] space-y-4">
            <h2 className="font-display font-bold text-xl text-[#4FD1B5]">
              Review, Edit &amp; Confirm Message
            </h2>
            <p className="text-xs text-[#F8F8FA]/75">
              Please check and fix any words (including any &ldquo;[not understood]&rdquo; parts) before creating a share link.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Message title"
                className="px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F]"
              />
              <select
                value={expiresInHours}
                onChange={(e) => setExpiresInHours(Number(e.target.value))}
                className="px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F]"
              >
                <option value={24}>Link expires in 24 hours</option>
                <option value={168}>Link expires in 7 days</option>
                <option value={720}>Link expires in 30 days</option>
              </select>
            </div>

            <textarea
              rows={3}
              value={confirmedText}
              onChange={(e) => setConfirmedText(e.target.value)}
              placeholder="Confirm or type your exact message..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] text-[#F8F8FA]"
            />

            {error && <p className="text-sm font-bold text-[#FF7A66]">{error}</p>}

            <Button variant="aurora" size="lg" onClick={handleSaveAndShare}>
              Confirm &amp; Create Private Share Link
            </Button>

            {shareUrl && (
              <div className="bg-[#0E1230] border-2 border-[#FFDD76] rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-[#FFDD76]">
                  Private Share Link Ready (No account needed for your relative):
                </div>
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-bold text-[#4FD1B5] break-all underline"
                >
                  {shareUrl}
                </a>
              </div>
            )}
          </Card>
        )}

        {/* Saved Messages */}
        {myRecordings.length > 0 && (
          <Card className="space-y-3">
            <h2 className="font-display font-bold text-lg text-[#F8F8FA]">
              Your Shared Messages
            </h2>
            {myRecordings.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 bg-[#0E1230] border border-[#2B346F] rounded-xl p-3"
              >
                <div>
                  <div className="font-bold text-sm text-[#FFDD76]">{r.title}</div>
                  <div className="text-xs text-[#F8F8FA]/80">{r.confirmedText}</div>
                </div>
                <div className="flex gap-2">
                  <Link to={`/m/${r.shareToken}`}>
                    <Button size="sm" variant="panel">Open</Button>
                  </Link>
                  <Button size="sm" variant="mars" onClick={() => handleDelete(r.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
