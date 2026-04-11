// context/AppContext.js
// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for the entire app.
// Fixes applied:
//  • Full state reset on signOut AND after trip ends (clearSession)
//  • endTrip is null-safe and uses a ref snapshot to avoid stale closures
//  • Favourites have a placeMap cache so IDs can be resolved to names
//  • Notifications cleared on session reset
//  • saveCompletedTrip persists the trip then clears session data
// ─────────────────────────────────────────────────────────────────────────────
import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { MOCK_TRIPS } from '../constants/mockData';
import { buildPlaceMap } from '../utils/helpers';

// ─── Mock user store ──────────────────────────────────────────────────────────
const MOCK_USERS = [
  { id: 'u1', name: 'Demo User', email: 'demo@takemethere.app', password: 'demo123', avatar: '🧑‍✈️' },
];
let _usersStore = [...MOCK_USERS];

// ─── Default state values (used for full reset) ───────────────────────────────
const DEFAULT_SEARCH   = { searchFrom: '', searchTo: '' };
const DEFAULT_ROUTES   = { routes: [], selectedRoute: null, activeTab: 'restaurants' };
const DEFAULT_ITIN     = { itinerary: [], itineraryDays: 3, activeDay: 1 };
const DEFAULT_BUDGET   = { budgetPeople: 2, budgetDays: 3, budgetStyle: 'mid', budgetData: null };
const DEFAULT_TRIP     = { tripInProgress: false, completedTrip: null };
const DEFAULT_NOTIFS   = [];

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  // ── Auth ──────────────────────────────────────────────────────────────────
  const [user, setUser]               = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError]     = useState('');

  // ── Search ────────────────────────────────────────────────────────────────
  const [searchFrom, setSearchFrom]   = useState('');
  const [searchTo, setSearchTo]       = useState('');

  // ── Routes ────────────────────────────────────────────────────────────────
  const [routes, setRoutes]           = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [activeTab, setActiveTab]     = useState('restaurants');

  // ── Itinerary ─────────────────────────────────────────────────────────────
  const [itinerary, setItinerary]     = useState([]);
  const [itineraryDays, setItineraryDays] = useState(3);
  const [activeDay, setActiveDay]     = useState(1);

  // ── Budget ────────────────────────────────────────────────────────────────
  const [budgetPeople, setBudgetPeople] = useState(2);
  const [budgetDays, setBudgetDays]     = useState(3);
  const [budgetStyle, setBudgetStyle]   = useState('mid');
  const [budgetData, setBudgetData]     = useState(null);

  // ── Trip lifecycle ────────────────────────────────────────────────────────
  const [tripInProgress, setTripInProgress] = useState(false);
  const [completedTrip, setCompletedTrip]   = useState(null);

  // ── Saved trips & Favourites ──────────────────────────────────────────────
  const [savedTrips, setSavedTrips]         = useState(MOCK_TRIPS);
  const [favourites, setFavourites]         = useState(['aA5', 'rA4']);   // place IDs
  const [favouriteRoutes, setFavouriteRoutes] = useState([]);             // route IDs

  // placeMap: id → placeObject — rebuilt whenever selectedRoute changes
  // Used by ProfileScreen to display favourite place names instead of raw IDs
  const [placeMap, setPlaceMap]             = useState({});

  // ── Notifications ─────────────────────────────────────────────────────────
  const [notifications, setNotifications]   = useState([]);

  // ── Ref snapshot for endTrip (avoid stale closure) ────────────────────────
  // We keep a mutable ref that mirrors the current trip-related state so that
  // endTrip() always reads the latest values even if called from a stale closure.
  const tripStateRef = useRef({});
  tripStateRef.current = { selectedRoute, searchFrom, searchTo, itineraryDays, budgetPeople, budgetData };

  // ════════════════════════════════════════════════════════════════════════
  // HELPERS
  // ════════════════════════════════════════════════════════════════════════

  /**
   * Full session reset — clears every piece of transient state.
   * Called on signOut AND after a trip completes and user taps "Done".
   * Does NOT clear savedTrips or favourites (those are persistent user data).
   */
  const clearSession = useCallback(() => {
    setSearchFrom('');
    setSearchTo('');
    setRoutes([]);
    setSelectedRoute(null);
    setActiveTab('restaurants');
    setItinerary([]);
    setItineraryDays(3);
    setActiveDay(1);
    setBudgetPeople(2);
    setBudgetDays(3);
    setBudgetStyle('mid');
    setBudgetData(null);
    setTripInProgress(false);
    setCompletedTrip(null);
    setNotifications([]);
    setPlaceMap({});
  }, []);

  // Keep placeMap in sync with selectedRoute
  const _setSelectedRouteAndMap = useCallback((route) => {
    setSelectedRoute(route);
    setPlaceMap(route ? buildPlaceMap(route) : {});
  }, []);

  // ════════════════════════════════════════════════════════════════════════
  // AUTH
  // ════════════════════════════════════════════════════════════════════════

  const signIn = useCallback(async (email, password) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await new Promise((r) => setTimeout(r, 800));
      const found = _usersStore.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      if (!found) throw new Error('Invalid email or password.');
      const { password: _pw, ...safe } = found;
      setUser(safe);
      return { success: true };
    } catch (e) {
      setAuthError(e.message);
      return { success: false, error: e.message };
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const createAccount = useCallback(async (name, email, password) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await new Promise((r) => setTimeout(r, 900));
      const exists = _usersStore.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (exists) throw new Error('An account with this email already exists.');
      const newUser = { id: `u_${Date.now()}`, name, email, password, avatar: '🧑‍✈️' };
      _usersStore.push(newUser);
      const { password: _pw, ...safe } = newUser;
      setUser(safe);
      return { success: true };
    } catch (e) {
      setAuthError(e.message);
      return { success: false, error: e.message };
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOut = useCallback(() => {
    // Clear all transient state first
    clearSession();
    // Then clear user identity
    setUser(null);
    setAuthError('');
    // Note: savedTrips and favourites persist (user's personal data)
  }, [clearSession]);

  const clearAuthError = useCallback(() => setAuthError(''), []);

  // ════════════════════════════════════════════════════════════════════════
  // FAVOURITES — fully functional add/remove/query
  // ════════════════════════════════════════════════════════════════════════

  /** Toggle a place ID in/out of favourites */
  const toggleFavourite = useCallback((placeId) => {
    if (!placeId) return;
    setFavourites((prev) =>
      prev.includes(placeId)
        ? prev.filter((id) => id !== placeId)
        : [...prev, placeId]
    );
  }, []);

  /** Toggle a route ID in/out of favourite routes */
  const toggleFavouriteRoute = useCallback((routeId) => {
    if (!routeId) return;
    setFavouriteRoutes((prev) =>
      prev.includes(routeId)
        ? prev.filter((id) => id !== routeId)
        : [...prev, routeId]
    );
  }, []);

  /** Check whether a place is currently favourited */
  const isFavourite = useCallback((placeId) => {
    return favourites.includes(placeId);
  }, [favourites]);

  /** Check whether a route is currently favourited */
  const isFavouriteRoute = useCallback((routeId) => {
    return favouriteRoutes.includes(routeId);
  }, [favouriteRoutes]);

  /** Get full place objects for all favourited place IDs */
  const getFavouritePlaces = useCallback(() => {
    return favourites
      .map((id) => placeMap[id])
      .filter(Boolean); // drop unresolved IDs
  }, [favourites, placeMap]);

  // ════════════════════════════════════════════════════════════════════════
  // TRIP LIFECYCLE
  // ════════════════════════════════════════════════════════════════════════

  const startTrip = useCallback(() => {
    setTripInProgress(true);
  }, []);

  /**
   * End trip — reads from ref to avoid stale closures.
   * Returns true if a completedTrip was created, false if route was missing.
   */
  const endTrip = useCallback(() => {
    const { selectedRoute: route, searchFrom: from, searchTo: to,
            itineraryDays: days, budgetPeople: people, budgetData: budget } = tripStateRef.current;

    // Guard: do nothing if no route (prevents crash)
    if (!route) {
      console.warn('[AppContext] endTrip called with no selectedRoute — ignoring');
      setTripInProgress(false);
      return false;
    }

    setTripInProgress(false);
    setCompletedTrip({
      id:          `ct_${Date.now()}`,
      route,
      from:        from  || '',
      to:          to    || '',
      days:        days  || 1,
      people:      people || 1,
      budget:      budget?.total || 0,
      completedAt: new Date().toISOString(),
    });
    return true;
  }, []); // stable — reads from ref

  /** Save the completed trip to savedTrips then clear completedTrip */
  const saveCompletedTrip = useCallback((rating = 0) => {
    setCompletedTrip((current) => {
      if (!current) return null; // nothing to save
      const trip = {
        ...current,
        id:     `t_${Date.now()}`,
        name:   `${current.from || '?'} → ${current.to || '?'}`,
        emoji:  '✅',
        status: 'completed',
        tags:   ['Completed'],
        accent: current.route?.routeColor || '#7EF4C4',
        date:   new Date().toISOString().split('T')[0],
        rating,
      };
      setSavedTrips((prev) => [trip, ...prev]);
      return null; // clears completedTrip
    });
  }, []);

  /** Discard the completed trip without saving */
  const discardCompletedTrip = useCallback(() => {
    setCompletedTrip(null);
  }, []);

  // ════════════════════════════════════════════════════════════════════════
  // SAVED TRIPS
  // ════════════════════════════════════════════════════════════════════════

  const addSavedTrip = useCallback((trip) => {
    if (!trip) return;
    setSavedTrips((prev) => [trip, ...prev]);
  }, []);

  const deleteSavedTrip = useCallback((tripId) => {
    setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));
  }, []);

  // ════════════════════════════════════════════════════════════════════════
  // NOTIFICATIONS
  // ════════════════════════════════════════════════════════════════════════

  const pushNotification = useCallback((notif) => {
    if (!notif) return;
    const id = Date.now();
    setNotifications((prev) => [...prev, { ...notif, id }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4200);
  }, []);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <AppContext.Provider
      value={{
        // ── Auth ──────────────────────────────────────────────────────
        user, authLoading, authError,
        signIn, createAccount, signOut, clearAuthError,

        // ── Search ────────────────────────────────────────────────────
        searchFrom, setSearchFrom,
        searchTo,   setSearchTo,

        // ── Routes ────────────────────────────────────────────────────
        routes, setRoutes,
        selectedRoute,
        setSelectedRoute: _setSelectedRouteAndMap, // use wrapped version
        activeTab, setActiveTab,

        // ── Itinerary ─────────────────────────────────────────────────
        itinerary, setItinerary,
        itineraryDays, setItineraryDays,
        activeDay, setActiveDay,

        // ── Budget ────────────────────────────────────────────────────
        budgetPeople, setBudgetPeople,
        budgetDays,   setBudgetDays,
        budgetStyle,  setBudgetStyle,
        budgetData,   setBudgetData,

        // ── Trip lifecycle ────────────────────────────────────────────
        tripInProgress, completedTrip,
        startTrip, endTrip,
        saveCompletedTrip, discardCompletedTrip,

        // ── Saved trips ───────────────────────────────────────────────
        savedTrips,
        addSavedTrip, deleteSavedTrip,

        // ── Favourites ────────────────────────────────────────────────
        favourites, favouriteRoutes, placeMap,
        toggleFavourite, toggleFavouriteRoute,
        isFavourite, isFavouriteRoute,
        getFavouritePlaces,

        // ── Notifications ─────────────────────────────────────────────
        notifications,
        pushNotification, dismissNotification,

        // ── Session reset ─────────────────────────────────────────────
        clearSession,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
