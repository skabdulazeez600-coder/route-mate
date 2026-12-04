import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  INITIAL_RATINGS,
  INITIAL_REQUESTS,
  INITIAL_TRIPS,
  INITIAL_USERS,
  computeArrivalTime,
  formatDuration,
} from '../data/seedData';
import { LuggageSize, RideRequest, Trip, TripStatus, UserProfile, UserRating } from '../types';

interface PersistedState {
  activeUserId: string;
  users: UserProfile[];
  trips: Trip[];
  requests: RideRequest[];
  ratings: UserRating[];
}

export interface CreateTripInput {
  origin: string;
  destination: string;
  stops: string[];
  departureDate: string;
  departureTime: string;
  durationMinutes: number;
  distanceKm: number;
  totalSeats: number;
  pricePerSeat: number;
  vehicleModel: string;
  vehiclePlate: string;
  ac: boolean;
  luggage: LuggageSize;
  pickupPoint: string;
  dropPoint: string;
  notes: string;
}

export interface CreateRequestInput {
  tripId: string;
  seatsRequested: number;
  boardingStop: string;
  alightingStop: string;
  message: string;
}

export interface SubmitRatingInput {
  tripId: string;
  toUserId: string;
  roleRated: 'driver' | 'rider';
  score: number;
  punctuality: number;
  communication: number;
  comment: string;
}

function getDefaultState(): PersistedState {
  return {
    activeUserId: INITIAL_USERS[0].id,
    users: INITIAL_USERS,
    trips: INITIAL_TRIPS,
    requests: INITIAL_REQUESTS,
    ratings: INITIAL_RATINGS,
  };
}

export interface ActionResult {
  ok: boolean;
  message: string;
}

