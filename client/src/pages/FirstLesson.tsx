import { lazy, Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { STARTER_LESSON_QUESTIONS } from '../data/starterLesson';
import type { MoodName } from '../components/robot/expressions';
import { saveGuestProgress } from '../lib/guestProgress';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { Starfield } from '../components/ui/Starfield';
import { HeartsBar } from '../components/lesson/HeartsBar';
import { PlaceholderSignCard } from '../components/lesson/PlaceholderSignCard';
import { SpeechBubble } from '../components/lesson/SpeechBubble';

const RobotScene = lazy(() =>
  import('../components/robot/RobotScene').then((m) => ({ default: m.RobotScene }))
);

export function FirstLesson() {
  const navigate = useNavigate();
  const [qIdx, setQIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hearts, setHearts] = useState(3);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [xp, setXp] = useState(0);
  const [completed, setCompleted] = useState(false);

  const total = STARTER_LESSON_QUESTIONS.length;
  const question = STARTER_LESSON_QUESTIONS[qIdx];
  const progressPct = completed
    ? 100
    : Math.round(((qIdx + (feedback === 'correct' ? 1 : 0)) / total) * 100);

  let robotMood: MoodName = 'curious';
  if (completed) robotMood = 'superstar';
  else if (feedback === 'correct') robotMood = 'cheer';
  else if (feedback === 'wrong') robotMood = 'encourage';
  else if (selectedId) robotMood = 'listening';

  function handleCheck() {
    if (!selectedId || feedback !== 'none') return;
    if (selectedId === question.correctOptionId) {
      setFeedback('correct');
      setXp((x) => x + 15);
    } else {
      setFeedback('wrong');
      setHearts((h) => Math.max(0, h - 1));
    }
  }

  function handleNextQuestion() {
    if (qIdx + 1 >= total) {
      saveGuestProgress({ firstLessonCompleted: true, xpEarned: xp });
      setCompleted(true);
      return;
    }
    setQIdx((i) => i + 1);
    setSelectedId(null);
    setFeedback('none');
  }

  function handleSkip() {
    setSelectedId(null);
    setFeedback('none');
    handleNextQuestion();
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] overflow-x-clip">
      <Starfield />

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-6 space-y-6">
        <HeartsBar
          hearts={hearts}
          progressPct={progressPct}
          onExit={() => navigate('/')}
        />

        {/* Clear placeholder notice */}
        <div className="bg-[#3A291A] border-2 border-[#EABCA6] rounded-xl px-4 py-2.5 text-center text-xs sm:text-sm font-bold text-[#FFDD76]">
          PLACEHOLDER SIGNER VIDEOS — NOT REAL ISL. Real verified signer clips will replace these in a later update.
        </div>

        {completed ? (
          <Card className="text-center space-y-6 py-8">
            <div className="h-56 w-56 mx-auto bg-[#0E1230] border-2 border-[#2B346F] rounded-2xl overflow-hidden">
              <Suspense fallback={<LoadingScreen label="Celebrating..." />}>
                <RobotScene mood="superstar" />
              </Suspense>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-[#4FD1B5]">
                First Lesson Complete!
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#FFDD76]">
                +{xp} XP Earned
              </h1>
              <p className="text-sm sm:text-base text-[#F8F8FA]/85 max-w-md mx-auto">
                Your progress is saved on this device. Create a free account in Phase 4 to sync your Galaxy Map across devices!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                variant="visor"
                size="lg"
                onClick={() =>
                  alert('Sign Up & Galaxy Map will connect here in Phase 4! Your guest XP is already saved.')
                }
              >
                Sign up to save progress
              </Button>
              <Button variant="panel" size="lg" onClick={() => navigate('/')}>
                Back to Home
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Robot + Question prompt */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-4 h-44 bg-[#1A2048] border-2 border-[#2B346F] rounded-2xl overflow-hidden">
                <Suspense fallback={<LoadingScreen label="Loading guide..." />}>
                  <RobotScene mood={robotMood} />
                </Suspense>
              </div>
              <div className="sm:col-span-8">
                <SpeechBubble>
                  <span className="text-sm text-[#EABCA6] font-bold block mb-1">
                    Question {qIdx + 1} of {total}
                  </span>
                  <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#F8F8FA]">
                    Which sign means{' '}
                    <span className="text-[#FFDD76]">&ldquo;{question.promptWord}&rdquo;</span>?
                  </span>
                </SpeechBubble>
              </div>
            </div>

            {/* 3 Placeholder Signer Video Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {question.options.map((opt) => (
                <PlaceholderSignCard
                  key={opt.id}
                  option={opt}
                  selected={selectedId === opt.id}
                  onSelect={() => {
                    if (feedback === 'none') setSelectedId(opt.id);
                  }}
                />
              ))}
            </div>

            {/* Feedback Banner */}
            {feedback !== 'none' && (
              <div
                role="status"
                className={`rounded-xl border-2 px-4 py-3 font-bold text-sm sm:text-base ${
                  feedback === 'correct'
                    ? 'bg-[#1A2048] border-[#4FD1B5] text-[#4FD1B5]'
                    : 'bg-[#1A2048] border-[#FF7A66] text-[#FF7A66]'
                }`}
              >
                {feedback === 'correct'
                  ? 'Awesome! +15 XP — Great eye!'
                  : 'Not quite that one! Try watching the motion again or continue to the next sign.'}
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button variant="panel" onClick={handleSkip}>
                Skip
              </Button>

              {feedback === 'none' ? (
                <Button
                  variant="visor"
                  size="lg"
                  disabled={!selectedId}
                  onClick={handleCheck}
                >
                  Check
                </Button>
              ) : (
                <Button variant="aurora" size="lg" onClick={handleNextQuestion}>
                  {qIdx + 1 >= total ? 'Finish Lesson' : 'Continue'}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
