import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';

interface ReviewsProps {
  celebrityId: string;
}

interface ReviewEntry {
  stars: number; // 1-5
  comment?: string;
  createdAt: string;
}

export function Reviews({ celebrityId }: ReviewsProps) {
  const storageKey = `reviews_${celebrityId}`;
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [entries, setEntries] = useState<ReviewEntry[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      try {
        setEntries(JSON.parse(raw));
      } catch {
        setEntries([]);
      }
    }
  }, [storageKey]);

  const average = entries.length
    ? Math.round((entries.reduce((s, e) => s + e.stars, 0) / entries.length) * 10) / 10
    : 0;

  const submit = () => {
    if (stars < 1) return;
    const next = [
      { stars, comment: comment.trim() || undefined, createdAt: new Date().toISOString() },
      ...entries,
    ];
    setEntries(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    setStars(0);
    setComment('');
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Star className="text-yellow-500" size={18} />
          <span className="font-semibold text-gray-900">Star Points</span>
        </div>
        <span className="text-sm text-gray-600">Avg: {average} / 5 · {entries.length} reviews</span>
      </div>

      <div className="flex items-center gap-2 mb-3">
        {[1,2,3,4,5].map(i => (
          <button
            key={i}
            onClick={() => setStars(i)}
            className={
              `p-2 rounded ${i <= stars ? 'text-yellow-500' : 'text-gray-300'} hover:text-yellow-500`
            }
            aria-label={`Rate ${i} stars`}
          >
            <Star fill={i <= stars ? 'currentColor' : 'none'} />
          </button>
        ))}
      </div>

      <div className="flex gap-2 mb-3">
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional comment"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
        />
        <button onClick={submit} className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50" disabled={stars < 1}>
          Submit
        </button>
      </div>

      <div className="space-y-2 max-h-40 overflow-auto">
        {entries.map((e, idx) => (
          <div key={idx} className="text-sm text-gray-700 flex items-start gap-2">
            <div className="mt-0.5 flex">
              {[1,2,3,4,5].map(i => (
                <Star key={i} size={14} className={i <= e.stars ? 'text-yellow-500' : 'text-gray-300'} />
              ))}
            </div>
            <div>
              {e.comment && <p className="leading-snug">{e.comment}</p>}
              <p className="text-xs text-gray-400">{new Date(e.createdAt).toLocaleString()}</p>
            </div>
          </div>
        ))}
        {entries.length === 0 && (
          <p className="text-sm text-gray-500">No reviews yet. Be the first to rate.</p>
        )}
      </div>
    </div>
  );
}
