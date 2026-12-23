import { lazy, Suspense, useRef, useState } from 'react';
import { EXPRESSIONS, type MoodName } from '../components/robot/expressions';
import type { RobotHandle } from '../components/robot/RobotScene';
import { RobotFallback } from '../components/robot/RobotFallback';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { Starfield } from '../components/ui/Starfield';

const RobotScene = lazy(() =>
  import('../components/robot/RobotScene').then((m) => ({ default: m.RobotScene }))
);

export function ExpressionLab() {
  const [mood, setMoodState] = useState<MoodName>('idle');
  const [showLoaderPreview, setShowLoaderPreview] = useState(false);
  const [showFallbackPreview, setShowFallbackPreview] = useState(false);
  const robotRef = useRef<RobotHandle>(null);

  const activeSpec = EXPRESSIONS.find((e) => e.name === mood) ?? EXPRESSIONS[0];

  function handleSelectMood(name: MoodName) {
    setMoodState(name);
    robotRef.current?.setMood(name);
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] overflow-x-hidden">
      <Starfield />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-6 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#2B346F] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#EABCA6]">
              Phase 1 Deliverable
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFDD76]">
              Sign Galaxy — Expression Lab
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="panel"
              active={showLoaderPreview}
              onClick={() => setShowLoaderPreview((v) => !v)}
            >
              {showLoaderPreview ? 'Hide Loader' : 'Preview Loading Screen'}
            </Button>
            <Button
              size="sm"
              variant="panel"
              active={showFallbackPreview}
              onClick={() => setShowFallbackPreview((v) => !v)}
            >
              {showFallbackPreview ? 'Show 3D Robot' : 'Preview 2D Fallback'}
            </Button>
          </div>
        </header>

        {showLoaderPreview && (
          <LoadingScreen
            factIndex={EXPRESSIONS.findIndex((e) => e.name === mood)}
            label="Loading next planet..."
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 3D Robot Stage */}
          <Card className="lg:col-span-5 flex flex-col gap-4">
            <div className="h-[380px] sm:h-[420px] w-full rounded-xl bg-[#0E1230] border-2 border-[#2B346F] overflow-hidden">
              {showFallbackPreview ? (
                <RobotFallback moodLabel={mood} />
              ) : (
                <Suspense fallback={<LoadingScreen label="Loading 3D Robot..." />}>
                  <RobotScene ref={robotRef} mood={mood} />
                </Suspense>
              )}
            </div>

            <div className="bg-[#0E1230] border-2 border-[#2B346F] rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-xl text-[#FFDD76]">
                  {activeSpec.name}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#1A2048] border border-[#2B346F] text-[#4FD1B5] font-bold">
                  Trigger: {activeSpec.trigger}
                </span>
              </div>
              <p className="text-sm text-[#F8F8FA]/90">
                <strong className="text-[#EABCA6]">Face:</strong> {activeSpec.face}
              </p>
              <p className="text-sm text-[#F8F8FA]/90">
                <strong className="text-[#EABCA6]">Body:</strong> {activeSpec.body}
              </p>
            </div>
          </Card>

          {/* 20 Mood Buttons + Design Tokens */}
          <div className="lg:col-span-7 space-y-6">
            <Card>
              <h2 className="text-lg font-bold text-[#F8F8FA] mb-1">
                All 20 Robot Expressions
              </h2>
              <p className="text-sm text-[#F8F8FA]/75 mb-4">
                Tap any mood to call <code className="text-[#FFDD76]">setMood(name)</code> and move your cursor over the robot to test eye tracking.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {EXPRESSIONS.map((exp) => (
                  <Button
                    key={exp.name}
                    size="sm"
                    variant={mood === exp.name ? 'visor' : 'panel'}
                    onClick={() => handleSelectMood(exp.name)}
                    className="w-full"
                  >
                    {exp.name}
                  </Button>
                ))}
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-bold text-[#F8F8FA] mb-3">
                Design System Tokens
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {[
                  { name: 'space', hex: '#0E1230' },
                  { name: 'panel', hex: '#1A2048' },
                  { name: 'shell', hex: '#F8F8FA' },
                  { name: 'visor', hex: '#FFDD76' },
                  { name: 'copper', hex: '#EABCA6' },
                  { name: 'aurora', hex: '#4FD1B5' },
                  { name: 'mars', hex: '#FF7A66' },
                ].map((tok) => (
                  <div
                    key={tok.name}
                    className="flex items-center gap-2.5 bg-[#0E1230] border border-[#2B346F] rounded-xl p-2"
                  >
                    <span
                      className="w-7 h-7 rounded-lg border border-[#2B346F] shrink-0"
                      style={{ backgroundColor: tok.hex }}
                    />
                    <div>
                      <div className="font-bold text-[#F8F8FA]">{tok.name}</div>
                      <div className="text-[#F8F8FA]/70">{tok.hex}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button variant="visor" size="sm">Primary (Visor)</Button>
                <Button variant="copper" size="sm">Secondary (Copper)</Button>
                <Button variant="aurora" size="sm">Correct (Aurora)</Button>
                <Button variant="mars" size="sm">Alert (Mars)</Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
