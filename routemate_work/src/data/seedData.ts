import { RouteMatchResult, RideRequest, Trip, UserProfile, UserRating } from '../types';

export const HERO_HIGHWAY_IMAGE = '/src/assets/images/hero_intercity_highway_1795935556570.jpg';

export const POPULAR_CITIES = [
  'Chennai',
  'Nellore',
  'Gudur',
  'Sullurpeta',
  'Tada',
  'Tirupati',
  'Bengaluru',
  'Vellore',
  'Krishnagiri',
  'Hosur',
  'Pondicherry',
  'Mahabalipuram',
  'Vijayawada',
  'Hyderabad',
  'Suryapet',
  'Coimbatore',
  'Palakkad',
  'Kochi',
  'Ongole',
  'Madurai',
];

export interface CorridorPreset {
  origin: string;
  destination: string;
  stops: string[];
  distanceKm: number;
  durationMinutes: number;
  suggestedFare: number;
  highwayLabel: string;
}

export const CORRIDOR_PRESETS: CorridorPreset[] = [
  {
    origin: 'Chennai',
    destination: 'Nellore',
    stops: ['Tada', 'Sullurpeta', 'Gudur'],
    distanceKm: 175,
    durationMinutes: 195,
    suggestedFare: 400,
    highwayLabel: 'NH-16 Coastal Corridor',
  },
  {
    origin: 'Nellore',
    destination: 'Chennai',
    stops: ['Gudur', 'Sullurpeta', 'Tada'],
    distanceKm: 175,
    durationMinutes: 195,
    suggestedFare: 400,
    highwayLabel: 'NH-16 Coastal Corridor',
  },
  {
    origin: 'Chennai',
    destination: 'Tirupati',
    stops: ['Tiruvallur', 'Puttur'],
    distanceKm: 138,
    durationMinutes: 180,
    suggestedFare: 320,
    highwayLabel: 'NH-716 Temple Route',
  },
  {
    origin: 'Chennai',
    destination: 'Bengaluru',
    stops: ['Sriperumbudur', 'Vellore', 'Krishnagiri', 'Hosur'],
    distanceKm: 348,
    durationMinutes: 350,
    suggestedFare: 720,
    highwayLabel: 'NH-48 Express Corridor',
  },
  {
    origin: 'Chennai',
    destination: 'Pondicherry',
    stops: ['Mahabalipuram', 'Kalpakkam'],
    distanceKm: 155,
    durationMinutes: 185,
    suggestedFare: 340,
    highwayLabel: 'East Coast Road (ECR)',
  },
  {
    origin: 'Vijayawada',
    destination: 'Hyderabad',
    stops: ['Kodad', 'Suryapet', 'Choutuppal'],
    distanceKm: 274,
    durationMinutes: 275,
    suggestedFare: 580,
    highwayLabel: 'NH-65 Deccan Highway',
  },
  {
    origin: 'Coimbatore',
    destination: 'Kochi',
    stops: ['Palakkad', 'Thrissur'],
    distanceKm: 192,
    durationMinutes: 245,
    suggestedFare: 450,
    highwayLabel: 'NH-544 Western Ghats',
  },
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'user-arjun',
    name: 'Arjun Menon',
    homeCity: 'Chennai',
    phone: '+91 98401 44218',
    avatarUrl: '/src/assets/images/driver_avatar_arjun_1795935556397.jpg',
    initials: 'AM',
    defaultVehicle: 'Hyundai Creta SX (Silver)',
    defaultPlate: 'TN 09 CX 4821',
    verifiedId: true,
    joinedYear: 2024,
    bio: 'Product engineer driving between Chennai and Nellore most weekends to visit family. Punctual departures, light music, AC always on.',
  },
  {
    id: 'user-meera',
    name: 'Meera Krishnan',
    homeCity: 'Chennai',
    phone: '+91 94442 78103',
    initials: 'MK',
    verifiedId: true,
    joinedYear: 2025,
    bio: 'Clinical researcher travelling regularly along the Chennai–Nellore and Chennai–Tirupati routes. Prefers quiet, reliable daytime carpools.',
  },
  {
    id: 'user-kavya',
    name: 'Kavya Subramanian',
    homeCity: 'Chennai',
    phone: '+91 98408 31942',
    avatarUrl: '/src/assets/images/driver_avatar_kavya_1795935557382.jpg',
    initials: 'KS',
    defaultVehicle: 'Honda City VX (Pearl White)',
    defaultPlate: 'TN 07 DB 1190',
    verifiedId: true,
    joinedYear: 2023,
    bio: 'Architect handling site visits in Nellore, Tirupati, and Bengaluru. Clean sedan with generous boot space for medium suitcases.',
  },
  {
    id: 'user-rohan',
    name: 'Dr. Rohan Nair',
    homeCity: 'Vijayawada',
    phone: '+91 97014 66290',
    avatarUrl: '/src/assets/images/driver_avatar_rohan_1795935559070.jpg',
    initials: 'RN',
    defaultVehicle: 'Tata Nexon EV (Daytona Grey)',
    defaultPlate: 'AP 39 KQ 7402',
    verifiedId: true,
    joinedYear: 2024,
    bio: 'Consultant physician commuting between Nellore, Vijayawada, and Hyderabad. Calm highway driver with flexible highway pickup stops.',
  },
  {
    id: 'user-karthik',
    name: 'Karthik Reddy',
    homeCity: 'Nellore',
    phone: '+91 99621 50417',
    initials: 'KR',
    defaultVehicle: 'Maruti Suzuki Baleno Alpha',
    defaultPlate: 'AP 26 BM 3319',
    verifiedId: true,
    joinedYear: 2025,
    bio: 'Operations lead commuting between Nellore and Chennai twice a week. Happy to pick up co-travelers at Gudur or Sullurpeta bypass.',
  },
];

