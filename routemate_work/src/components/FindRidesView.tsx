import { ArrowRight, ArrowUpDown, Calendar, Check, Search, SlidersHorizontal, Star, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  HERO_HIGHWAY_IMAGE,
  POPULAR_CITIES,
  formatDateShort,
  formatINR,
  matchTripRoute,
} from '../data/seedData';
import { RideRequest, RouteMatchResult, Trip, UserProfile } from '../types';
import { Avatar } from './Avatar';
import { RouteLineVisual } from './RouteLineVisual';

interface FindRidesViewProps {
  trips: Trip[];
  requests: RideRequest[];
  usersById: Record<string, UserProfile>;
  activeUserId: string;
  getUserRatingStats: (userId: string) => {
    average: number;
    count: number;
    punctuality: number;
    communication: number;
  };
  onRequestSeatClick: (trip: Trip, match: RouteMatchResult) => void;
  onOpenCreateTrip: (prefill?: { origin?: string; destination?: string }) => void;
  onInspectDriverReviews: (driverId: string) => void;
  onGoToDriverHub: () => void;
  onGoToBookings: () => void;
}

type TimeWindow = 'all' | 'morning' | 'afternoon' | 'evening';
type SortOption = 'earliest' | 'lowest-price' | 'highest-rated' | 'most-seats';

const QUICK_ROUTES = [
  { origin: 'Chennai', destination: 'Nellore' },
  { origin: 'Nellore', destination: 'Chennai' },
  { origin: 'Chennai', destination: 'Tirupati' },
  { origin: 'Chennai', destination: 'Bengaluru' },
  { origin: 'Vijayawada', destination: 'Hyderabad' },
];

