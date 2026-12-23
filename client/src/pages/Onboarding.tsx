import { lazy, Suspense, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INTRO_BUBBLES, ONBOARDING_QUESTIONS } from '../data/onboarding';
import type { MoodName } from '../components/robot/expressions';
import { saveGuestProgress } from '../lib/guestProgress';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { Starfield } from '../components/ui/Starfield';
import { SpeechBubble } from '../components/lesson/SpeechBubble';

const RobotScene = lazy(() =>
  import('../components/robot/RobotScene').then((m) => ({ default: m.RobotScene }))
);

export function Onboarding() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  // step: 0..1 = 2 intro bubbles, 2..5 = 4 questions, 6 = start from zero
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const totalSteps = 2 + ONBOARDING_QUESTIONS.length + 1;
  const progressPct = Math.round(((step + 1) / totalSteps) * 100);

  const isIntro = step < 2;
  const questionIdx = step - 2;
  const currentQuestion =
    questionIdx >= 0 && questionIdx < ONBOARDING_QUESTIONS.length
      ? ONBOARDING_QUESTIONS[questionIdx]
      : null;
  const isPathChoice = step === 2 + ONBOARDING_QUESTIONS.length;

  let robotMood: MoodName = 'idle';
  if (step === 0) robotMood = 'hello';
  else if (step === 1) robotMood = 'excited';
  else if (currentQuestion) {
    robotMood = answers[currentQuestion.id] ? 'noting' : 'curious';
  } else if (isPathChoice) {
    robotMood = 'proud';
  }

  function handleSelectOption(qId: string, optId: string) {
    const updated = { ...answers, [qId]: optId };
    setAnswers(updated);
    saveGuestProgress({ onboarding: updated });
  }

  function handleNext() {
    if (isPathChoice) {
      navigate('/lesson/first');
      return;
    }
    setStep((s) => Math.min(totalSteps - 1, s + 1));
  }

  function handleBack() {
    if (step === 0) {
      navigate('/');
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  }

  const selectedDailyOption =
    currentQuestion?.id === 'dailyGoal'
      ? currentQuestion.options.find((o) => o.id === answers.dailyGoal)
      : undefined;

  const canContinue =
    isIntro ||
    isPathChoice ||
    Boolean(currentQuestion && (currentQuestion.skippable || answers[currentQuestion.id]));

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] overflow-x-clip">
      <Starfield />

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Top bar with Back + Progress Bar */}
        <header className="flex items-center gap-4">
          <Button size="sm" variant="panel" onClick={handleBack}>
            Back
          </Button>
          <div
            className="flex-1 h-4 bg-[#1A2048] border-2 border-[#2B346F] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-[#4FD1B5] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-bold text-[#EABCA6] tabular-nums">
            {step + 1}/{totalSteps}
          </span>
        </header>

        {loading ? (
          <LoadingScreen label="Setting up your space pod..." />
        ) : (
          <div className="space-y-6">
            {/* Robot + Speech Bubble */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 h-56 sm:h-64 bg-[#1A2048] border-2 border-[#2B346F] rounded-2xl overflow-hidden">
                <Suspense fallback={<LoadingScreen label="Waking robot..." />}>
                  <RobotScene mood={robotMood} />
                </Suspense>
              </div>
              <div className="sm:col-span-7">
                <SpeechBubble>
                  {isIntro && INTRO_BUBBLES[step]}
                  {currentQuestion && currentQuestion.bubble}
                  {isPathChoice &&
                    "Awesome! Let's start from zero with your very first interactive lesson. (A level test will be added in a future update.)"}
                </SpeechBubble>
              </div>
            </div>

            {/* Question Options */}
            {currentQuestion && (
              <Card className="space-y-3">
                <div className="grid grid-cols-1 gap-3">
                  {currentQuestion.options.map((opt) => {
                    const selected = answers[currentQuestion.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                        className={`text-left px-4 py-3.5 rounded-xl border-2 font-bold transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#252D63] border-[#FFDD76] text-[#FFDD76]'
                            : 'bg-[#0E1230] border-[#2B346F] text-[#F8F8FA] hover:border-[#EABCA6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {selectedDailyOption?.weeklyNote && (
                  <p className="text-sm font-bold text-[#4FD1B5] pt-1">
                    {selectedDailyOption.weeklyNote}
                  </p>
                )}
              </Card>
            )}

            {/* Start from zero card */}
            {isPathChoice && (
              <Card className="space-y-3">
                <div className="p-4 rounded-xl bg-[#0E1230] border-2 border-[#FFDD76]">
                  <div className="font-display font-bold text-lg text-[#FFDD76]">
                    Start from zero
                  </div>
                  <p className="text-sm text-[#F8F8FA]/80 mt-1">
                    Learn 3 everyday signs right now — no account needed.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] opacity-65">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base text-[#F8F8FA]">
                      Take a level test
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#1A2048] text-[#EABCA6]">
                      Coming later
                    </span>
                  </div>
                  <p className="text-xs text-[#F8F8FA]/70 mt-1">
                    Level placement test will be unlocked once verified signer videos are added.
                  </p>
                </div>
              </Card>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-3 pt-2">
              {currentQuestion?.skippable ? (
                <Button variant="panel" onClick={handleNext}>
                  Skip
                </Button>
              ) : (
                <span />
              )}

              <Button
                variant="visor"
                size="lg"
                disabled={!canContinue}
                onClick={handleNext}
              >
                {isPathChoice ? 'Start First Lesson' : 'Continue'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
