import { CheckCircle2, Info, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AccountBar } from './components/AccountBar';
import { CreateTripModal } from './components/CreateTripModal';
import { DriverHubView } from './components/DriverHubView';
import { FindRidesView } from './components/FindRidesView';
import { Header } from './components/Header';
import { MyBookingsView } from './components/MyBookingsView';
import { RateUserModal } from './components/RateUserModal';
import { RatingsView } from './components/RatingsView';
import { RequestSeatModal } from './components/RequestSeatModal';
import {
  CreateRequestInput,
  CreateTripInput,
  SubmitRatingInput,
  useRouteMateStore,
} from './store/useRouteMateStore';
import { AppTab, RouteMatchResult, Trip, UserProfile } from './types';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info';
}

export default function App() {
  const store = useRouteMateStore();

  const [activeTab, setActiveTab] = useState<AppTab>('find');
  const [createTripOpen, setCreateTripOpen] = useState(false);
  const [createTripPrefill, setCreateTripPrefill] = useState<{
    origin?: string;
    destination?: string;
  }>({});
  const [requestModalTarget, setRequestModalTarget] = useState<{
    trip: Trip;
    match: RouteMatchResult;
  } | null>(null);
  const [rateModalTarget, setRateModalTarget] = useState<{
    trip: Trip;
    targetUser: UserProfile;
    roleRated: 'driver' | 'rider';
  } | null>(null);
  const [focusedReviewUserId, setFocusedReviewUserId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeUserStats = store.getUserRatingStats(store.activeUser.id);

  const handleOpenCreateTrip = (prefill?: { origin?: string; destination?: string }) => {
    setCreateTripPrefill(prefill || {});
    setCreateTripOpen(true);
  };

  const handleCreateTripSubmit = (input: CreateTripInput) => {
    const res = store.createTrip(input);
    if (res.ok) {
      showToast(res.message, 'success');
      setActiveTab('driver');
    }
    return res;
  };

  const handleRequestSeatSubmit = (input: CreateRequestInput) => {
    const res = store.requestSeat(input);
    if (res.ok) {
      showToast(res.message, 'success');
      setActiveTab('bookings');
    }
    return res;
  };

  const handleRespondToRequest = (requestId: string, decision: 'accepted' | 'declined') => {
    const res = store.respondToRequest(requestId, decision);
    showToast(res.message, res.ok ? 'success' : 'info');
  };

  const handleCancelRequest = (requestId: string) => {
    const res = store.cancelRequest(requestId);
    showToast(res.message, res.ok ? 'info' : 'info');
  };

  const handleUpdateTripStatus = (tripId: string, status: 'completed' | 'cancelled') => {
    const res = store.updateTripStatus(tripId, status);
    showToast(res.message, res.ok ? 'success' : 'info');
  };

  const handleRatingSubmit = (input: SubmitRatingInput) => {
    const res = store.submitRating(input);
    if (res.ok) {
      showToast(res.message, 'success');
    }
    return res;
  };

  const handleInspectDriverReviews = (driverId: string) => {
    setFocusedReviewUserId(driverId);
    setActiveTab('ratings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchUser = (userId: string) => {
    store.switchUser(userId);
    const nextUser = store.usersById[userId];
    if (nextUser) {
      showToast(`Switched active traveler to ${nextUser.name}.`, 'info');
    }
  };

  const handleResetDemo = () => {
    store.resetDemoData();
    showToast('Restored initial RouteMate sample routes and trips.', 'info');
  };

  const requestDriver = requestModalTarget
    ? store.usersById[requestModalTarget.trip.driverId]
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'ratings') setFocusedReviewUserId(null);
        }}
        onOpenCreateTrip={() => handleOpenCreateTrip()}
        incomingPendingCount={store.incomingPendingCount}
        myBookingsCount={store.myBookingsCount}
      />

      <AccountBar
        activeUser={store.activeUser}
        users={store.users}
        onSwitchUser={handleSwitchUser}
        ratingAverage={activeUserStats.average}
        ratingCount={activeUserStats.count}
      />

      <main className="flex-1">
        {activeTab === 'find' && (
          <FindRidesView
            trips={store.trips}
            requests={store.requests}
            usersById={store.usersById}
            activeUserId={store.activeUser.id}
            getUserRatingStats={store.getUserRatingStats}
            onRequestSeatClick={(trip, match) => setRequestModalTarget({ trip, match })}
            onOpenCreateTrip={handleOpenCreateTrip}
            onInspectDriverReviews={handleInspectDriverReviews}
            onGoToDriverHub={() => setActiveTab('driver')}
            onGoToBookings={() => setActiveTab('bookings')}
          />
        )}

        {activeTab === 'bookings' && (
          <MyBookingsView
            activeUserId={store.activeUser.id}
            requests={store.requests}
            tripsById={store.tripsById}
            usersById={store.usersById}
            hasUserRated={store.hasUserRated}
            onCancelRequest={handleCancelRequest}
            onOpenRateModal={(trip, targetUser, roleRated) =>
              setRateModalTarget({ trip, targetUser, roleRated })
            }
            onGoToFindRides={() => setActiveTab('find')}
          />
        )}

        {activeTab === 'driver' && (
          <DriverHubView
            activeUser={store.activeUser}
            trips={store.trips}
            requests={store.requests}
            usersById={store.usersById}
            driverRatingAverage={activeUserStats.average}
            driverRatingCount={activeUserStats.count}
            hasUserRated={store.hasUserRated}
            onRespondToRequest={handleRespondToRequest}
            onUpdateTripStatus={handleUpdateTripStatus}
            onOpenCreateTrip={() => handleOpenCreateTrip()}
            onOpenRateModal={(trip, targetUser, roleRated) =>
              setRateModalTarget({ trip, targetUser, roleRated })
            }
          />
        )}

        {activeTab === 'ratings' && (
          <RatingsView
            activeUser={store.activeUser}
            users={store.users}
            usersById={store.usersById}
            trips={store.trips}
            tripsById={store.tripsById}
            requests={store.requests}
            ratings={store.ratings}
            focusedUserId={focusedReviewUserId}
            onClearFocusedUser={() => setFocusedReviewUserId(null)}
            getUserRatingStats={store.getUserRatingStats}
            hasUserRated={store.hasUserRated}
            onOpenRateModal={(trip, targetUser, roleRated) =>
              setRateModalTarget({ trip, targetUser, roleRated })
            }
            onUpdateProfile={(updates) => {
              const res = store.updateActiveUserProfile(updates);
              showToast(res.message, res.ok ? 'success' : 'info');
              return res;
            }}
            onResetDemoData={handleResetDemo}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-slate-900">RouteMate</p>
            <p>
              Intercity route-based ride sharing and fuel cost splitting across South India highway corridors.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('find')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Find Rides
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              My Bookings
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('driver')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Driver Hub
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ratings')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Reviews
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {createTripOpen && (
        <CreateTripModal
          activeUser={store.activeUser}
          initialOrigin={createTripPrefill.origin || 'Chennai'}
          initialDestination={createTripPrefill.destination || 'Nellore'}
          onClose={() => setCreateTripOpen(false)}
          onSubmit={handleCreateTripSubmit}
        />
      )}

      {requestModalTarget && requestDriver && (
        <RequestSeatModal
          trip={requestModalTarget.trip}
          driver={requestDriver}
          match={requestModalTarget.match}
          onClose={() => setRequestModalTarget(null)}
          onSubmit={handleRequestSeatSubmit}
        />
      )}

      {rateModalTarget && (
        <RateUserModal
          trip={rateModalTarget.trip}
          targetUser={rateModalTarget.targetUser}
          roleRated={rateModalTarget.roleRated}
          onClose={() => setRateModalTarget(null)}
          onSubmit={handleRatingSubmit}
        />
      )}

      {/* Non-intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg border border-slate-800 flex items-center gap-3 text-xs sm:text-sm"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
          ) : (
            <Info className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
          )}
          <span className="leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white ml-1 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