export function FindRidesView({
  trips,
  requests,
  usersById,
  activeUserId,
  getUserRatingStats,
  onRequestSeatClick,
  onOpenCreateTrip,
  onInspectDriverReviews,
  onGoToDriverHub,
  onGoToBookings,
}: FindRidesViewProps) {
  const [originInput, setOriginInput] = useState('Chennai');
  const [destinationInput, setDestinationInput] = useState('Nellore');
  const [dateInput, setDateInput] = useState('');
  const [seatsNeeded, setSeatsNeeded] = useState(1);

  // Applied query state
  const [appliedOrigin, setAppliedOrigin] = useState('');
  const [appliedDestination, setAppliedDestination] = useState('');
  const [appliedDate, setAppliedDate] = useState('');
  const [appliedSeats, setAppliedSeats] = useState(1);

  const [timeWindow, setTimeWindow] = useState<TimeWindow>('all');
  const [sortBy, setSortBy] = useState<SortOption>('earliest');
  const [onlyOpenSeats, setOnlyOpenSeats] = useState(true);
  const [acOnly, setAcOnly] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedOrigin(originInput.trim());
    setAppliedDestination(destinationInput.trim());
    setAppliedDate(dateInput);
    setAppliedSeats(seatsNeeded);
  };

  const handleSwapCities = () => {
    const prevOrigin = originInput;
    setOriginInput(destinationInput);
    setDestinationInput(prevOrigin);
  };

  const handleQuickRoute = (origin: string, destination: string) => {
    setOriginInput(origin);
    setDestinationInput(destination);
    setAppliedOrigin(origin);
    setAppliedDestination(destination);
    setAppliedDate('');
    setDateInput('');
  };

  const handleClearSearch = () => {
    setOriginInput('');
    setDestinationInput('');
    setDateInput('');
    setSeatsNeeded(1);
    setAppliedOrigin('');
    setAppliedDestination('');
    setAppliedDate('');
    setAppliedSeats(1);
    setTimeWindow('all');
    setAcOnly(false);
    setOnlyOpenSeats(false);
  };

  const activeTrips = useMemo(
    () => trips.filter((t) => t.status === 'open' || t.status === 'full'),
    [trips]
  );

  const summaryMetrics = useMemo(() => {
    const openTrips = activeTrips.filter((t) => t.status === 'open' && t.availableSeats > 0);
    const totalOpenSeats = openTrips.reduce((sum, t) => sum + t.availableSeats, 0);
    const avgFare =
      openTrips.length > 0
        ? Math.round(openTrips.reduce((sum, t) => sum + t.pricePerSeat, 0) / openTrips.length)
        : 0;
    const uniqueCorridors = new Set(
      activeTrips.map((t) => `${t.origin.toLowerCase()}-${t.destination.toLowerCase()}`)
    ).size;
    return {
      openTripCount: openTrips.length,
      totalOpenSeats,
      avgFare,
      uniqueCorridors,
    };
  }, [activeTrips]);

  const matchedTrips = useMemo(() => {
    const results: { trip: Trip; match: RouteMatchResult }[] = [];

    for (const trip of activeTrips) {
      const match = matchTripRoute(trip, appliedOrigin, appliedDestination);
      if (!match.matched) continue;

      if (appliedDate && trip.departureDate !== appliedDate) continue;
      if (onlyOpenSeats && (trip.status !== 'open' || trip.availableSeats < appliedSeats)) {
        continue;
      }
      if (acOnly && !trip.ac) continue;

      const hour = Number(trip.departureTime.split(':')[0] || 0);
      if (timeWindow === 'morning' && (hour < 4 || hour >= 12)) continue;
      if (timeWindow === 'afternoon' && (hour < 12 || hour >= 17)) continue;
      if (timeWindow === 'evening' && hour < 17) continue;

      results.push({ trip, match });
    }

    results.sort((a, b) => {
      if (sortBy === 'lowest-price') {
        return a.trip.pricePerSeat - b.trip.pricePerSeat;
      }
      if (sortBy === 'most-seats') {
        return b.trip.availableSeats - a.trip.availableSeats;
      }
      if (sortBy === 'highest-rated') {
        const ra = getUserRatingStats(a.trip.driverId).average;
        const rb = getUserRatingStats(b.trip.driverId).average;
        return rb - ra;
      }
      const dateA = `${a.trip.departureDate}T${a.trip.departureTime}`;
      const dateB = `${b.trip.departureDate}T${b.trip.departureTime}`;
      return dateA.localeCompare(dateB);
    });

    return results;
  }, [
    activeTrips,
    appliedOrigin,
    appliedDestination,
    appliedDate,
    appliedSeats,
    onlyOpenSeats,
    acOnly,
    timeWindow,
    sortBy,
    getUserRatingStats,
  ]);

  const hasActiveFilter = Boolean(appliedOrigin || appliedDestination || appliedDate || timeWindow !== 'all' || acOnly);

  return (
    <div className="space-y-10 pb-16">
      {/* Hero Section: Asymmetric 2-column split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left column: Value proposition + Search bar */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-7">
            <div className="space-y-3">
              <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.15rem)] font-bold tracking-tight text-slate-900 leading-[1.08] text-balance">
                Share empty car seats across intercity routes.
              </h1>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
                Travel directly between cities like Chennai and Nellore when trains are waitlisted or buses do not fit your schedule. Drivers offset fuel costs and co-travelers save hours.
              </p>
            </div>

            {/* Smart Route Search Card */}
            <form
              onSubmit={handleSearchSubmit}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="search-origin"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Leaving from
                  </label>
                  <input
                    id="search-origin"
                    type="text"
                    list="routemate-cities"
                    value={originInput}
                    onChange={(e) => setOriginInput(e.target.value)}
                    placeholder="e.g. Chennai or Tada"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 transition-colors"
                  />
                </div>

                <div className="sm:col-span-2 flex justify-center">
                  <button
                    type="button"
                    onClick={handleSwapCities}
                    aria-label="Swap origin and destination"
                    className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <ArrowUpDown className="w-4 h-4 sm:rotate-90" />
                  </button>
                </div>

                <div className="sm:col-span-5">
                  <label
                    htmlFor="search-destination"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Going to
                  </label>
                  <input
                    id="search-destination"
                    type="text"
                    list="routemate-cities"
                    value={destinationInput}
                    onChange={(e) => setDestinationInput(e.target.value)}
                    placeholder="e.g. Nellore or Gudur"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="search-date"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Travel date (optional)
                  </label>
                  <div className="relative">
                    <input
                      id="search-date"
                      type="date"
                      value={dateInput}
                      onChange={(e) => setDateInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 transition-colors"
                    />
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="search-seats"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Seats
                  </label>
                  <select
                    id="search-seats"
                    value={seatsNeeded}
                    onChange={(e) => setSeatsNeeded(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 transition-colors cursor-pointer"
                  >
                    {[1, 2, 3, 4].map((count) => (
                      <option key={count} value={count}>
                        {count} {count === 1 ? 'seat' : 'seats'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <button
                    type="submit"
                    className="w-full px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    Search Rides
                  </button>
                </div>
              </div>

              <datalist id="routemate-cities">
                {POPULAR_CITIES.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>

              {/* Quick corridor links (unboxed inline typography) */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                <span className="text-slate-500 font-medium">Frequent corridors:</span>
                {QUICK_ROUTES.map((route) => {
                  const isSelected =
                    appliedOrigin.toLowerCase() === route.origin.toLowerCase() &&
                    appliedDestination.toLowerCase() === route.destination.toLowerCase();
                  return (
                    <button
                      key={`${route.origin}-${route.destination}`}
                      type="button"
                      onClick={() => handleQuickRoute(route.origin, route.destination)}
                      className={`transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'text-teal-700 font-semibold underline underline-offset-4'
                          : 'text-slate-700 hover:text-teal-700 hover:underline underline-offset-4'
                      }`}
                    >
                      {route.origin} → {route.destination}
                    </button>
                  );
                })}
              </div>
            </form>
          </div>

          {/* Right column: High-fidelity highway photography */}
          <div className="lg:col-span-5">
            <div className="relative w-full h-64 sm:h-80 lg:h-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              {!heroImgError ? (
                <img
                  src={HERO_HIGHWAY_IMAGE}
                  alt="Silver compact SUV driving smoothly on a sunlit coastal South Indian expressway between Chennai and Nellore"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 via-teal-900 to-slate-900 flex items-center justify-center p-8 text-slate-200">
                  <div className="text-center space-y-2">
                    <p className="font-display text-lg font-semibold">NH-16 Coastal Expressway</p>
                    <p className="text-xs text-slate-300">Chennai · Tada · Gudur · Nellore</p>
                  </div>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                <p className="font-display text-base font-semibold tracking-tight">
                  Chennai to Nellore via NH-16
                </p>
                <p className="text-xs text-slate-200 mt-1 font-mono tabular-nums">
                  175 km · 3h 15m direct · Typical share ₹360–₹420 per seat
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width Quantitative Summary Strip */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200">
            <div className="py-5 sm:px-6 first:pl-0">
              <p className="text-xs text-slate-500">Upcoming open trips</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {summaryMetrics.openTripCount}
              </p>
            </div>
            <div className="py-5 px-4 sm:px-6">
              <p className="text-xs text-slate-500">Available seats listed</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {summaryMetrics.totalOpenSeats}
              </p>
            </div>
            <div className="py-5 sm:px-6">
              <p className="text-xs text-slate-500">Average seat share</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {formatINR(summaryMetrics.avgFare)}
              </p>
            </div>
            <div className="py-5 px-4 sm:px-6">
              <p className="text-xs text-slate-500">Active city corridors</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {summaryMetrics.uniqueCorridors}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Results Toolbar & Trip List */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
              {appliedOrigin || appliedDestination
                ? `Trips matching ${appliedOrigin || 'Any city'} → ${appliedDestination || 'Any city'}`
                : 'All Upcoming Intercity Trips'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              <span className="font-mono tabular-nums font-medium text-slate-800">
                {matchedTrips.length}
              </span>{' '}
              {matchedTrips.length === 1 ? 'ride found' : 'rides found'} · Includes direct routes and ordered intermediate highway stops
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented time window filter */}
            <div
              role="group"
              aria-label="Filter by departure time"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {(
                [
                  { id: 'all', label: 'All Times' },
                  { id: 'morning', label: 'Morning' },
                  { id: 'afternoon', label: 'Afternoon' },
                  { id: 'evening', label: 'Evening' },
                ] as const
              ).map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setTimeWindow(slot.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    timeWindow === slot.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAcOnly((v) => !v)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                acOnly
                  ? 'bg-teal-50 border-teal-600 text-teal-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              AC only
            </button>

            <button
              type="button"
              onClick={() => setOnlyOpenSeats((v) => !v)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyOpenSeats
                  ? 'bg-teal-50 border-teal-600 text-teal-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              Open seats only
            </button>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <select
                aria-label="Sort trips"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2 hover:border-slate-300 cursor-pointer"
              >
                <option value="earliest">Earliest departure</option>
                <option value="lowest-price">Lowest cost share</option>
                <option value="highest-rated">Highest driver rating</option>
                <option value="most-seats">Most open seats</option>
              </select>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="text-xs font-medium text-teal-700 hover:text-teal-900 underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Show all routes
              </button>
            )}
          </div>
        </div>

        {/* Trips Listing */}
        {matchedTrips.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
            <h3 className="font-display text-xl font-semibold text-slate-900">
              No matching trips available right now
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              No drivers currently match your route or filter criteria. You can clear filters to browse all upcoming intercity routes, or register your own car trip if you are driving.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                View All Trips
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenCreateTrip({
                    origin: appliedOrigin || originInput,
                    destination: appliedDestination || destinationInput,
                  })
                }
                className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
              >
                Post a Trip on This Route
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {matchedTrips.map(({ trip, match }) => {
              const driver = usersById[trip.driverId];
              const rating = getUserRatingStats(trip.driverId);
              const isOwnTrip = trip.driverId === activeUserId;
              const existingRequest = requests.find(
                (r) =>
                  r.tripId === trip.id &&
                  r.riderId === activeUserId &&
                  (r.status === 'pending' || r.status === 'accepted')
              );
              const isFull = trip.status === 'full' || trip.availableSeats === 0;

              return (
                <article
                  key={trip.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 hover:border-slate-300 transition-colors"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Timetable Column */}
                    <div className="lg:col-span-3 flex lg:flex-col justify-between lg:justify-start gap-2 pb-4 lg:pb-0 border-b lg:border-b-0 lg:border-r border-slate-100 lg:pr-5">
                      <div>
                        <div className="flex items-baseline gap-2 font-mono tabular-nums text-slate-900">
                          <span className="text-xl font-semibold">{trip.departureTime}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="text-base font-medium text-slate-600">{trip.arrivalTime}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span>{formatDateShort(trip.departureDate)}</span>
                        </p>
                      </div>
                      <div className="text-right lg:text-left text-xs font-mono tabular-nums text-slate-500 lg:mt-2">
                        {trip.estimatedDuration} · {trip.distanceKm} km
                      </div>
                    </div>

                    {/* Route, Vehicle & Driver Column */}
                    <div className="lg:col-span-6 space-y-3.5 min-w-0">
                      <div className="space-y-1.5">
                        <RouteLineVisual
                          origin={trip.origin}
                          destination={trip.destination}
                          stops={trip.stops}
                          highlightedBoarding={match.matchedBoardingStop}
                          highlightedAlighting={match.matchedAlightingStop}
                        />
                        {match.matchType === 'corridor' && (
                          <p className="text-xs font-medium text-teal-700">
                            Corridor stop match · Board at {match.matchedBoardingStop}, alight at{' '}
                            {match.matchedAlightingStop}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600">
                        <p className="truncate">
                          <span className="text-slate-400">Pickup:</span> {trip.pickupPoint}
                        </p>
                        <p className="truncate">
                          <span className="text-slate-400">Drop:</span> {trip.dropPoint}
                        </p>
                      </div>

                      {/* Quiet unboxed metadata line */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="text-slate-700 font-medium">{trip.vehicleModel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{trip.ac ? 'AC cabin' : 'Non-AC'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{trip.luggage} luggage</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-slate-700">
                          {trip.availableSeats} of {trip.totalSeats} seats open
                        </span>
                      </div>

                      {trip.notes && (
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                          {trip.notes}
                        </p>
                      )}

                      {/* Driver row */}
                      {driver && (
                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar user={driver} size="sm" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-sm">
                                <span className="font-semibold text-slate-900 truncate">
                                  {driver.name}
                                </span>
                                {driver.verifiedId && (
                                  <span className="text-xs text-teal-700 font-medium whitespace-nowrap">
                                    Verified ID
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                                <span className="inline-flex items-center gap-1 text-slate-800 font-medium">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                                  {rating.count > 0 ? rating.average.toFixed(1) : 'New'}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onInspectDriverReviews(driver.id)}
                            className="text-xs font-medium text-slate-600 hover:text-teal-700 underline underline-offset-4 whitespace-nowrap cursor-pointer"
                          >
                            Read reviews
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Price & Action Column */}
                    <div className="lg:col-span-3 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-100 lg:pl-5">
                      <div className="lg:text-right">
                        <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                          {formatINR(trip.pricePerSeat)}
                        </p>
                        <p className="text-xs text-slate-500">per seat fuel share</p>
                        <p
                          className={`mt-2 text-xs font-medium flex items-center lg:justify-end gap-1.5 ${
                            isFull ? 'text-rose-700' : 'text-emerald-700'
                          }`}
                        >
                          <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="font-mono tabular-nums">
                            {isFull
                              ? 'All seats booked'
                              : `${trip.availableSeats} ${trip.availableSeats === 1 ? 'seat' : 'seats'} left`}
                          </span>
                        </p>
                      </div>

                      <div className="shrink-0 lg:w-full">
                        {isOwnTrip ? (
                          <button
                            type="button"
                            onClick={onGoToDriverHub}
                            className="w-full px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Manage Your Trip
                          </button>
                        ) : existingRequest ? (
                          <button
                            type="button"
                            onClick={onGoToBookings}
                            className={`w-full px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                              existingRequest.status === 'accepted'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                                : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                            }`}
                          >
                            {existingRequest.status === 'accepted' && (
                              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                            )}
                            {existingRequest.status === 'accepted'
                              ? 'Seat Confirmed'
                              : 'Request Pending'}
                          </button>
                        ) : isFull ? (
                          <button
                            type="button"
                            disabled
                            className="w-full px-4 py-2.5 text-sm font-medium text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed whitespace-nowrap"
                          >
                            Trip Full
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onRequestSeatClick(trip, match)}
                            className="w-full px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Request Seat
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
