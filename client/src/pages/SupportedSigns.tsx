import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import type { SignRecord } from '../lib/vision/types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Starfield } from '../components/ui/Starfield';

export function SupportedSigns() {
  const [signs, setSigns] = useState<SignRecord[]>([]);

  useEffect(() => {
    apiFetch<{ signs: SignRecord[] }>('/api/signs')
      .then((d) => setSigns(d.signs))
      .catch(() => {});
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-8">
      <Starfield />
      <div className="relative z-10 max-w-5xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-3xl text-[#FFDD76]">
              Supported Signs ({signs.length})
            </h1>
            <p className="text-sm text-[#F8F8FA]/80">
              Honest list of signs currently supported by Sign Galaxy.
            </p>
          </div>
          <Link to="/galaxy">
            <Button size="sm" variant="panel">Back to Galaxy</Button>
          </Link>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {signs.map((s) => (
            <Card key={s.slug} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-extrabold text-xl text-[#FFDD76]">
                  {s.word}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    s.isPlaceholder
                      ? 'bg-[#3A291A] text-[#FFDD76]'
                      : 'bg-[#0E1230] text-[#4FD1B5]'
                  }`}
                >
                  {s.isPlaceholder ? 'Placeholder' : 'Verified'}
                </span>
              </div>
              <p className="text-sm text-[#F8F8FA]/85">{s.meaning}</p>
              <div className="text-xs text-[#EABCA6] uppercase font-bold">
                Category: {s.category} · {s.handsCount} hand
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
