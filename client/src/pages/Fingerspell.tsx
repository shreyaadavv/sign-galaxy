import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Starfield } from '../components/ui/Starfield';

export function Fingerspell() {
  const [name, setName] = useState('SHREY');
  const letters = name
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('');

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-8">
      <Starfield />
      <div className="relative z-10 max-w-3xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="font-display font-extrabold text-3xl text-[#FFDD76]">
            Fingerspell Your Name
          </h1>
          <Link to="/galaxy">
            <Button size="sm" variant="panel">Back to Galaxy</Button>
          </Link>
        </header>

        <div className="bg-[#3A291A] border-2 border-[#EABCA6] rounded-xl px-4 py-2 text-xs font-bold text-[#FFDD76]">
          Placeholder alphabet tiles — verified ISL two-handed fingerspelling illustrations will replace these in a content update.
        </div>

        <Card className="space-y-4">
          <label className="block text-xs font-bold text-[#EABCA6]">
            Type your name (A–Z)
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={18}
            className="w-full px-4 py-3 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] font-display font-bold text-xl tracking-widest uppercase"
          />

          <div className="flex flex-wrap gap-3 pt-2">
            {letters.map((ch, idx) => (
              <div
                key={`${ch}-${idx}`}
                className="w-16 h-20 bg-[#0E1230] border-2 border-[#4FD1B5] rounded-xl flex flex-col items-center justify-center"
              >
                <span className="font-display font-extrabold text-2xl text-[#FFDD76]">
                  {ch}
                </span>
                <span className="text-[10px] text-[#EABCA6]">ISL</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
