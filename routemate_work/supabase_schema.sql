create table if not exists public.users (
  id text primary key,
  name text not null,
  "homeCity" text not null default '',
  phone text not null default '',
  "avatarUrl" text,
  initials text not null default '',
  "defaultVehicle" text,
  "defaultPlate" text,
  "verifiedId" boolean not null default false,
  "joinedYear" integer not null default 2026,
  bio text not null default ''
);

create table if not exists public.trips (
  id text primary key,
  "driverId" text not null references public.users(id),
  origin text not null,
  destination text not null,
  stops text[] not null default '{}',
  "departureDate" date not null,
  "departureTime" text not null,
  "arrivalTime" text not null,
  "estimatedDuration" text not null,
  "distanceKm" numeric not null,
  "totalSeats" integer not null,
  "availableSeats" integer not null,
  "pricePerSeat" numeric not null,
  "vehicleModel" text not null,
  "vehiclePlate" text not null,
  ac boolean not null default false,
  luggage text not null,
  "pickupPoint" text not null,
  "dropPoint" text not null,
  notes text not null default '',
  status text not null,
  "createdAt" timestamptz not null
);

create table if not exists public.requests (
  id text primary key,
  "tripId" text not null references public.trips(id),
  "riderId" text not null references public.users(id),
  "seatsRequested" integer not null,
  "boardingStop" text not null,
  "alightingStop" text not null,
  "totalContribution" numeric not null,
  message text not null default '',
  status text not null,
  "createdAt" timestamptz not null,
  "updatedAt" timestamptz not null
);

create table if not exists public.ratings (
  id text primary key,
  "tripId" text not null references public.trips(id),
  "fromUserId" text not null references public.users(id),
  "toUserId" text not null references public.users(id),
  "roleRated" text not null,
  score integer not null check (score between 1 and 5),
  punctuality integer not null check (punctuality between 1 and 5),
  communication integer not null check (communication between 1 and 5),
  comment text not null default '',
  "createdAt" timestamptz not null
);

-- Demo-friendly access. For a production deployment, replace these policies
-- with authenticated-user ownership checks and enable Supabase Auth.
alter table public.users enable row level security;
alter table public.trips enable row level security;
alter table public.requests enable row level security;
alter table public.ratings enable row level security;

create policy "Public can read users" on public.users for select using (true);
create policy "Public can insert users" on public.users for insert with check (true);
create policy "Public can update users" on public.users for update using (true) with check (true);
create policy "Public can read trips" on public.trips for select using (true);
create policy "Public can insert trips" on public.trips for insert with check (true);
create policy "Public can update trips" on public.trips for update using (true) with check (true);
create policy "Public can read requests" on public.requests for select using (true);
create policy "Public can insert requests" on public.requests for insert with check (true);
create policy "Public can update requests" on public.requests for update using (true) with check (true);
create policy "Public can read ratings" on public.ratings for select using (true);
create policy "Public can insert ratings" on public.ratings for insert with check (true);
create policy "Public can update ratings" on public.ratings for update using (true) with check (true);
