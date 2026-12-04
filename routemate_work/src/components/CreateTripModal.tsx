import { Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  POPULAR_CITIES,
  estimateRouteDetails,
  formatDuration,
  formatINR,
} from '../data/seedData';
import { CreateTripInput } from '../store/useRouteMateStore';
import { LuggageSize, UserProfile } from '../types';

interface CreateTripModalProps {
  activeUser: UserProfile;
  initialOrigin?: string;
  initialDestination?: string;
  onClose: () => void;
  onSubmit: (input: CreateTripInput) => { ok: boolean; message: string };
}

export function CreateTripModal({
  activeUser,
  initialOrigin = 'Chennai',
  initialDestination = 'Nellore',
  onClose,
  onSubmit,
}: CreateTripModalProps) {
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [stops, setStops] = useState<string[]>(['Tada', 'Sullurpeta', 'Gudur']);
  const [newStopInput, setNewStopInput] = useState('');
  const [departureDate, setDepartureDate] = useState('2026-11-30');
  const [departureTime, setDepartureTime] = useState('07:00');
  const [durationMinutes, setDurationMinutes] = useState(195);
  const [distanceKm, setDistanceKm] = useState(175);
  const [totalSeats, setTotalSeats] = useState(3);
  const [pricePerSeat, setPricePerSeat] = useState(400);
  const [vehicleModel, setVehicleModel] = useState(
    activeUser.defaultVehicle || 'Hyundai Creta SX'
  );
  const [vehiclePlate, setVehiclePlate] = useState(
    activeUser.defaultPlate || 'TN 09 CX 4821'
  );
  const [ac, setAc] = useState(true);
  const [luggage, setLuggage] = useState<LuggageSize>('Medium');
  const [pickupPoint, setPickupPoint] = useState('');
  const [dropPoint, setDropPoint] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const matchedPreset = estimateRouteDetails(origin, destination);

  useEffect(() => {
    if (matchedPreset) {
      setStops(matchedPreset.stops);
      setDistanceKm(matchedPreset.distanceKm);
      setDurationMinutes(matchedPreset.durationMinutes);
      setPricePerSeat(matchedPreset.suggestedFare);
    }
  }, [origin, destination]);

  const handleAddStop = () => {
    const cleaned = newStopInput.trim();
    if (!cleaned) return;
    if (!stops.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setStops((prev) => [...prev, cleaned]);
    }
    setNewStopInput('');
  };

  const handleRemoveStop = (stopToRemove: string) => {
    setStops((prev) => prev.filter((s) => s !== stopToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = onSubmit({
      origin,
      destination,
      stops,
      departureDate,
      departureTime,
      durationMinutes,
      distanceKm,
      totalSeats,
      pricePerSeat,
      vehicleModel,
      vehiclePlate,
      ac,
      luggage,
      pickupPoint,
      dropPoint,
      notes,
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
      aria-labelledby="create-trip-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-slate-200 z-10">
          <div>
            <h2 id="create-trip-title" className="font-display text-xl font-semibold text-slate-900">
              Post a Trip
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Publishing as <span className="font-medium text-slate-700">{activeUser.name}</span> · Fill empty seats and share fuel costs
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          {/* Route Section */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              01. Route and Highway Stops
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="trip-origin" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Origin city
                </label>
                <input
                  id="trip-origin"
                  type="text"
                  list="create-trip-cities"
                  required
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Chennai"
                  className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
              <div>
                <label htmlFor="trip-destination" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Destination city
                </label>
                <input
                  id="trip-destination"
                  type="text"
                  list="create-trip-cities"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Nellore"
                  className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
            </div>

            <datalist id="create-trip-cities">
              {POPULAR_CITIES.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>

            {matchedPreset && (
              <p className="text-xs text-teal-700">
                Matched known corridor: {matchedPreset.highwayLabel} ({matchedPreset.distanceKm} km ·{' '}
                {formatDuration(matchedPreset.durationMinutes)} · suggested share{' '}
                {formatINR(matchedPreset.suggestedFare)}/seat)
              </p>
            )}

            {/* Intermediate stops */}
            <div>
              <label htmlFor="trip-add-stop" className="block text-xs font-medium text-slate-700 mb-1.5">
                Intermediate highway stops (enables corridor matching for riders along your route)
              </label>
              <div className="flex gap-2">
                <input
                  id="trip-add-stop"
                  type="text"
                  value={newStopInput}
                  onChange={(e) => setNewStopInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddStop();
                    }
                  }}
                  placeholder="Add town or bypass junction (e.g. Gudur)"
                  className="flex-1 px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
                <button
                  type="button"
                  onClick={handleAddStop}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add Stop
                </button>
              </div>
              {stops.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700">
                  {stops.map((stop, idx) => (
                    <span key={stop} className="inline-flex items-center gap-1.5">
                      <span className="font-mono text-slate-400">{idx + 1}.</span>
                      <span>{stop}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStop(stop)}
                        aria-label={`Remove stop ${stop}`}
                        className="text-slate-400 hover:text-rose-700 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="trip-pickup" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Pickup landmark
                </label>
                <input
                  id="trip-pickup"
                  type="text"
                  value={pickupPoint}
                  onChange={(e) => setPickupPoint(e.target.value)}
                  placeholder="e.g. Koyambedu Metro Gate B"
                  className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
              <div>
                <label htmlFor="trip-drop" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Drop landmark
                </label>
                <input
                  id="trip-drop"
                  type="text"
                  value={dropPoint}
                  onChange={(e) => setDropPoint(e.target.value)}
                  placeholder="e.g. Nellore RTC Bus Stand"
                  className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
            </div>
          </div>

          {/* Schedule & Cost Section */}
          <div className="pt-5 border-t border-slate-100 space-y-4">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              02. Schedule, Seats, and Cost Share
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label htmlFor="trip-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Date
                </label>
                <input
                  id="trip-date"
                  type="date"
                  required
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
              <div>
                <label htmlFor="trip-time" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Departure
                </label>
                <input
                  id="trip-time"
                  type="time"
                  required
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
              <div>
                <label htmlFor="trip-seats" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Empty seats
                </label>
                <select
                  id="trip-seats"
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 cursor-pointer"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'seat' : 'seats'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="trip-price" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Share / seat (₹)
                </label>
                <input
                  id="trip-price"
                  type="number"
                  min={50}
                  max={10000}
                  step={10}
                  required
                  value={pricePerSeat}
                  onChange={(e) => setPricePerSeat(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="trip-distance" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Est. distance (km)
                </label>
                <input
                  id="trip-distance"
                  type="number"
                  min={15}
                  max={2500}
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
              <div>
                <label htmlFor="trip-duration" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Est. travel time (mins)
                </label>
                <input
                  id="trip-duration"
                  type="number"
                  min={30}
                  max={1440}
                  step={15}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
            </div>
          </div>

          {/* Vehicle & Preferences */}
          <div className="pt-5 border-t border-slate-100 space-y-4">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              03. Vehicle Details and Comfort
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="trip-vehicle" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Car model &amp; color
                </label>
                <input
                  id="trip-vehicle"
                  type="text"
                  required
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="Hyundai Creta SX (Silver)"
                  className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
              <div>
                <label htmlFor="trip-plate" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Registration number
                </label>
                <input
                  id="trip-plate"
                  type="text"
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  placeholder="TN 09 CX 4821"
                  className="w-full px-3.5 py-2 text-sm font-mono uppercase text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-700">Luggage space:</span>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['Small', 'Medium', 'Large'] as LuggageSize[]).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setLuggage(size)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        luggage === size
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ac}
                  onChange={(e) => setAc(e.target.checked)}
                  className="w-4 h-4 accent-teal-700 rounded cursor-pointer"
                />
                Air-conditioned cabin
              </label>
            </div>

            <div>
              <label htmlFor="trip-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
                Trip notes for co-travelers
              </label>
              <textarea
                id="trip-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Planned tea stop, music preference, or flexible highway drop instructions."
                className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 resize-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-200">
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Max potential share: {formatINR(totalSeats * pricePerSeat)}
            </p>
            <div className="flex items-center gap-3">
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
                Publish Trip
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
