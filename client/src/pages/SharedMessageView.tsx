import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiFetch, getApiBase } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { Starfield } from '../components/ui/Starfield';

interface SharedMessage {
  title: string;
  confirmedText: string;
  hasVideo: boolean;
  videoUrl: string | null;
}

export function SharedMessageView() {
  const { token = '' } = useParams();
  const [msg, setMsg] = useState<SharedMessage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ message: SharedMessage }>(`/api/recordings/share/${token}`)
      .then((d) => setMsg(d.message))
      .catch((err) => setError((err as Error).message));
  }, [token]);

  function handleHearIt() {
    if (!msg || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(msg.confirmedText));
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-10">
      <Starfield />
      <div className="relative z-10 max-w-2xl mx-auto space-y-6">
        <div className="text-center font-display font-extrabold text-2xl text-[#FFDD76]">
          Sign Galaxy · Shared Message
        </div>

        {error && (
          <Card className="border-[#FF7A66] text-center text-[#FF7A66] font-bold">
            {error}
          </Card>
        )}

        {!msg && !error && <LoadingScreen label="Opening private message..." />}

        {msg && (
          <Card className="space-y-5">
            <h1 className="font-display font-bold text-2xl text-[#F8F8FA]">
              {msg.title}
            </h1>

            {msg.hasVideo && msg.videoUrl && (
              <video
                src={`${getApiBase()}${msg.videoUrl}`}
                controls
                playsInline
                className="w-full rounded-xl bg-[#070919] border-2 border-[#2B346F]"
              />
            )}

            <div className="bg-[#0E1230] border-2 border-[#4FD1B5] rounded-xl p-4 space-y-2">
              <div className="text-xs font-bold uppercase text-[#4FD1B5]">
                Confirmed Captions
              </div>
              <p className="text-lg font-bold text-[#F8F8FA] leading-relaxed">
                {msg.confirmedText}
              </p>
            </div>

            <Button variant="visor" size="lg" onClick={handleHearIt} className="w-full">
              Hear It (Read Aloud)
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
