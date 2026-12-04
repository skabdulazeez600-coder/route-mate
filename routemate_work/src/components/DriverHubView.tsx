import { Check, CheckCircle2, Phone, Plus, Star, X } from 'lucide-react';
import { useMemo } from 'react';
import { formatDateShort, formatINR } from '../data/seedData';
import { RideRequest, Trip, UserProfile } from '../types';
import { Avatar } from './Avatar';
import { RouteLineVisual } from './RouteLineVisual';

interface DriverHubViewProps {
  activeUser: UserProfile;
  trips: Trip[];
  requests: RideRequest[];
  usersById: Record<string, UserProfile>;
  driverRatingAverage: number;
  driverRatingCount: number;
  hasUserRated: (tripId: string, fromUserId: string, toUserId: string) => boolean;
  onRespondToRequest: (requestId: string, decision: 'accepted' | 'declined') => void;
  onUpdateTripStatus: (tripId: string, status: 'completed' | 'cancelled') => void;
  onOpenCreateTrip: () => void;
  onOpenRateModal: (trip: Trip, targetUser: UserProfile, roleRated: 'driver' | 'rider') => void;
}

export function DriverHubView({
  activeUser,
  trips,
  requests,
  usersById,
  driverRatingAverage,
  driverRatingCount,
  hasUserRated,
  onRespondToRequest,
  onUpdateTripStatus,
  onOpenCreateTrip,
  onOpenRateModal,
}: DriverHubViewProps) {
  const myTrips = useMemo(() => {
    return trips
      .filter((t) => t.driverId === activeUser.id)
      .sort((a, b) => {
        const rank = (status: Trip['status']) =>
          status === 'open' || status === 'full' ? 0 : status === 'completed' ? 1 : 2;
        const diff = rank(a.status) - rank(b.status);
        if (diff !== 0) return diff;
        return a.departureDate.localeCompare(b.departureDate);
      });
  }, [trips, activeUser.id]);

  const myTripIds = useMemo(() => new Set(myTrips.map((t) => t.id)), [myTrips]);

  const incomingRequests = useMemo(() => {
    return requests
      .filter((r) => myTripIds.has(r.tripId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [requests, myTripIds]);

  const pendingRequests = useMemo(
    () => incomingRequests.filter((r) => r.status === 'pending'),
    [incomingRequests]
  );

  const summary = useMemo(() => {
    const activeTripsCount = myTrips.filter((t) => t.status === 'open' || t.status === 'full').length;
    const confirmedSeats = incomingRequests
      .filter((r) => r.status === 'accepted')
      .reduce((sum, r) => sum + r.seatsRequested, 0);
    const totalContributions = incomingRequests
      .filter((r) => r.status === 'accepted')
      .reduce((sum, r) => sum + r.totalContribution, 0);
    return {
      activeTripsCount,
      pendingCount: pendingRequests.length,
      confirmedSeats,
      totalContributions,
    };
  }, [myTrips, incomingRequests, pendingRequests]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Driver Hub
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review incoming seat requests, monitor live seat occupancy, and mark trips completed when you arrive.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateTrip}
          className="px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Post New Trip
        </button>
      </div>

      {/* Driver Metrics Strip */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <p className="text-xs text-slate-500">Active upcoming trips</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {summary.activeTripsCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Pending requests</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-700">
            {summary.pendingCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Confirmed seats shared</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            {summary.confirmedSeats}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Member rating</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {driverRatingCount > 0 ? `${driverRatingAverage.toFixed(1)} ★` : 'New'}
          </p>
        </div>
      </div>

      {/* Pending Requests Action Queue */}
      {pendingRequests.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Pending Seat Requests ({pendingRequests.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Accepting a request reserves seats immediately and shares your pickup contact with the co-traveler.
            </p>
          </div>

          <div className="space-y-3">
            {pendingRequests.map((req) => {
              const trip = myTrips.find((t) => t.id === req.tripId);
              const rider = usersById[req.riderId];
              if (!trip || !rider) return null;
              const enoughSeats = trip.availableSeats >= req.seatsRequested;

              return (
                <div
                  key={req.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Avatar user={rider} size="md" />
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                        <span className="font-semibold text-slate-900">{rider.name}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono text-xs tabular-nums text-slate-700">
                          {req.seatsRequested} {req.seatsRequested === 1 ? 'seat' : 'seats'}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono text-xs tabular-nums font-semibold text-teal-800">
                          {formatINR(req.totalContribution)} share
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">
                        Trip: <span className="font-medium text-slate-800">{trip.origin} → {trip.destination}</span>{' '}
                        ({formatDateShort(trip.departureDate)}, <span className="font-mono">{trip.departureTime}</span>) · Boarding{' '}
                        <span className="font-medium">{req.boardingStop}</span> → Alighting{' '}
                        <span className="font-medium">{req.alightingStop}</span>
                      </p>

                      {req.message && (
                        <p className="text-xs text-slate-500 leading-relaxed">
                          “{req.message}”
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRespondToRequest(req.id, 'declined')}
                      className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      Decline
                    </button>
                    <button
                      type="button"
                      disabled={!enoughSeats}
                      onClick={() => onRespondToRequest(req.id, 'accepted')}
                      className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                        enoughSeats
                          ? 'text-white bg-teal-700 hover:bg-teal-800 cursor-pointer'
                          : 'text-slate-400 bg-slate-100 cursor-not-allowed'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      {enoughSeats ? 'Accept Seat' : 'Not Enough Seats'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Driver's Published Trips */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-slate-900">
          Your Registered Trips ({myTrips.length})
        </h2>

        {myTrips.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
            <h3 className="font-display text-xl font-semibold text-slate-900">
              You have not posted any car trips yet
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Driving to Nellore, Tirupati, Bengaluru, or another nearby city? Register your upcoming journey so co-travelers on the same route can request empty seats.
            </p>
            <button
              type="button"
              onClick={onOpenCreateTrip}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
            >
              Post Your First Trip
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {myTrips.map((trip) => {
              const tripRequests = incomingRequests.filter((r) => r.tripId === trip.id);
              const acceptedRiders = tripRequests.filter((r) => r.status === 'accepted');
              const bookedSeats = trip.totalSeats - trip.availableSeats;
              const isActive = trip.status === 'open' || trip.status === 'full';

              const statusLabel =
                trip.status === 'open'
                  ? 'Open for requests'
                  : trip.status === 'full'
                    ? 'Full — all seats booked'
                    : trip.status === 'completed'
                      ? 'Completed'
                      : 'Cancelled';

              const statusTone =
                trip.status === 'open'
                  ? 'text-emerald-700'
                  : trip.status === 'full'
                    ? 'text-teal-800'
                    : trip.status === 'completed'
                      ? 'text-slate-700'
                      : 'text-rose-700';

              return (
                <article
                  key={trip.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <span className={`font-semibold ${statusTone}`}>{statusLabel}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono tabular-nums text-slate-700">
                          {formatDateShort(trip.departureDate)} · {trip.departureTime} → {trip.arrivalTime}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-slate-500">
                          {trip.vehicleModel} ({trip.vehiclePlate})
                        </span>
                      </div>

                      <RouteLineVisual
                        origin={trip.origin}
                        destination={trip.destination}
                        stops={trip.stops}
                      />

                      <p className="text-xs text-slate-500">
                        Pickup: {trip.pickupPoint} · Drop: {trip.dropPoint}
                      </p>
                    </div>

                    <div className="flex flex-wrap lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0">
                      <div className="lg:text-right font-mono tabular-nums">
                        <p className="text-xl font-semibold text-slate-900">
                          {formatINR(trip.pricePerSeat)} / seat
                        </p>
                        <p className="text-xs text-slate-600">
                          {bookedSeats} of {trip.totalSeats} seats filled
                        </p>
                      </div>

                      {isActive && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateTripStatus(trip.id, 'completed')}
                            className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Mark Completed
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateTripStatus(trip.id, 'cancelled')}
                            className="px-3 py-1.5 text-xs font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Cancel Trip
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Seat Occupancy Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Seat occupancy</span>
                      <span className="font-mono tabular-nums">
                        {trip.availableSeats} open / {trip.totalSeats} total
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-1.5 max-w-xs">
                      {Array.from({ length: trip.totalSeats }, (_, idx) => {
                        const occupied = idx < bookedSeats;
                        return (
                          <div
                            key={idx}
                            aria-label={occupied ? 'Booked seat' : 'Open seat'}
                            className={`h-2 rounded-xs ${
                              occupied ? 'bg-teal-700' : 'bg-slate-200'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Confirmed Co-Travelers List */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <h3 className="text-xs font-semibold text-slate-700">
                      Confirmed Co-Travelers ({acceptedRiders.length})
                    </h3>

                    {acceptedRiders.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No confirmed passengers on this trip yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {acceptedRiders.map((req) => {
                          const rider = usersById[req.riderId];
                          if (!rider) return null;
                          const rated = hasUserRated(trip.id, activeUser.id, rider.id);

                          return (
                            <div
                              key={req.id}
                              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <Avatar user={rider} size="sm" />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                                    <span className="font-medium text-slate-900">{rider.name}</span>
                                    <span aria-hidden="true" className="text-slate-300">·</span>
                                    <span className="text-xs text-slate-600">
                                      {req.boardingStop} → {req.alightingStop}
                                    </span>
                                    <span aria-hidden="true" className="text-slate-300">·</span>
                                    <span className="font-mono text-xs tabular-nums text-slate-700">
                                      {req.seatsRequested} {req.seatsRequested === 1 ? 'seat' : 'seats'} ({formatINR(req.totalContribution)})
                                    </span>
                                  </div>
                                  <p className="text-xs font-mono tabular-nums text-teal-800 inline-flex items-center gap-1 mt-0.5">
                                    <Phone className="w-3 h-3" aria-hidden="true" />
                                    {rider.phone}
                                  </p>
                                </div>
                              </div>

                              {trip.status === 'completed' && (
                                <div className="shrink-0">
                                  {rated ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                                      Rated
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => onOpenRateModal(trip, rider, 'rider')}
                                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
                                    >
                                      Rate Co-Traveler
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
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