export function useRouteMateStore() {
  const [state, setState] = useState<PersistedState>(() => getDefaultState());
  const [databaseReady, setDatabaseReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadFromSupabase() {
      const [usersResult, tripsResult, requestsResult, ratingsResult] = await Promise.all([
        supabase.from('users').select('*'),
        supabase.from('trips').select('*'),
        supabase.from('requests').select('*'),
        supabase.from('ratings').select('*'),
      ]);

      const error = usersResult.error || tripsResult.error || requestsResult.error || ratingsResult.error;
      if (error) {
        console.error('Could not load RouteMate data from Supabase:', error.message);
        if (mounted) setDatabaseReady(true);
        return;
      }

      const users = (usersResult.data || []) as UserProfile[];
      const trips = (tripsResult.data || []) as Trip[];
      const requests = (requestsResult.data || []) as RideRequest[];
      const ratings = (ratingsResult.data || []) as UserRating[];

      if (users.length === 0 && trips.length === 0 && requests.length === 0 && ratings.length === 0) {
        const initial = getDefaultState();
        const usersSeed = await supabase.from('users').upsert(initial.users);
        const tripsSeed = usersSeed.error
          ? null
          : await supabase.from('trips').upsert(initial.trips);
        const requestsSeed = tripsSeed?.error
          ? null
          : await supabase.from('requests').upsert(initial.requests);
        const ratingsSeed = tripsSeed?.error
          ? null
          : await supabase.from('ratings').upsert(initial.ratings);
        const seedError = usersSeed.error || tripsSeed?.error || requestsSeed?.error || ratingsSeed?.error;
        if (seedError) console.error('Could not add sample data:', seedError.message);
        if (mounted) {
          setState(initial);
          setDatabaseReady(true);
        }
        return;
      }

      if (mounted) {
        const availableUsers = users.length ? users : INITIAL_USERS;
        setState({
          activeUserId: availableUsers[0].id,
          users: availableUsers,
          trips,
          requests,
          ratings,
        });
        setDatabaseReady(true);
      }
    }

    loadFromSupabase();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!databaseReady) return;

    async function saveToSupabase() {
      const results = await Promise.all([
        supabase.from('users').upsert(state.users),
        supabase.from('trips').upsert(state.trips),
        supabase.from('requests').upsert(state.requests),
        supabase.from('ratings').upsert(state.ratings),
      ]);
      const error = results.find((result) => result.error)?.error;
      if (error) console.error('Could not save RouteMate data to Supabase:', error.message);
    }

    saveToSupabase();
  }, [state.users, state.trips, state.requests, state.ratings, databaseReady]);

  const activeUser = useMemo(() => {
    return state.users.find((u) => u.id === state.activeUserId) || state.users[0];
  }, [state.users, state.activeUserId]);

  const usersById = useMemo(() => {
    const map: Record<string, UserProfile> = {};
    for (const user of state.users) {
      map[user.id] = user;
    }
    return map;
  }, [state.users]);

  const tripsById = useMemo(() => {
    const map: Record<string, Trip> = {};
    for (const trip of state.trips) {
      map[trip.id] = trip;
    }
    return map;
  }, [state.trips]);

  const getUserRatingStats = useCallback(
    (userId: string) => {
      const received = state.ratings.filter((r) => r.toUserId === userId);
      if (received.length === 0) {
        return { average: 0, count: 0, punctuality: 0, communication: 0 };
      }
      const sum = received.reduce((acc, r) => acc + r.score, 0);
      const pSum = received.reduce((acc, r) => acc + r.punctuality, 0);
      const cSum = received.reduce((acc, r) => acc + r.communication, 0);
      return {
        average: Number((sum / received.length).toFixed(1)),
        count: received.length,
        punctuality: Number((pSum / received.length).toFixed(1)),
        communication: Number((cSum / received.length).toFixed(1)),
      };
    },
    [state.ratings]
  );

  const hasUserRated = useCallback(
    (tripId: string, fromUserId: string, toUserId: string) => {
      return state.ratings.some(
        (r) => r.tripId === tripId && r.fromUserId === fromUserId && r.toUserId === toUserId
      );
    },
    [state.ratings]
  );

  const switchUser = useCallback((userId: string) => {
    setState((prev) => {
      if (!prev.users.some((u) => u.id === userId)) return prev;
      return { ...prev, activeUserId: userId };
    });
  }, []);

  const updateActiveUserProfile = useCallback(
    (updates: Partial<Pick<UserProfile, 'name' | 'homeCity' | 'phone' | 'defaultVehicle' | 'defaultPlate' | 'bio'>>): ActionResult => {
      const trimmedName = updates.name?.trim();
      if (updates.name !== undefined && (!trimmedName || trimmedName.length < 2)) {
        return { ok: false, message: 'Please enter a valid full name.' };
      }

      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== prev.activeUserId) return u;
          const nextName = trimmedName || u.name;
          const parts = nextName.split(/\s+/).filter(Boolean);
          const initials =
            parts.length >= 2
              ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
              : nextName.slice(0, 2).toUpperCase();
          return {
            ...u,
            ...updates,
            name: nextName,
            initials,
          };
        }),
      }));

      return { ok: true, message: 'Profile details updated.' };
    },
    []
  );

  const createTrip = useCallback(
    (input: CreateTripInput): ActionResult => {
      const origin = input.origin.trim();
      const destination = input.destination.trim();
      if (!origin || !destination) {
        return { ok: false, message: 'Origin and destination cities are required.' };
      }
      if (origin.toLowerCase() === destination.toLowerCase()) {
        return { ok: false, message: 'Origin and destination must be different cities.' };
      }
      if (input.totalSeats < 1 || input.totalSeats > 6) {
        return { ok: false, message: 'Available seats must be between 1 and 6.' };
      }
      if (input.pricePerSeat < 50 || input.pricePerSeat > 10000) {
        return { ok: false, message: 'Cost share per seat must be between ₹50 and ₹10,000.' };
      }

      const cleanStops = input.stops
        .map((s) => s.trim())
        .filter(
          (s) =>
            s.length > 0 &&
            s.toLowerCase() !== origin.toLowerCase() &&
            s.toLowerCase() !== destination.toLowerCase()
        );

      const newTrip: Trip = {
        id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        driverId: state.activeUserId,
        origin,
        destination,
        stops: Array.from(new Set(cleanStops)),
        departureDate: input.departureDate,
        departureTime: input.departureTime,
        arrivalTime: computeArrivalTime(input.departureTime, input.durationMinutes),
        estimatedDuration: formatDuration(input.durationMinutes),
        distanceKm: Math.max(10, Math.round(input.distanceKm)),
        totalSeats: input.totalSeats,
        availableSeats: input.totalSeats,
        pricePerSeat: Math.round(input.pricePerSeat),
        vehicleModel: input.vehicleModel.trim() || 'Personal Sedan',
        vehiclePlate: input.vehiclePlate.trim().toUpperCase() || 'TN 01 AA 0000',
        ac: input.ac,
        luggage: input.luggage,
        pickupPoint: input.pickupPoint.trim() || `${origin} Main Highway Junction`,
        dropPoint: input.dropPoint.trim() || `${destination} Central Point`,
        notes: input.notes.trim(),
        status: 'open',
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        trips: [newTrip, ...prev.trips],
      }));

      return {
        ok: true,
        message: `Trip published: ${origin} to ${destination} (${newTrip.totalSeats} seats open).`,
      };
    },
    [state.activeUserId]
  );

  const requestSeat = useCallback(
    (input: CreateRequestInput): ActionResult => {
      const trip = state.trips.find((t) => t.id === input.tripId);
      if (!trip) return { ok: false, message: 'Trip not found.' };
      if (trip.driverId === state.activeUserId) {
        return { ok: false, message: 'You cannot request a seat on your own trip.' };
      }
      if (trip.status !== 'open' || trip.availableSeats < input.seatsRequested) {
        return {
          ok: false,
          message: `Only ${trip.availableSeats} seat(s) currently available on this trip.`,
        };
      }

      const existingActive = state.requests.find(
        (r) =>
          r.tripId === input.tripId &&
          r.riderId === state.activeUserId &&
          (r.status === 'pending' || r.status === 'accepted')
      );
      if (existingActive) {
        return {
          ok: false,
          message: 'You already have an active request or booking for this trip.',
        };
      }

      const now = new Date().toISOString();
      const newReq: RideRequest = {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        tripId: trip.id,
        riderId: state.activeUserId,
        seatsRequested: input.seatsRequested,
        boardingStop: input.boardingStop || trip.origin,
        alightingStop: input.alightingStop || trip.destination,
        totalContribution: trip.pricePerSeat * input.seatsRequested,
        message: input.message.trim(),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        requests: [newReq, ...prev.requests],
      }));

      return {
        ok: true,
        message: `Seat request sent to driver for ${input.boardingStop} → ${input.alightingStop}.`,
      };
    },
    [state.activeUserId, state.requests, state.trips]
  );

  const respondToRequest = useCallback(
    (requestId: string, decision: 'accepted' | 'declined'): ActionResult => {
      const req = state.requests.find((r) => r.id === requestId);
      if (!req) return { ok: false, message: 'Request not found.' };

      const trip = state.trips.find((t) => t.id === req.tripId);
      if (!trip) return { ok: false, message: 'Associated trip not found.' };
      if (trip.driverId !== state.activeUserId) {
        return { ok: false, message: 'Only the trip driver can respond to this request.' };
      }
      if (req.status !== 'pending') {
        return { ok: false, message: 'This request has already been processed.' };
      }

      if (decision === 'accepted' && trip.availableSeats < req.seatsRequested) {
        return {
          ok: false,
          message: `Cannot accept: only ${trip.availableSeats} seat(s) remain open.`,
        };
      }

      const now = new Date().toISOString();
      setState((prev) => {
        const nextTrips = prev.trips.map((t) => {
          if (t.id !== trip.id) return t;
          if (decision !== 'accepted') return t;
          const remaining = Math.max(0, t.availableSeats - req.seatsRequested);
          return {
            ...t,
            availableSeats: remaining,
            status: remaining === 0 ? ('full' as TripStatus) : t.status,
          };
        });

        const nextRequests = prev.requests.map((r) => {
          if (r.id !== requestId) return r;
          return {
            ...r,
            status: decision,
            updatedAt: now,
          };
        });

        return {
          ...prev,
          trips: nextTrips,
          requests: nextRequests,
        };
      });

      return {
        ok: true,
        message:
          decision === 'accepted'
            ? `Accepted ${req.seatsRequested} seat(s). Seat availability updated automatically.`
            : 'Ride request declined.',
      };
    },
    [state.activeUserId, state.requests, state.trips]
  );

  const cancelRequest = useCallback(
    (requestId: string): ActionResult => {
      const req = state.requests.find((r) => r.id === requestId);
      if (!req) return { ok: false, message: 'Booking not found.' };
      if (req.riderId !== state.activeUserId) {
        return { ok: false, message: 'You can only cancel your own booking.' };
      }
      if (req.status !== 'pending' && req.status !== 'accepted') {
        return { ok: false, message: 'Booking cannot be cancelled.' };
      }

      const wasAccepted = req.status === 'accepted';
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        trips: prev.trips.map((t) => {
          if (t.id !== req.tripId || !wasAccepted) return t;
          const restored = Math.min(t.totalSeats, t.availableSeats + req.seatsRequested);
          return {
            ...t,
            availableSeats: restored,
            status: t.status === 'full' && restored > 0 ? 'open' : t.status,
          };
        }),
        requests: prev.requests.map((r) =>
          r.id === requestId ? { ...r, status: 'cancelled', updatedAt: now } : r
        ),
      }));

      return {
        ok: true,
        message: wasAccepted
          ? 'Booking cancelled and seats released back to the trip.'
          : 'Seat request withdrawn.',
      };
    },
    [state.activeUserId, state.requests]
  );

  const updateTripStatus = useCallback(
    (tripId: string, nextStatus: 'completed' | 'cancelled'): ActionResult => {
      const trip = state.trips.find((t) => t.id === tripId);
      if (!trip) return { ok: false, message: 'Trip not found.' };
      if (trip.driverId !== state.activeUserId) {
        return { ok: false, message: 'Only the trip driver can update trip status.' };
      }

      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        trips: prev.trips.map((t) => (t.id === tripId ? { ...t, status: nextStatus } : t)),
        requests: prev.requests.map((r) => {
          if (r.tripId !== tripId) return r;
          if (nextStatus === 'cancelled' && (r.status === 'pending' || r.status === 'accepted')) {
            return { ...r, status: 'cancelled', updatedAt: now };
          }
          if (nextStatus === 'completed' && r.status === 'pending') {
            return { ...r, status: 'declined', updatedAt: now };
          }
          return r;
        }),
      }));

      return {
        ok: true,
        message:
          nextStatus === 'completed'
            ? 'Trip marked as completed. You and confirmed riders can now rate each other.'
            : 'Trip has been cancelled.',
      };
    },
    [state.activeUserId, state.trips]
  );

  const submitRating = useCallback(
    (input: SubmitRatingInput): ActionResult => {
      if (input.toUserId === state.activeUserId) {
        return { ok: false, message: 'You cannot rate yourself.' };
      }
      if (hasUserRated(input.tripId, state.activeUserId, input.toUserId)) {
        return { ok: false, message: 'You have already rated this traveler for this trip.' };
      }
      if (input.score < 1 || input.score > 5) {
        return { ok: false, message: 'Rating score must be between 1 and 5.' };
      }

      const newRating: UserRating = {
        id: `rat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        tripId: input.tripId,
        fromUserId: state.activeUserId,
        toUserId: input.toUserId,
        roleRated: input.roleRated,
        score: input.score,
        punctuality: input.punctuality,
        communication: input.communication,
        comment: input.comment.trim() || 'Smooth, reliable shared journey.',
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        ratings: [newRating, ...prev.ratings],
      }));

      return { ok: true, message: 'Rating published to member profile.' };
    },
    [hasUserRated, state.activeUserId]
  );

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultState();
    setState(fresh);
  }, []);

  const incomingPendingCount = useMemo(() => {
    const myTripIds = new Set(
      state.trips.filter((t) => t.driverId === state.activeUserId).map((t) => t.id)
    );
    return state.requests.filter((r) => myTripIds.has(r.tripId) && r.status === 'pending').length;
  }, [state.requests, state.trips, state.activeUserId]);

  const myBookingsCount = useMemo(() => {
    return state.requests.filter(
      (r) =>
        r.riderId === state.activeUserId &&
        (r.status === 'pending' || r.status === 'accepted')
    ).length;
  }, [state.requests, state.activeUserId]);

  return {
    activeUser,
    users: state.users,
    usersById,
    trips: state.trips,
    tripsById,
    requests: state.requests,
    ratings: state.ratings,
    incomingPendingCount,
    myBookingsCount,
    getUserRatingStats,
    hasUserRated,
    switchUser,
    updateActiveUserProfile,
    createTrip,
    requestSeat,
    respondToRequest,
    cancelRequest,
    updateTripStatus,
    submitRating,
    resetDemoData,
  };
}
