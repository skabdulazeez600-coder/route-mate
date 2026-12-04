import { Star, X } from 'lucide-react';
import { useState } from 'react';
import { formatDateShort } from '../data/seedData';
import { SubmitRatingInput } from '../store/useRouteMateStore';
import { Trip, UserProfile } from '../types';
import { Avatar } from './Avatar';

interface RateUserModalProps {
  trip: Trip;
  targetUser: UserProfile;
  roleRated: 'driver' | 'rider';
  onClose: () => void;
  onSubmit: (input: SubmitRatingInput) => { ok: boolean; message: string };
}

function StarPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${star} out of 5 stars`}
            className="p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Star
              className={`w-5 h-5 ${
                star <= value
                  ? 'fill-amber-500 text-amber-500'
                  : 'text-slate-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function RateUserModal({
  trip,
  targetUser,
  roleRated,
  onClose,
  onSubmit,
}: RateUserModalProps) {
  const [score, setScore] = useState(5);
  const [punctuality, setPunctuality] = useState(5);
  const [communication, setCommunication] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onSubmit({
      tripId: trip.id,
      toUserId: targetUser.id,
      roleRated,
      score,
      punctuality,
      communication,
      comment,
    });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-user-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="rate-user-title" className="font-display text-lg font-semibold text-slate-900">
              Rate {roleRated === 'driver' ? 'Driver' : 'Co-Traveler'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {trip.origin} → {trip.destination} · {formatDateShort(trip.departureDate)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating modal"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <Avatar user={targetUser} size="md" />
            <div>
              <p className="text-sm font-semibold text-slate-900">{targetUser.name}</p>
              <p className="text-xs text-slate-500">
                Rated as {roleRated === 'driver' ? 'trip driver' : 'passenger'}
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <div className="space-y-3">
            <StarPicker label="Overall experience" value={score} onChange={setScore} />
            <StarPicker label="Punctuality" value={punctuality} onChange={setPunctuality} />
            <StarPicker label="Communication" value={communication} onChange={setCommunication} />
          </div>

          <div>
            <label htmlFor="rating-comment" className="block text-xs font-medium text-slate-700 mb-1.5">
              Short review for future travelers
            </label>
            <textarea
              id="rating-comment"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share feedback on driving comfort, pickup coordination, or reliability."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Submit Rating
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
