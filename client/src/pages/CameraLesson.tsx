import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import type { MoodName } from '../components/robot/expressions';
import { evaluateAttempt } from '../lib/vision/dtwMatcher';
import { drawGhostHands, drawLiveHands, drawShoulderGuide } from '../lib/vision/ghostRenderer';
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

interface LessonMeta {
  slug: string;
  title: string;
  signSlugs: string[];
  sentenceChallenge?: {
    englishMeaning: string;
    islOrderWords: string[];
    signSlugs: string[];
  };
}

export function CameraLesson() {
  const { lessonSlug = 'lesson-1-greetings' } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState<LessonMeta | null>(null);
  const [signsMap, setSignsMap] = useState<Record<string, SignRecord>>({});
  const [wordQueue, setWordQueue] = useState<string[]>([]);
  const [queueIdx, setQueueIdx] = useState(0);
  const [inSentenceMode, setInSentenceMode] = useState(false);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [completed, setCompleted] = useState(false);

  const [camReady, setCamReady] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [slowMo, setSlowMo] = useState(false);
  const [showSignerVideo, setShowSignerVideo] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [attempting, setAttempting] = useState(false);
  const [tries, setTries] = useState(0);
  const [feedback, setFeedback] = useState<{ passed: boolean; text: string } | null>(null);
  const [robotMood, setRobotMood] = useState<MoodName>('idle');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<VisionDetector | null>(null);
  const ghostStartRef = useRef<number>(performance.now());
  const modeRef = useRef<'idle' | 'attempt'>('idle');
  const capturedRef = useRef<TemplateFrame[]>([]);
  const captureStartRef = useRef<number>(0);
  const shouldersRef = useRef<PoseShoulders>({
    leftShoulder: null,
    rightShoulder: null,
    midpoint: { x: 0.5, y: 0.55, z: 0 },
    width: 0.35,
  });

  useEffect(() => {
    Promise.all([
      apiFetch<{ planets: { lessons: LessonMeta[] }[] }>('/api/galaxy'),
      apiFetch<{ signs: SignRecord[] }>('/api/signs'),
    ])
      .then(([galaxy, signsRes]) => {
        const allLessons = galaxy.planets.flatMap((p) => p.lessons);
        const found = allLessons.find((l) => l.slug === lessonSlug) ?? allLessons[0];
        const map: Record<string, SignRecord> = {};
        for (const s of signsRes.signs) map[s.slug] = s;
        setLesson(found);
        setSignsMap(map);
        setWordQueue(found?.signSlugs ?? []);
      })
      .catch((err) => setCamError((err as Error).message));
  }, [lessonSlug]);

  const activeSignSlug = inSentenceMode
    ? lesson?.sentenceChallenge?.signSlugs[sentenceIdx]
    : wordQueue[queueIdx];
  const activeSign = activeSignSlug ? signsMap[activeSignSlug] : undefined;

  async function enableCamera() {
    setCamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      detectorRef.current = await initVision();
      setCamReady(true);
      setRobotMood('scanning');
      ghostStartRef.current = performance.now();
    } catch (err) {
      setCamError(`Camera or MediaPipe error: ${(err as Error).message}`);
    }
  }

  useEffect(() => {
    if (!camReady || !streamRef.current || !videoRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    videoRef.current.play().catch(() => {});
  }, [camReady]);

  useEffect(() => {
    if (!camReady) return;
    let rafId = 0;

    const loop = (now: number) => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const detector = detectorRef.current;
      if (video && canvas && detector && video.readyState >= 2) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
        }
        const ctx = canvas.getContext('2d')!;
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const handRes = detector.handLandmarker.detectForVideo(video, now);
        const poseRes = detector.poseLandmarker.detectForVideo(video, now);

        shouldersRef.current = extractShoulders(
          poseRes.landmarks?.[0],
          shouldersRef.current
        );
        if (shouldersRef.current.leftShoulder && shouldersRef.current.rightShoulder) {
          drawShoulderGuide(ctx, shouldersRef.current, w, h);
        }

        if (activeSign && activeSign.template.length > 0) {
          const speed = slowMo ? 0.5 : 1;
          const elapsed = (now - ghostStartRef.current) * speed;
          const dur = activeSign.durationMs || 1500;
          const idx = Math.min(
            activeSign.template.length - 1,
            Math.floor(((elapsed % dur) / dur) * activeSign.template.length)
          );
          drawGhostHands(
            ctx,
            activeSign.template[idx],
            shouldersRef.current,
            w,
            h,
            modeRef.current === 'attempt'
          );
        }

        const liveHands = handRes.landmarks ?? [];
        if (liveHands.length > 0) {
          drawLiveHands(ctx, liveHands, w, h);
        }

        if (modeRef.current === 'attempt') {
          capturedRef.current.push({
            t: now - captureStartRef.current,
            hands: normaliseHandsToShoulders(liveHands, shouldersRef.current),
          });
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [camReady, activeSign, slowMo]);

  async function handleYourTurn() {
    if (!activeSign || attempting) return;
    setFeedback(null);
    setAttempting(true);
    setRobotMood('listening');

    for (let s = 3; s >= 1; s--) {
      setCountdown(s);
      await new Promise((r) => setTimeout(r, 700));
    }
    setCountdown(null);

    capturedRef.current = [];
    captureStartRef.current = performance.now();
    ghostStartRef.current = performance.now();
    modeRef.current = 'attempt';

    const dur = Math.max(activeSign.durationMs + 350, 1700);
    setTimeout(async () => {
      modeRef.current = 'idle';
      setAttempting(false);

      const res = evaluateAttempt(capturedRef.current, activeSign.template);
      if (res.passed) {
        setRobotMood('cheer');
        setFeedback({ passed: true, text: `Pass! (${res.score}%) — ${res.feedback}` });
        setTries(0);

        if (inSentenceMode && lesson?.sentenceChallenge) {
          const nextS = sentenceIdx + 1;
          if (nextS >= lesson.sentenceChallenge.signSlugs.length) {
            setRobotMood('superstar');
            await apiFetch('/api/galaxy/complete-lesson', {
              method: 'POST',
              body: JSON.stringify({
                lessonSlug: lesson.slug,
                xpEarned: 40,
                practisedSigns: lesson.signSlugs,
              }),
            }).catch(() => {});
            setCompleted(true);
          } else {
            setSentenceIdx(nextS);
          }
        } else {
          const nextQ = queueIdx + 1;
          if (nextQ >= wordQueue.length) {
            if (lesson?.sentenceChallenge) {
              setInSentenceMode(true);
              setSentenceIdx(0);
            } else {
              setCompleted(true);
            }
          } else {
            setQueueIdx(nextQ);
          }
        }
      } else {
        setTries((t) => t + 1);
        setRobotMood('encourage');
        setFeedback({ passed: false, text: `Not yet (${res.score}%) — ${res.feedback}` });
      }
    }, dur);
  }

  function handleSkipForNow() {
    if (!activeSignSlug || inSentenceMode) return;
    setWordQueue((q) => [...q, activeSignSlug]);
    setQueueIdx((i) => i + 1);
    setTries(0);
    setFeedback(null);
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] overflow-x-clip">
      <Starfield />

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-5 space-y-5">
        <header className="flex items-center justify-between gap-3">
          <Link to="/galaxy">
            <Button size="sm" variant="panel">Back to Galaxy</Button>
          </Link>
          <span className="font-display font-bold text-sm sm:text-base text-[#FFDD76]">
            {lesson?.title ?? 'Camera Lesson'}
          </span>
          <span className="text-xs font-bold text-[#4FD1B5]">On-Device Privacy</span>
        </header>

        {activeSign?.isPlaceholder && (
          <div className="bg-[#3A291A] border-2 border-[#EABCA6] rounded-xl px-4 py-2 text-center text-xs font-bold text-[#FFDD76]">
            PLACEHOLDER TEMPLATE — NOT REAL ISL. Admins can record verified templates at /admin/add-sign.
          </div>
        )}

        {completed ? (
          <Card className="text-center space-y-5 py-8">
            <div className="h-52 w-52 mx-auto rounded-2xl overflow-hidden bg-[#0E1230] border-2 border-[#2B346F]">
              <Suspense fallback={<LoadingScreen label="Celebrating..." />}>
                <RobotScene mood="superstar" />
              </Suspense>
            </div>
            <h1 className="font-display font-extrabold text-3xl text-[#FFDD76]">
              Lesson &amp; Sentence Complete!
            </h1>
            <p className="text-sm text-[#F8F8FA]/80">
              +40 XP added to your Galaxy Map.
            </p>
            <Button variant="visor" size="lg" onClick={() => navigate('/galaxy')}>
              Return to Galaxy Map
            </Button>
          </Card>
        ) : !camReady ? (
          <Card className="max-w-lg mx-auto text-center space-y-4 py-8">
            <h1 className="font-display font-extrabold text-2xl text-[#FFDD76]">
              Camera Lesson Ready
            </h1>
            <p className="text-sm text-[#F8F8FA]/85">
              We use your camera only inside your browser to align ghost hands to your shoulders and check your sign movement. Zero video is uploaded.
            </p>
            {camError && <p className="text-sm font-bold text-[#FF7A66]">{camError}</p>}
            <Button variant="visor" size="lg" onClick={enableCamera}>
              Allow Camera &amp; Start Lesson
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-4">
              {/* Word / Sentence header */}
              <div className="bg-[#1A2048] border-2 border-[#2B346F] rounded-2xl p-4 text-center">
                {inSentenceMode && lesson?.sentenceChallenge ? (
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase text-[#4FD1B5]">
                      Sentence Challenge (ISL Grammar Order): &ldquo;{lesson.sentenceChallenge.englishMeaning}&rdquo;
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                      {lesson.sentenceChallenge.islOrderWords.map((w, i) => (
                        <span
                          key={i}
                          className={`px-3 py-1 rounded-lg font-display font-bold text-lg ${
                            i === sentenceIdx
                              ? 'bg-[#FFDD76] text-[#0E1230]'
                              : i < sentenceIdx
                              ? 'bg-[#4FD1B5] text-[#0E1230]'
                              : 'bg-[#0E1230] text-[#F8F8FA]/60'
                          }`}
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="text-xs text-[#EABCA6] font-bold uppercase">
                      Word {Math.min(queueIdx + 1, wordQueue.length)} of {wordQueue.length}
                    </span>
                    <h1 className="font-display font-extrabold text-3xl text-[#FFDD76]">
                      {activeSign?.word ?? 'Loading...'}
                    </h1>
                    <p className="text-xs text-[#F8F8FA]/75">{activeSign?.meaning}</p>
                  </div>
                )}
              </div>

              {/* Mirrored Camera + Ghost Hands Canvas */}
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

              {feedback && (
                <div
                  role="status"
                  className={`rounded-xl border-2 px-4 py-3 text-sm font-bold ${
                    feedback.passed
                      ? 'bg-[#1A2048] border-[#4FD1B5] text-[#4FD1B5]'
                      : 'bg-[#1A2048] border-[#FF7A66] text-[#FF7A66]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="flex flex-wrap gap-2.5 justify-center">
                <Button
                  size="sm"
                  variant="panel"
                  onClick={() => {
                    ghostStartRef.current = performance.now();
                  }}
                >
                  Replay
                </Button>
                <Button
                  size="sm"
                  variant="panel"
                  active={slowMo}
                  onClick={() => setSlowMo((s) => !s)}
                >
                  Slow Motion: {slowMo ? '0.5x' : 'OFF'}
                </Button>
                <Button
                  size="sm"
                  variant="panel"
                  active={showSignerVideo}
                  onClick={() => setShowSignerVideo((v) => !v)}
                >
                  {showSignerVideo ? 'Hide Signer Video' : 'Show Signer Video'}
                </Button>
                <Button
                  variant="visor"
                  disabled={attempting}
                  onClick={handleYourTurn}
                >
                  Your Turn (3-2-1)
                </Button>
                {tries >= 3 && !inSentenceMode && (
                  <>
                    <Button
                      size="sm"
                      variant="copper"
                      onClick={() => {
                        setSlowMo(true);
                        setTries(0);
                      }}
                    >
                      Practise Slowly
                    </Button>
                    <Button size="sm" variant="panel" onClick={handleSkipForNow}>
                      Skip for Now
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Robot Companion + Optional Placeholder Signer Video */}
            <div className="lg:col-span-4 space-y-4">
              <Card>
                <div className="h-56 bg-[#0E1230] rounded-xl overflow-hidden border border-[#2B346F]">
                  <Suspense fallback={<LoadingScreen label="Robot..." />}>
                    <RobotScene mood={robotMood} />
                  </Suspense>
                </div>
                <p className="text-xs text-center text-[#EABCA6] font-bold mt-2">
                  Follow the yellow ghost hands scaled to your shoulders.
                </p>
              </Card>

              {showSignerVideo && (
                <Card>
                  <div className="text-xs font-bold text-[#FFDD76] mb-2">
                    SIGNER VIDEO (PLACEHOLDER)
                  </div>
                  <div className="h-32 bg-[#0E1230] border border-[#2B346F] rounded-xl flex items-center justify-center text-xs text-[#F8F8FA]/70 text-center px-3">
                    Verified signer video for &ldquo;{activeSign?.word}&rdquo; will play here once uploaded by an admin.
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
