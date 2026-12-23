import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Starfield } from '../components/ui/Starfield';

interface ReviewItem {
  signSlug: string;
  strength: number;
  attempts: number;
  passes: number;
}

export function ReviewPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  useEffect(() => {
    apiFetch<{ reviews: ReviewItem[] }>('/api/galaxy/reviews')
      .then((d) => setReviews(d.reviews))
      .catch(() => {});
  }, []);

  async function markReview(signSlug: string, passed: boolean) {
    const res = await apiFetch<{ reviews: ReviewItem[] }>('/api/galaxy/review-result', {
      method: 'POST',
      body: JSON.stringify({ signSlug, passed }),
    });
    setReviews(res.reviews);
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-8">
      <Starfield />
      <div className="relative z-10 max-w-3xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="font-display font-extrabold text-3xl text-[#FFDD76]">
            Spaced Review
          </h1>
          <Link to="/galaxy">
            <Button size="sm" variant="panel">Back to Galaxy</Button>
          </Link>
        </header>

        {reviews.length === 0 ? (
          <Card>
            <p className="text-sm text-[#F8F8FA]/80">
              Complete a camera lesson first and your weak signs will appear here for spaced review!
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <Card key={r.signSlug} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-display font-bold text-lg text-[#FFDD76] uppercase">
                    {r.signSlug.replace(/-/g, ' ')}
                  </div>
                  <div className="text-xs text-[#F8F8FA]/75">
                    Memory strength: {r.strength}/5 · Passes: {r.passes}/{r.attempts}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="aurora" onClick={() => markReview(r.signSlug, true)}>
                    Remembered
                  </Button>
                  <Button size="sm" variant="mars" onClick={() => markReview(r.signSlug, false)}>
                    Need Practice
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
