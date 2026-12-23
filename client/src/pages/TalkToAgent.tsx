import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import type { MoodName } from '../components/robot/expressions';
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

interface AgentReply {
  confident: boolean;
  replyText: string;
  islSigns: string[];
  isPlaceholderVideo: boolean;
}

interface ChatTurn {
  sender: 'user' | 'agent';
  text: string;
  islSigns?: string[];
  confident?: boolean;
}

export function TalkToAgent() {
  const [signs, setSigns] = useState<SignRecord[]>([]);
  const [supportedTopics, setSupportedTopics] = useState<string[]>([]);
  const [camReady, setCamReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [chat, setChat] = useState<ChatTurn[]>([
    {
      sender: 'agent',
      text: 'Hello! Sign a word or type below. I reply only from my fixed list of supported phrases.',
      islSigns: ['HELLO'],
      confident: true,
    },
  ]);
  const [robotMood, setRobotMood] = useState<MoodName>('hello');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<VisionDetector | null>(null);
  const capRef = useRef(false);
  const bufRef = useRef<TemplateFrame[]>([]);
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
    apiFetch<{ phrases: { keywords: string[] }[] }>('/api/agent/phrases')
      .then((d) => setSupportedTopics(d.phrases.map((p) => p.keywords[0])))
      .catch(() => {});
  }, []);

  async function enableCam() {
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
        const hands = hRes.landmarks ?? [];
        if (hands.length > 0) drawLiveHands(ctx, hands, c.width, c.height);

        if (capRef.current) {
          bufRef.current.push({
            t: now,
            hands: normaliseHandsToShoulders(hands, shouldersRef.current),
          });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [camReady]);

  function handleSignCapture() {
    if (capturing) return;
    setCapturing(true);
    setPendingConfirm(null);
    setRobotMood('scanning');
    bufRef.current = [];
    capRef.current = true;

    setTimeout(() => {
      capRef.current = false;
      setCapturing(false);
      const match = recogniseBestSign(bufRef.current, signs);
      if (match) {
        setPendingConfirm(match.sign.word);
        setRobotMood('curious');
      } else {
        setPendingConfirm(null);
        setRobotMood('confused');
        setChat((c) => [
          ...c,
          {
            sender: 'agent',
            text: "I couldn't recognise that sign clearly. Please try again or type your word below.",
            confident: false,
          },
        ]);
      }
    }, 1500);
  }

  async function sendConfirmed(input: string) {
    setPendingConfirm(null);
    setChat((c) => [...c, { sender: 'user', text: input }]);
    setRobotMood('thinking');

    const reply = await apiFetch<AgentReply>('/api/agent/reply', {
      method: 'POST',
      body: JSON.stringify({ confirmedInput: input }),
    });

    setRobotMood(reply.confident ? 'cheer' : 'confused');
    setChat((c) => [
      ...c,
      {
        sender: 'agent',
        text: reply.replyText,
        islSigns: reply.islSigns,
        confident: reply.confident,
      },
    ]);
  }

  async function handleTextSubmit(e: FormEvent) {
    e.preventDefault();
    if (!textInput.trim()) return;
    const val = textInput.trim();
    setTextInput('');
    await sendConfirmed(val);
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-6">
      <Starfield />
      <div className="relative z-10 max-w-6xl mx-auto space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#FFDD76]">
              Talk to Agent
            </h1>
            <p className="text-xs text-[#EABCA6]">
              Fixed-phrase agent · Supported topics: {supportedTopics.join(', ')}
            </p>
          </div>
          <Link to="/galaxy">
            <Button size="sm" variant="panel">Back to Galaxy</Button>
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Robot + Camera */}
          <Card className="lg:col-span-5 space-y-4">
            <div className="h-48 bg-[#0E1230] rounded-xl overflow-hidden border border-[#2B346F]">
              <Suspense fallback={<LoadingScreen label="Robot..." />}>
                <RobotScene mood={robotMood} />
              </Suspense>
            </div>

            {!camReady ? (
              <Button variant="visor" className="w-full" onClick={enableCam}>
                Enable Camera to Sign
              </Button>
            ) : (
              <div className="space-y-3">
                <div className="relative aspect-[4/3] bg-[#070919] rounded-xl overflow-hidden border border-[#2B346F]">
                  <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
                  <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
                </div>
                <Button
                  variant="visor"
                  className="w-full"
                  disabled={capturing}
                  onClick={handleSignCapture}
                >
                  {capturing ? 'Watching Sign (1.5s)...' : 'Sign a Word (1.5s)'}
                </Button>
              </div>
            )}

            {pendingConfirm && (
              <div className="bg-[#0E1230] border-2 border-[#FFDD76] rounded-xl p-3 space-y-2">
                <div className="text-xs text-[#EABCA6] font-bold">
                  Confirm recognised sign:
                </div>
                <div className="font-display font-extrabold text-xl text-[#FFDD76]">
                  {pendingConfirm}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="aurora" onClick={() => sendConfirmed(pendingConfirm)}>
                    Confirm &amp; Send
                  </Button>
                  <Button size="sm" variant="panel" onClick={() => setPendingConfirm(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Right: Conversation + Text Input */}
          <Card className="lg:col-span-7 flex flex-col gap-4">
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {chat.map((turn, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-xl border-2 ${
                    turn.sender === 'user'
                      ? 'bg-[#252D63] border-[#EABCA6] ml-8'
                      : 'bg-[#0E1230] border-[#4FD1B5] mr-8'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase text-[#EABCA6] mb-1">
                    {turn.sender === 'user' ? 'You' : 'Robot Agent'}
                  </div>
                  <p className="text-sm font-bold text-[#F8F8FA]">{turn.text}</p>
                  {turn.islSigns && turn.islSigns.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-[#2B346F] flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#3A291A] text-[#FFDD76]">
                        Placeholder Signer Reply
                      </span>
                      {turn.islSigns.map((s, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-bold px-2 py-0.5 rounded bg-[#1A2048] text-[#4FD1B5]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleTextSubmit} className="flex gap-2 pt-2 border-t border-[#2B346F]">
              <input
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type a message anytime (e.g. hello, water, help)..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] text-[#F8F8FA]"
              />
              <Button type="submit" variant="visor">Send</Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