// Use upcoming dates relative to current environment (2026-11-29 / 2026-11-30 / 2026-12-01)
export const INITIAL_TRIPS: Trip[] = [
  {
    id: 'trip-chn-nlr-1',
    driverId: 'user-arjun',
    origin: 'Chennai',
    destination: 'Nellore',
    stops: ['Tada', 'Sullurpeta', 'Gudur'],
    departureDate: '2026-11-29',
    departureTime: '06:30',
    arrivalTime: '09:45',
    estimatedDuration: '3h 15m',
    distanceKm: 175,
    totalSeats: 3,
    availableSeats: 2,
    pricePerSeat: 380,
    vehicleModel: 'Hyundai Creta SX (Silver)',
    vehiclePlate: 'TN 09 CX 4821',
    ac: true,
    luggage: 'Medium',
    pickupPoint: 'Koyambedu Metro Gate B / Madhavaram Roundabout',
    dropPoint: 'Nellore Atmakur Bus Stand / VRC Centre',
    notes: 'Non-stop highway cruise via NH-16 with one quick 10-minute coffee halt near Sullurpeta.',
    status: 'open',
    createdAt: '2026-11-27T09:15:00Z',
  },
  {
    id: 'trip-chn-nlr-2',
    driverId: 'user-kavya',
    origin: 'Chennai',
    destination: 'Nellore',
    stops: ['Tada', 'Gudur'],
    departureDate: '2026-11-29',
    departureTime: '14:15',
    arrivalTime: '17:30',
    estimatedDuration: '3h 15m',
    distanceKm: 175,
    totalSeats: 3,
    availableSeats: 3,
    pricePerSeat: 420,
    vehicleModel: 'Honda City VX (Pearl White)',
    vehiclePlate: 'TN 07 DB 1190',
    ac: true,
    luggage: 'Large',
    pickupPoint: 'Guindy Kathipara / Anna Nagar Tower',
    dropPoint: 'Nellore Children’s Park Main Road',
    notes: 'Direct afternoon drive. Comfortable rear legroom, strictly non-smoking cabin.',
    status: 'open',
    createdAt: '2026-11-27T14:20:00Z',
  },
  {
    id: 'trip-nlr-chn-3',
    driverId: 'user-karthik',
    origin: 'Nellore',
    destination: 'Chennai',
    stops: ['Gudur', 'Sullurpeta', 'Tada'],
    departureDate: '2026-11-30',
    departureTime: '07:00',
    arrivalTime: '10:20',
    estimatedDuration: '3h 20m',
    distanceKm: 175,
    totalSeats: 3,
    availableSeats: 2,
    pricePerSeat: 360,
    vehicleModel: 'Maruti Suzuki Baleno Alpha',
    vehiclePlate: 'AP 26 BM 3319',
    ac: true,
    luggage: 'Small',
    pickupPoint: 'Nellore Magunta Layout Bypass',
    dropPoint: 'Chennai Central / Egmore / Tidel Park',
    notes: 'Monday morning office commute back to Chennai. Can drop anywhere along OMR or Anna Salai.',
    status: 'open',
    createdAt: '2026-11-28T06:00:00Z',
  },
  {
    id: 'trip-chn-tpt-4',
    driverId: 'user-kavya',
    origin: 'Chennai',
    destination: 'Tirupati',
    stops: ['Tiruvallur', 'Puttur'],
    departureDate: '2026-11-30',
    departureTime: '08:00',
    arrivalTime: '11:00',
    estimatedDuration: '3h 00m',
    distanceKm: 138,
    totalSeats: 3,
    availableSeats: 3,
    pricePerSeat: 320,
    vehicleModel: 'Honda City VX (Pearl White)',
    vehiclePlate: 'TN 07 DB 1190',
    ac: true,
    luggage: 'Medium',
    pickupPoint: 'Porur Toll Plaza / Poonamallee Bypass',
    dropPoint: 'Tirupati Alipiri Gate / RTC Circle',
    notes: 'Morning departure avoiding peak city traffic. Ideal when direct trains are waitlisted.',
    status: 'open',
    createdAt: '2026-11-28T07:30:00Z',
  },
  {
    id: 'trip-chn-blr-5',
    driverId: 'user-arjun',
    origin: 'Chennai',
    destination: 'Bengaluru',
    stops: ['Vellore', 'Krishnagiri', 'Hosur'],
    departureDate: '2026-12-01',
    departureTime: '05:45',
    arrivalTime: '11:30',
    estimatedDuration: '5h 45m',
    distanceKm: 348,
    totalSeats: 3,
    availableSeats: 3,
    pricePerSeat: 680,
    vehicleModel: 'Hyundai Creta SX (Silver)',
    vehiclePlate: 'TN 09 CX 4821',
    ac: true,
    luggage: 'Large',
    pickupPoint: 'Sriperumbudur Toll / Porur Junction',
    dropPoint: 'Electronic City Phase 1 / Silk Board',
    notes: 'Early start for smooth NH-48 cruising. Breakfast stop at Murugan Idli Shop near Krishnagiri.',
    status: 'open',
    createdAt: '2026-11-28T11:00:00Z',
  },
  {
    id: 'trip-vja-hyd-6',
    driverId: 'user-rohan',
    origin: 'Vijayawada',
    destination: 'Hyderabad',
    stops: ['Kodad', 'Suryapet'],
    departureDate: '2026-11-29',
    departureTime: '16:30',
    arrivalTime: '21:05',
    estimatedDuration: '4h 35m',
    distanceKm: 274,
    totalSeats: 3,
    availableSeats: 2,
    pricePerSeat: 550,
    vehicleModel: 'Tata Nexon EV (Daytona Grey)',
    vehiclePlate: 'AP 39 KQ 7402',
    ac: true,
    luggage: 'Medium',
    pickupPoint: 'Benz Circle, Vijayawada',
    dropPoint: 'LB Nagar / Gachibowli ORR',
    notes: 'Quiet electric highway ride with one 15-minute fast-charge tea break at Suryapet.',
    status: 'open',
    createdAt: '2026-11-28T08:15:00Z',
  },
  {
    id: 'trip-chn-nlr-past',
    driverId: 'user-kavya',
    origin: 'Chennai',
    destination: 'Nellore',
    stops: ['Tada', 'Sullurpeta', 'Gudur'],
    departureDate: '2026-11-22',
    departureTime: '07:15',
    arrivalTime: '10:30',
    estimatedDuration: '3h 15m',
    distanceKm: 175,
    totalSeats: 3,
    availableSeats: 1,
    pricePerSeat: 400,
    vehicleModel: 'Honda City VX (Pearl White)',
    vehiclePlate: 'TN 07 DB 1190',
    ac: true,
    luggage: 'Medium',
    pickupPoint: 'Anna Nagar West Depot',
    dropPoint: 'Nellore VRC Centre',
    notes: 'Completed weekend trip along NH-16.',
    status: 'completed',
    createdAt: '2026-11-19T12:00:00Z',
  },
];

