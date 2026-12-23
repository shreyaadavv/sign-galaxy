import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Starfield } from '../components/ui/Starfield';

const EMERGENCY_PHRASES = [
  { word: 'HELP', note: 'Urgent assistance needed' },
  { word: 'DOCTOR', note: 'Need a medical doctor' },
  { word: 'HOSPITAL', note: 'Take me to a hospital' },
  { word: 'WATER', note: 'Need drinking water' },
  { word: 'STOP', note: 'Stop immediately' },
];

export function EmergencyPhrases() {
  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-8">
      <Starfield />
      <div className="relative z-10 max-w-3xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="font-display font-extrabold text-3xl text-[#FF7A66]">
            Emergency Phrases
          </h1>
          <Link to="/galaxy">
            <Button size="sm" variant="panel">Back to Galaxy</Button>
          </Link>
        </header>

        <div className="bg-[#3A291A] border-2 border-[#FF7A66] rounded-xl px-4 py-2.5 text-xs font-bold text-[#FFDD76]">
          Quick visual reference only. In a real emergency, dial local emergency services (112 in India) or show these large text cards.
        </div>

        <div className="space-y-3">
          {EMERGENCY_PHRASES.map((item) => (
            <Card key={item.word} className="flex items-center justify-between gap-4 border-[#FF7A66]/60">
              <div>
                <div className="font-display font-extrabold text-2xl text-[#FFDD76]">
                  {item.word}
                </div>
                <div className="text-sm text-[#F8F8FA]/80">{item.note}</div>
              </div>
              <Link to="/mirror">
                <Button size="sm" variant="copper">Practise</Button>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
