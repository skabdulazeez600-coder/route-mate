import { X } from 'lucide-react';
import { useState } from 'react';
import { formatDateShort, formatINR } from '../data/seedData';
import { CreateRequestInput } from '../store/useRouteMateStore';
import { RouteMatchResult, Trip, UserProfile } from '../types';
import { Avatar } from './Avatar';

interface RequestSeatModalProps {
  trip: Trip;
  driver: UserProfile;
  match: RouteMatchResult;
  onClose: () => void;
  onSubmit: (input: CreateRequestInput) => { ok: boolean; message: string };
}

export function RequestSeatModal({
  trip,
  driver,
  match,
  onClose,
  onSubmit,
}: RequestSeatModalProps) {
  const fullStops = [trip.origin, ...trip.stops, trip.destination];
  const [boardingStop, setBoardingStop] = useState(match.matchedBoardingStop || trip.origin);
  const [alightingStop, setAlightingStop] = useState(match.matchedAlightingStop || trip.destination);
  const [seatsRequested, setSeatsRequested] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const boardingIndex = fullStops.indexOf(boardingStop);
  const validAlightingStops = fullStops.slice(Math.max(1, boardingIndex + 1));

  const handleBoardingChange = (nextBoarding: string) => {
    setBoardingStop(nextBoarding);
    const nextIdx = fullStops.indexOf(nextBoarding);
    const currentAlightIdx = fullStops.indexOf(alightingStop);
    if (currentAlightIdx <= nextIdx) {
      setAlightingStop(fullStops[fullStops.length - 1]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onSubmit({
      tripId: trip.id,
      seatsRequested,
      boardingStop,
      alightingStop,
      message,
    });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    onClose();
  };

  const totalContribution = trip.pricePerSeat * seatsRequested;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-seat-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="request-seat-title" className="font-display text-lg font-semibold text-slate-900">
              Request Seat on Trip
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {trip.origin} → {trip.destination} · {formatDateShort(trip.departureDate)} at{' '}
              <span className="font-mono tabular-nums">{trip.departureTime}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Driver summary row */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <Avatar user={driver} size="md" />
              <div>
                <p className="text-sm font-semibold text-slate-900">{driver.name}</p>
                <p className="text-xs text-slate-500">
                  {trip.vehicleModel} · {trip.ac ? 'AC' : 'Non-AC'}
                </p>
              </div>
            </div>
            <div className="text-right font-mono tabular-nums">
              <p className="text-sm font-semibold text-slate-900">
                {formatINR(trip.pricePerSeat)} / seat
              </p>
              <p className="text-xs text-emerald-700">
                {trip.availableSeats} {trip.availableSeats === 1 ? 'seat' : 'seats'} open
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          {/* Boarding & Alighting Stops */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="req-boarding"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Boarding stop
              </label>
              <select
                id="req-boarding"
                value={boardingStop}
                onChange={(e) => handleBoardingChange(e.target.value)}
                className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 cursor-pointer"
              >
                {fullStops.slice(0, -1).map((stop) => (
                  <option key={stop} value={stop}>
                    {stop}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="req-alighting"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Drop stop
              </label>
              <select
                id="req-alighting"
                value={alightingStop}
                onChange={(e) => setAlightingStop(e.target.value)}
                className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 cursor-pointer"
              >
                {validAlightingStops.map((stop) => (
                  <option key={stop} value={stop}>
                    {stop}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Seat count selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label
                htmlFor="req-seats"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Seats to request
              </label>
              <select
                id="req-seats"
                value={seatsRequested}
                onChange={(e) => setSeatsRequested(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 cursor-pointer"
              >
                {Array.from({ length: trip.availableSeats }, (_, idx) => idx + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'seat' : 'seats'}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:text-right pt-2 sm:pt-4">
              <p className="text-xs text-slate-500">Agreed travel contribution</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {formatINR(totalContribution)}
              </p>
            </div>
          </div>

          {/* Note to driver */}
          <div>
            <label
              htmlFor="req-message"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Message to driver (pickup preference or luggage note)
            </label>
            <textarea
              id="req-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Hi ${driver.name.split(' ')[0]}, I am travelling from ${boardingStop} to ${alightingStop} with one medium bag.`}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 resize-none"
            />
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Your seat is reserved once {driver.name} accepts your request. Driver phone contact is shared automatically upon acceptance.
          </p>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Send Seat Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