export const INITIAL_REQUESTS: RideRequest[] = [
  {
    id: 'req-1',
    tripId: 'trip-chn-nlr-1',
    riderId: 'user-meera',
    seatsRequested: 1,
    boardingStop: 'Chennai',
    alightingStop: 'Nellore',
    totalContribution: 380,
    message: 'Hi Arjun, trains for tomorrow morning are full. I have one cabin backpack and can meet at Koyambedu Metro Gate B by 06:20.',
    status: 'pending',
    createdAt: '2026-11-28T16:10:00Z',
    updatedAt: '2026-11-28T16:10:00Z',
  },
  {
    id: 'req-2',
    tripId: 'trip-chn-nlr-1',
    riderId: 'user-rohan',
    seatsRequested: 1,
    boardingStop: 'Chennai',
    alightingStop: 'Gudur',
    totalContribution: 380,
    message: 'Joining from Madhavaram up to Gudur bypass junction. Happy to contribute the full seat share.',
    status: 'accepted',
    createdAt: '2026-11-28T10:30:00Z',
    updatedAt: '2026-11-28T11:05:00Z',
  },
  {
    id: 'req-3',
    tripId: 'trip-chn-nlr-past',
    riderId: 'user-arjun',
    seatsRequested: 1,
    boardingStop: 'Chennai',
    alightingStop: 'Nellore',
    totalContribution: 400,
    message: 'Car was in service this week—would love to join your Saturday morning drive to Nellore.',
    status: 'accepted',
    createdAt: '2026-11-20T18:00:00Z',
    updatedAt: '2026-11-20T19:15:00Z',
  },
  {
    id: 'req-4',
    tripId: 'trip-nlr-chn-3',
    riderId: 'user-meera',
    seatsRequested: 1,
    boardingStop: 'Nellore',
    alightingStop: 'Chennai',
    totalContribution: 360,
    message: 'Returning to Chennai Monday morning. Can wait at Magunta Layout bypass.',
    status: 'accepted',
    createdAt: '2026-11-28T13:20:00Z',
    updatedAt: '2026-11-28T14:00:00Z',
  },
];

