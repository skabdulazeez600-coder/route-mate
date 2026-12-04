import { RotateCcw, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatDateShort } from '../data/seedData';
import { RideRequest, Trip, UserProfile, UserRating } from '../types';
import { Avatar } from './Avatar';

interface RatingsViewProps {
  activeUser: UserProfile;
  users: UserProfile[];
  usersById: Record<string, UserProfile>;
  trips: Trip[];
  tripsById: Record<string, Trip>;
  requests: RideRequest[];
  ratings: UserRating[];
  focusedUserId: string | null;
  onClearFocusedUser: () => void;
  getUserRatingStats: (userId: string) => {
    average: number;
    count: number;
    punctuality: number;
    communication: number;
  };
  hasUserRated: (tripId: string, fromUserId: string, toUserId: string) => boolean;
  onOpenRateModal: (trip: Trip, targetUser: UserProfile, roleRated: 'driver' | 'rider') => void;
  onUpdateProfile: (
    updates: Partial<
      Pick<UserProfile, 'name' | 'homeCity' | 'phone' | 'defaultVehicle' | 'defaultPlate' | 'bio'>
    >
  ) => { ok: boolean; message: string };
  onResetDemoData: () => void;
}

type ReviewScope = 'all' | 'received' | 'written';

export function RatingsView({
  activeUser,
  users,
  usersById,
  trips,
  tripsById,
  requests,
  ratings,
  focusedUserId,
  onClearFocusedUser,
  getUserRatingStats,
  hasUserRated,
  onOpenRateModal,
  onUpdateProfile,
  onResetDemoData,
}: RatingsViewProps) {
  const [scope, setScope] = useState<ReviewScope>('all');
  const [selectedMemberId, setSelectedMemberId] = useState<string>(focusedUserId || 'all');
  const [editingProfile, setEditingProfile] = useState(false);

  const [name, setName] = useState(activeUser.name);
  const [homeCity, setHomeCity] = useState(activeUser.homeCity);
  const [phone, setPhone] = useState(activeUser.phone);
  const [defaultVehicle, setDefaultVehicle] = useState(activeUser.defaultVehicle || '');
  const [defaultPlate, setDefaultPlate] = useState(activeUser.defaultPlate || '');
  const [bio, setBio] = useState(activeUser.bio);

  useEffect(() => {
    if (focusedUserId) {
      setSelectedMemberId(focusedUserId);
      setScope('all');
    }
  }, [focusedUserId]);

  useEffect(() => {
    setName(activeUser.name);
    setHomeCity(activeUser.homeCity);
    setPhone(activeUser.phone);
    setDefaultVehicle(activeUser.defaultVehicle || '');
    setDefaultPlate(activeUser.defaultPlate || '');
    setBio(activeUser.bio);
    setEditingProfile(false);
  }, [activeUser]);

  const activeStats = getUserRatingStats(activeUser.id);

  // Completed journeys where the active user still owes a review
  const pendingRatings = useMemo(() => {
    const items: { trip: Trip; targetUser: UserProfile; roleRated: 'driver' | 'rider' }[] = [];

    for (const trip of trips) {
      if (trip.status !== 'completed') continue;

      if (trip.driverId === activeUser.id) {
        const confirmed = requests.filter(
          (r) => r.tripId === trip.id && r.status === 'accepted'
        );
        for (const req of confirmed) {
          const rider = usersById[req.riderId];
          if (rider && !hasUserRated(trip.id, activeUser.id, rider.id)) {
            items.push({ trip, targetUser: rider, roleRated: 'rider' });
          }
        }
      } else {
        const myBooking = requests.find(
          (r) =>
            r.tripId === trip.id &&
            r.riderId === activeUser.id &&
            r.status === 'accepted'
        );
        const driver = usersById[trip.driverId];
        if (myBooking && driver && !hasUserRated(trip.id, activeUser.id, driver.id)) {
          items.push({ trip, targetUser: driver, roleRated: 'driver' });
        }
      }
    }

    return items;
  }, [trips, requests, activeUser.id, usersById, hasUserRated]);

  const visibleRatings = useMemo(() => {
    return ratings
      .filter((r) => {
        if (selectedMemberId !== 'all') {
          return r.toUserId === selectedMemberId;
        }
        if (scope === 'received') return r.toUserId === activeUser.id;
        if (scope === 'written') return r.fromUserId === activeUser.id;
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [ratings, selectedMemberId, scope, activeUser.id]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onUpdateProfile({
      name,
      homeCity,
      phone,
      defaultVehicle,
      defaultPlate,
      bio,
    });
    if (res.ok) {
      setEditingProfile(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Top Split: Active Profile & Pending Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Card */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Avatar user={activeUser} size="lg" />
              <div>
                <h1 className="font-display text-xl font-bold text-slate-900">
                  {activeUser.name}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeUser.homeCity} · Member since{' '}
                  <span className="font-mono tabular-nums">{activeUser.joinedYear}</span> ·{' '}
                  <span className="text-teal-700 font-medium">Verified ID</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEditingProfile((v) => !v)}
              className="text-xs font-medium text-teal-700 hover:text-teal-900 underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              {editingProfile ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {!editingProfile ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">{activeUser.bio}</p>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="font-mono text-xl font-semibold tabular-nums text-slate-900">
                    {activeStats.count > 0 ? activeStats.average.toFixed(1) : '—'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Overall ({activeStats.count})</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold tabular-nums text-slate-900">
                    {activeStats.count > 0 ? activeStats.punctuality.toFixed(1) : '—'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Punctuality</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold tabular-nums text-slate-900">
                    {activeStats.count > 0 ? activeStats.communication.toFixed(1) : '—'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Communication</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                <p>
                  <span className="text-slate-400">Contact:</span>{' '}
                  <span className="font-mono tabular-nums text-slate-800">{activeUser.phone}</span>
                </p>
                {activeUser.defaultVehicle && (
                  <p>
                    <span className="text-slate-400">Primary vehicle:</span>{' '}
                    <span className="text-slate-800">
                      {activeUser.defaultVehicle} ({activeUser.defaultPlate})
                    </span>
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Saved locally in your browser
                </span>
                <button
                  type="button"
                  onClick={onResetDemoData}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset sample data
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-3.5 pt-2 border-t border-slate-100">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Full name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-city" className="block text-xs font-medium text-slate-700 mb-1">
                    Home city
                  </label>
                  <input
                    id="prof-city"
                    type="text"
                    value={homeCity}
                    onChange={(e) => setHomeCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Phone number
                  </label>
                  <input
                    id="prof-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-veh" className="block text-xs font-medium text-slate-700 mb-1">
                    Default car
                  </label>
                  <input
                    id="prof-veh"
                    type="text"
                    value={defaultVehicle}
                    onChange={(e) => setDefaultVehicle(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prof-plate" className="block text-xs font-medium text-slate-700 mb-1">
                    Plate number
                  </label>
                  <input
                    id="prof-plate"
                    type="text"
                    value={defaultPlate}
                    onChange={(e) => setDefaultPlate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono uppercase text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-700 mb-1">
                  Travel bio
                </label>
                <textarea
                  id="prof-bio"
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-teal-700 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Right Column: Pending Post-Trip Ratings + Reviews Feed */}
        <div className="lg:col-span-7 space-y-8">
          {/* Pending Ratings Reminder */}
          {pendingRatings.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Awaiting Your Rating ({pendingRatings.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Share honest feedback from your completed trips so future travelers can book with confidence.
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                {pendingRatings.map(({ trip, targetUser, roleRated }) => (
                  <div
                    key={`${trip.id}-${targetUser.id}`}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar user={targetUser} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {targetUser.name}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            ({roleRated === 'driver' ? 'Driver' : 'Co-traveler'})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {trip.origin} → {trip.destination} · {formatDateShort(trip.departureDate)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenRateModal(trip, targetUser, roleRated)}
                      className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
                    >
                      Write Review
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Community Reviews Directory */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                  Verified Traveler Reviews
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ratings collected after completed intercity journeys.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filter reviews by member"
                  value={selectedMemberId}
                  onChange={(e) => {
                    setSelectedMemberId(e.target.value);
                    if (e.target.value === 'all') onClearFocusedUser();
                  }}
                  className="text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-1.5 cursor-pointer"
                >
                  <option value="all">All members</option>
                  {users.map((u) => {
                    const st = getUserRatingStats(u.id);
                    return (
                      <option key={u.id} value={u.id}>
                        {u.name} ({st.count > 0 ? `${st.average.toFixed(1)} ★` : 'New'})
                      </option>
                    );
                  })}
                </select>

                {selectedMemberId === 'all' && (
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'received', label: 'About Me' },
                        { id: 'written', label: 'By Me' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setScope(tab.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          scope === tab.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {visibleRatings.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                <p className="text-sm text-slate-600">
                  No reviews match this filter yet. Complete a trip to exchange verified ratings.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleRatings.map((rating) => {
                  const author = usersById[rating.fromUserId];
                  const recipient = usersById[rating.toUserId];
                  const trip = tripsById[rating.tripId];

                  return (
                    <article
                      key={rating.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {recipient && <Avatar user={recipient} size="sm" />}
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {recipient ? recipient.name : 'Member'}{' '}
                              <span className="text-xs font-normal text-slate-500">
                                rated as {rating.roleRated}
                              </span>
                            </p>
                            <p className="text-xs text-slate-500">
                              Reviewed by {author ? author.name : 'Traveler'}
                              {trip ? ` · ${trip.origin} → ${trip.destination}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 font-mono text-sm font-semibold tabular-nums text-slate-900">
                          <Star className="w-4 h-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                          <span>{rating.score.toFixed(1)}</span>
                        </div>
                      </div>

                      <p className="text-sm text-slate-700 leading-relaxed">{rating.comment}</p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-500 pt-2 border-t border-slate-100">
                        <span>Punctuality {rating.punctuality}/5</span>
                        <span aria-hidden="true">·</span>
                        <span>Communication {rating.communication}/5</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
