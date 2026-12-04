import { CheckCircle2, Clock, Phone, Star, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDateShort, formatINR } from '../data/seedData';
import { RideRequest, Trip, UserProfile } from '../types';
import { Avatar } from './Avatar';
import { RouteLineVisual } from './RouteLineVisual';

interface MyBookingsViewProps {
  activeUserId: string;
  requests: RideRequest[];
  tripsById: Record<string, Trip>;
  usersById: Record<string, UserProfile>;
  hasUserRated: (tripId: string, fromUserId: string, toUserId: string) => boolean;
  onCancelRequest: (requestId: string) => void;
  onOpenRateModal: (trip: Trip, targetUser: UserProfile, roleRated: 'driver' | 'rider') => void;
  onGoToFindRides: () => void;
}

type BookingFilter = 'all' | 'active' | 'completed' | 'closed';

export function MyBookingsView({
  activeUserId,
  requests,
  tripsById,
  usersById,
  hasUserRated,
  onCancelRequest,
  onOpenRateModal,
  onGoToFindRides,
}: MyBookingsViewProps) {
  const [filter, setFilter] = useState<BookingFilter>('all');

  const myRequests = useMemo(() => {
    return requests
      .filter((r) => r.riderId === activeUserId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [requests, activeUserId]);

  const filteredRequests = useMemo(() => {
    return myRequests.filter((req) => {
      const trip = tripsById[req.tripId];
      if (!trip) return false;
      if (filter === 'active') {
        return (
          (req.status === 'pending' || req.status === 'accepted') &&
          (trip.status === 'open' || trip.status === 'full')
        );
      }
      if (filter === 'completed') {
        return trip.status === 'completed' && req.status === 'accepted';
      }
      if (filter === 'closed') {
        return req.status === 'declined' || req.status === 'cancelled' || trip.status === 'cancelled';
      }
      return true;
    });
  }, [myRequests, tripsById, filter]);

  const stats = useMemo(() => {
    let pending = 0;
    let confirmed = 0;
    let completed = 0;
    for (const req of myRequests) {
      const trip = tripsById[req.tripId];
      if (!trip) continue;
      if (req.status === 'pending' && trip.status !== 'cancelled') pending += 1;
      if (req.status === 'accepted' && trip.status !== 'completed' && trip.status !== 'cancelled') {
        confirmed += 1;
      }
      if (req.status === 'accepted' && trip.status === 'completed') completed += 1;
    }
    return { pending, confirmed, completed };
  }, [myRequests, tripsById]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            My Bookings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track seat requests, view driver pickup contacts after acceptance, and rate completed trips.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter bookings"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Upcoming' },
              { id: 'completed', label: 'Completed' },
              { id: 'closed', label: 'Cancelled / Declined' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === item.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary metrics strip */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-3 divide-x divide-slate-200">
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500">Confirmed upcoming</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            {stats.confirmed}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500">Awaiting approval</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-700">
            {stats.pending}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500">Completed journeys</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {stats.completed}
          </p>
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            No bookings in this view
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Search available intercity car trips to request an empty seat and coordinate directly with drivers along your route.
          </p>
          <button
            type="button"
            onClick={onGoToFindRides}
            className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
          >
            Find Available Rides
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => {
            const trip = tripsById[req.tripId];
            if (!trip) return null;
            const driver = usersById[trip.driverId];
            const alreadyRated = driver ? hasUserRated(trip.id, activeUserId, driver.id) : false;
            const isTripCompleted = trip.status === 'completed';
            const isTripCancelled = trip.status === 'cancelled';

            let statusText = 'Pending driver approval';
            let statusColor = 'text-amber-700';
            let StatusIcon = Clock;

            if (isTripCancelled || req.status === 'cancelled') {
              statusText = isTripCancelled ? 'Trip cancelled by driver' : 'Cancelled by you';
              statusColor = 'text-slate-500';
              StatusIcon = XCircle;
            } else if (req.status === 'declined') {
              statusText = 'Request declined';
              statusColor = 'text-rose-700';
              StatusIcon = XCircle;
            } else if (req.status === 'accepted' && isTripCompleted) {
              statusText = 'Journey completed';
              statusColor = 'text-slate-800';
              StatusIcon = CheckCircle2;
            } else if (req.status === 'accepted') {
              statusText = 'Seat confirmed';
              statusColor = 'text-emerald-700';
              StatusIcon = CheckCircle2;
            }

            return (
              <article
                key={req.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-2 min-w-0">
                    <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusColor}`}>
                      <StatusIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{statusText}</span>
                    </div>

                    <RouteLineVisual
                      origin={trip.origin}
                      destination={trip.destination}
                      stops={trip.stops}
                      highlightedBoarding={req.boardingStop}
                      highlightedAlighting={req.alightingStop}
                    />

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                      <span className="font-mono tabular-nums text-slate-900 font-medium">
                        {formatDateShort(trip.departureDate)} · {trip.departureTime}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Segment: {req.boardingStop} → {req.alightingStop}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {req.seatsRequested} {req.seatsRequested === 1 ? 'seat' : 'seats'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{trip.vehicleModel}</span>
                    </div>
                  </div>

                  <div className="lg:text-right shrink-0">
                    <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                      {formatINR(req.totalContribution)}
                    </p>
                    <p className="text-xs text-slate-500">agreed travel contribution</p>
                  </div>
                </div>

                {/* Pickup details & Driver info */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-5 flex items-center gap-3">
                    {driver && <Avatar user={driver} size="md" />}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {driver ? driver.name : 'Driver'}
                      </p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        {trip.vehiclePlate} · {trip.ac ? 'AC' : 'Non-AC'}
                      </p>
                      {req.status === 'accepted' && !isTripCancelled && driver && (
                        <p className="mt-1 text-xs font-mono tabular-nums text-teal-800 font-medium inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{driver.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-4 text-xs text-slate-600 space-y-1">
                    <p>
                      <span className="text-slate-400">Pickup:</span> {trip.pickupPoint}
                    </p>
                    <p>
                      <span className="text-slate-400">Drop:</span> {trip.dropPoint}
                    </p>
                    {req.message && (
                      <p className="text-slate-500 italic">“{req.message}”</p>
                    )}
                  </div>

                  <div className="md:col-span-3 flex flex-wrap md:justify-end gap-2.5">
                    {req.status === 'pending' && !isTripCancelled && !isTripCompleted && (
                      <button
                        type="button"
                        onClick={() => onCancelRequest(req.id)}
                        className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Withdraw Request
                      </button>
                    )}

                    {req.status === 'accepted' && !isTripCancelled && !isTripCompleted && (
                      <button
                        type="button"
                        onClick={() => onCancelRequest(req.id)}
                        className="px-3.5 py-2 text-xs font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Cancel Seat
                      </button>
                    )}

                    {req.status === 'accepted' && isTripCompleted && driver && (
                      alreadyRated ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                          Driver rated
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenRateModal(trip, driver, 'driver')}
                          className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Rate Driver
                        </button>
                      )
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