export const INITIAL_RATINGS: UserRating[] = [
  {
    id: 'rat-1',
    tripId: 'trip-chn-nlr-past',
    fromUserId: 'user-kavya',
    toUserId: 'user-arjun',
    roleRated: 'rider',
    score: 5,
    punctuality: 5,
    communication: 5,
    comment: 'Arjun reached the pickup point five minutes early and was a thoughtful, respectful co-traveler throughout the Chennai–Nellore drive.',
    createdAt: '2026-11-22T12:10:00Z',
  },
  {
    id: 'rat-2',
    tripId: 'trip-chn-nlr-1',
    fromUserId: 'user-karthik',
    toUserId: 'user-arjun',
    roleRated: 'driver',
    score: 5,
    punctuality: 5,
    communication: 5,
    comment: 'Smooth highway driving on NH-16, clean car, and exact departure time. Saved nearly two hours compared to waiting for a bus.',
    createdAt: '2026-11-15T11:45:00Z',
  },
  {
    id: 'rat-3',
    tripId: 'trip-chn-nlr-2',
    fromUserId: 'user-meera',
    toUserId: 'user-kavya',
    roleRated: 'driver',
    score: 5,
    punctuality: 5,
    communication: 5,
    comment: 'Kavya coordinated pickup points clearly and drove very safely. Highly recommended on the Chennai–Nellore route.',
    createdAt: '2026-11-12T18:30:00Z',
  },
  {
    id: 'rat-4',
    tripId: 'trip-vja-hyd-6',
    fromUserId: 'user-karthik',
    toUserId: 'user-rohan',
    roleRated: 'driver',
    score: 4,
    punctuality: 4,
    communication: 5,
    comment: 'Very comfortable EV ride to Hyderabad. Brief 15-minute charging stop at Suryapet was communicated in advance.',
    createdAt: '2026-11-10T22:00:00Z',
  },
  {
    id: 'rat-5',
    tripId: 'trip-nlr-chn-3',
    fromUserId: 'user-rohan',
    toUserId: 'user-karthik',
    roleRated: 'driver',
    score: 5,
    punctuality: 5,
    communication: 4,
    comment: 'Easy pickup at Gudur bypass and dropped me right near Egmore. Fair cost split and great reliability.',
    createdAt: '2026-11-08T14:00:00Z',
  },
];

