import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { Starfield } from '../components/ui/Starfield';

interface GalaxyLesson {
  slug: string;
  title: string;
  order: number;
  signSlugs: string[];
  completed: boolean;
}

interface GalaxyPlanet {
  slug: string;
  title: string;
  planetName: string;
  description: string;
  accentColor: string;
  order: number;
  constellationComplete: boolean;
  lessons: GalaxyLesson[];
}

interface GalaxyData {
  xp: number;
  streak: number;
  dailyGoalMinutes: number;
  dailyQuest: { lessonsToday: number; signsPractisedToday: number };
  planets: GalaxyPlanet[];
}

export function GalaxyMap() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<GalaxyData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<GalaxyData>('/api/galaxy')
      .then(setData)
      .catch((err) => setError((err as Error).message));
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] overflow-x-clip">
      <Starfield />

      <header className="relative z-20 bg-[#1A2048] border-b-2 border-[#2B346F]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/galaxy" className="font-display font-extrabold text-xl text-[#FFDD76]">
              Sign Galaxy
            </Link>
            {data && (
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="px-2.5 py-1 rounded-full bg-[#0E1230] border border-[#FFDD76] text-[#FFDD76]">
                  {data.xp} XP
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#0E1230] border border-[#4FD1B5] text-[#4FD1B5]">
                  {data.streak} Day Streak
                </span>
              </div>
            )}
          </div>

          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <Link to="/mirror"><Button size="sm" variant="panel">Mirror</Button></Link>
            <Link to="/message"><Button size="sm" variant="aurora">Sign Message</Button></Link>
            <Link to="/agent"><Button size="sm" variant="copper">Talk to Agent</Button></Link>
            <Link to="/review"><Button size="sm" variant="panel">Review</Button></Link>
            <Link to="/signs"><Button size="sm" variant="panel">Signs List</Button></Link>
            <Link to="/profile"><Button size="sm" variant="panel">Profile</Button></Link>
            {user?.role === 'admin' && (
              <Link to="/admin/add-sign">
                <Button size="sm" variant="mars">Admin: Add Sign</Button>
              </Link>
            )}
            <Button
              size="sm"
              variant="panel"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
            >
              Log out
            </Button>
          </nav>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 py-8 space-y-8">
        {error && (
          <Card className="border-[#FF7A66] text-[#FF7A66] font-bold">{error}</Card>
        )}

        {!data && !error && <LoadingScreen label="Charting your galaxy..." />}

        {data && (
          <>
            {/* Daily Quests & Extras */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4FD1B5]">
                    Daily Quest · Goal {data.dailyGoalMinutes} mins/day
                  </p>
                  <h1 className="font-display font-extrabold text-2xl text-[#F8F8FA] mt-1">
                    Welcome back, {user?.name}
                  </h1>
                  <p className="text-sm text-[#F8F8FA]/80 mt-1">
                    Lessons today: <strong>{data.dailyQuest.lessonsToday}</strong> · Signs practised:{' '}
                    <strong>{data.dailyQuest.signsPractisedToday}</strong>
                  </p>
                </div>
                <Link to="/review">
                  <Button variant="visor">Spaced Review</Button>
                </Link>
              </Card>

              <Card className="flex flex-col justify-between gap-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#EABCA6]">
                  Extras
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to="/extras/fingerspell">
                    <Button size="sm" variant="panel">Fingerspell Name</Button>
                  </Link>
                  <Link to="/extras/emergency">
                    <Button size="sm" variant="mars">Emergency Phrases</Button>
                  </Link>
                </div>
              </Card>
            </div>

            {/* Galaxy Map: Planets = Units, Stars = Lessons, Constellation when unit complete */}
            <section className="space-y-6">
              <h2 className="font-display font-extrabold text-2xl text-[#FFDD76]">
                Your Galaxy Map
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {data.planets.map((planet) => (
                  <Card
                    key={planet.slug}
                    className="flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#0E1230] border"
                          style={{
                            borderColor: planet.accentColor,
                            color: planet.accentColor,
                          }}
                        >
                          Planet {planet.order} · {planet.planetName}
                        </span>
                        {planet.constellationComplete && (
                          <span className="text-xs font-bold text-[#4FD1B5]">
                            Constellation Complete!
                          </span>
                        )}
                      </div>

                      <h3 className="font-display font-bold text-xl text-[#F8F8FA]">
                        {planet.title}
                      </h3>
                      <p className="text-sm text-[#F8F8FA]/75">{planet.description}</p>

                      {/* Constellation SVG connecting lesson stars */}
                      <div className="bg-[#0E1230] border border-[#2B346F] rounded-xl p-3">
                        <svg viewBox="0 0 240 60" className="w-full h-14" aria-hidden="true">
                          {planet.lessons.length > 1 && (
                            <line
                              x1="40"
                              y1="30"
                              x2="200"
                              y2="30"
                              stroke={
                                planet.constellationComplete
                                  ? planet.accentColor
                                  : '#2B346F'
                              }
                              strokeWidth="3"
                              strokeDasharray={
                                planet.constellationComplete ? undefined : '5 5'
                              }
                            />
                          )}
                          {planet.lessons.map((l, idx) => {
                            const cx =
                              planet.lessons.length === 1
                                ? 120
                                : 40 + (idx * 160) / (planet.lessons.length - 1);
                            return (
                              <circle
                                key={l.slug}
                                cx={cx}
                                cy={30}
                                r={l.completed ? 10 : 7}
                                fill={l.completed ? planet.accentColor : '#1A2048'}
                                stroke={planet.accentColor}
                                strokeWidth="2.5"
                              />
                            );
                          })}
                        </svg>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {planet.lessons.map((lesson) => (
                        <div
                          key={lesson.slug}
                          className="flex items-center justify-between gap-2 bg-[#0E1230] border border-[#2B346F] rounded-xl px-3 py-2.5"
                        >
                          <div>
                            <div className="font-bold text-sm text-[#F8F8FA]">
                              {lesson.title}
                            </div>
                            <div className="text-xs text-[#F8F8FA]/65">
                              {lesson.signSlugs.length} signs + sentence
                            </div>
                          </div>
                          <Link to={`/lesson/camera/${lesson.slug}`}>
                            <Button
                              size="sm"
                              variant={lesson.completed ? 'aurora' : 'visor'}
                            >
                              {lesson.completed ? 'Replay' : 'Learn'}
                            </Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
