export type AppTab = 'find' | 'bookings' | 'driver' | 'ratings';

export type TripStatus = 'open' | 'full' | 'completed' | 'cancelled';

export type RequestStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';

export type LuggageSize = 'Small' | 'Medium' | 'Large';

export interface UserProfile {
  id: string;
  name: string;
  homeCity: string;
  phone: string;
  avatarUrl?: string;
  initials: string;
  defaultVehicle?: string;
  defaultPlate?: string;
  verifiedId: boolean;
  joinedYear: number;
  bio: string;
}

export interface Trip {
  id: string;
  driverId: string;
  origin: string;
  destination: string;
  stops: string[]; // Ordered intermediate stops along the route
  departureDate: string; // YYYY-MM-DD
  departureTime: string; // HH:mm (24h)
  arrivalTime: string; // HH:mm (24h)
  estimatedDuration: string;
  distanceKm: number;
  totalSeats: number;
  availableSeats: number;
  pricePerSeat: number; // INR contribution per seat
  vehicleModel: string;
  vehiclePlate: string;
  ac: boolean;
  luggage: LuggageSize;
  pickupPoint: string;
  dropPoint: string;
  notes: string;
  status: TripStatus;
  createdAt: string;
}

export interface RideRequest {
  id: string;
  tripId: string;
  riderId: string;
  seatsRequested: number;
  boardingStop: string;
  alightingStop: string;
  totalContribution: number;
  message: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserRating {
  id: string;
  tripId: string;
  fromUserId: string;
  toUserId: string;
  roleRated: 'driver' | 'rider';
  score: number; // 1 to 5
  punctuality: number; // 1 to 5
  communication: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export interface RouteMatchResult {
  matched: boolean;
  matchType: 'exact' | 'corridor' | 'origin-only' | 'destination-only' | 'all';
  matchedBoardingStop: string;
  matchedAlightingStop: string;
  segmentStops: string[];
}