export function normalizePlace(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Smart route-based matcher:
 * Matches direct Origin -> Destination AND ordered intermediate stops along the driver's highway corridor.
 */
export function matchTripRoute(
  trip: Trip,
  originQuery: string,
  destinationQuery: string
): RouteMatchResult {
  const fullRoute = [trip.origin, ...trip.stops, trip.destination];
  const oq = normalizePlace(originQuery);
  const dq = normalizePlace(destinationQuery);

  if (!oq && !dq) {
    return {
      matched: true,
      matchType: 'all',
      matchedBoardingStop: trip.origin,
      matchedAlightingStop: trip.destination,
      segmentStops: fullRoute,
    };
  }

  const findStopIndex = (query: string) =>
    fullRoute.findIndex((stop) => normalizePlace(stop).includes(query));

  if (oq && dq) {
    const startIdx = findStopIndex(oq);
    const endIdx = fullRoute.findIndex(
      (stop, idx) => idx > startIdx && normalizePlace(stop).includes(dq)
    );

    if (startIdx !== -1 && endIdx !== -1 && startIdx < endIdx) {
      const isExact = startIdx === 0 && endIdx === fullRoute.length - 1;
      return {
        matched: true,
        matchType: isExact ? 'exact' : 'corridor',
        matchedBoardingStop: fullRoute[startIdx],
        matchedAlightingStop: fullRoute[endIdx],
        segmentStops: fullRoute.slice(startIdx, endIdx + 1),
      };
    }

    return {
      matched: false,
      matchType: 'exact',
      matchedBoardingStop: trip.origin,
      matchedAlightingStop: trip.destination,
      segmentStops: fullRoute,
    };
  }

  if (oq) {
    const startIdx = findStopIndex(oq);
    if (startIdx !== -1 && startIdx < fullRoute.length - 1) {
      return {
        matched: true,
        matchType: 'origin-only',
        matchedBoardingStop: fullRoute[startIdx],
        matchedAlightingStop: trip.destination,
        segmentStops: fullRoute.slice(startIdx),
      };
    }
    return {
      matched: false,
      matchType: 'origin-only',
      matchedBoardingStop: trip.origin,
      matchedAlightingStop: trip.destination,
      segmentStops: fullRoute,
    };
  }

  const endIdx = findStopIndex(dq);
  if (endIdx > 0) {
    return {
      matched: true,
      matchType: 'destination-only',
      matchedBoardingStop: trip.origin,
      matchedAlightingStop: fullRoute[endIdx],
      segmentStops: fullRoute.slice(0, endIdx + 1),
    };
  }

  return {
    matched: false,
    matchType: 'destination-only',
    matchedBoardingStop: trip.origin,
    matchedAlightingStop: trip.destination,
    segmentStops: fullRoute,
  };
}

export function estimateRouteDetails(origin: string, destination: string): CorridorPreset | null {
  const oq = normalizePlace(origin);
  const dq = normalizePlace(destination);
  if (!oq || !dq) return null;

  return (
    CORRIDOR_PRESETS.find(
      (preset) =>
        normalizePlace(preset.origin) === oq && normalizePlace(preset.destination) === dq
    ) || null
  );
}

export function computeArrivalTime(departureTime: string, durationMinutes: number): string {
  const [hoursStr, minsStr] = departureTime.split(':');
  const h = Number(hoursStr);
  const m = Number(minsStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return '10:00';
  const total = (h * 60 + m + durationMinutes) % (24 * 60);
  const arrH = Math.floor(total / 60);
  const arrM = total % 60;
  return `${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')}`;
}

export function formatDuration(durationMinutes: number): string {
  const h = Math.floor(durationMinutes / 60);
  const m = durationMinutes % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function formatDateShort(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
