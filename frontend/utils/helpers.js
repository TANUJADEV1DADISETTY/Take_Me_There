// utils/helpers.js
// ─── Pure utility functions — no state, no side effects ───────────────────────

/** Format a number as Indian Rupees */
export const formatINR = (amount) => {
  if (!amount || isNaN(amount)) return '₹0';
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000)   return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${Math.round(amount)}`;
};

/** Format a number with Indian comma notation */
export const formatNumber = (n) =>
  (n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Star emoji string for hotel ratings */
export const getStars = (count) => '⭐'.repeat(Math.min(Math.max(count || 0, 0), 5));

/** Colour for an AI score value */
export const getScoreColor = (score) => {
  if (score >= 90) return '#7EF4C4';
  if (score >= 75) return '#FFB347';
  return '#FF5F6D';
};

/** Colour for traffic level string */
export const getTrafficColor = (traffic) => {
  const map = { Low: '#7EF4C4', Moderate: '#FFB347', High: '#FF5F6D' };
  return map[traffic] || '#7A82A6';
};

/** Filter city list by typed query */
export const filterCities = (cities, query) => {
  if (!query || query.length < 1) return [];
  const q = query.toLowerCase();
  return (cities || []).filter((c) => c.toLowerCase().startsWith(q)).slice(0, 6);
};

/** Build route key string */
export const getRouteKey = (from, to) => `${from}→${to}`;

/**
 * Pick a random proximity notification from a route.
 * Now includes fuel stations and hotels in addition to restaurants/attractions.
 * Returns null safely if route or its arrays are missing.
 */
export const getRandomNotification = (route) => {
  if (!route) return null;

  // Safely gather all place types that exist on the route
  const restaurants   = Array.isArray(route.restaurants)   ? route.restaurants   : [];
  const attractions   = Array.isArray(route.attractions)   ? route.attractions   : [];
  const hotels        = Array.isArray(route.hotels)        ? route.hotels        : [];
  const fuelStations  = Array.isArray(route.fuelStations)  ? route.fuelStations  : [];

  // Weighted pool: restaurants × 3, attractions × 2, hotels × 2, fuel × 2
  const pool = [
    ...restaurants.map((p)  => ({ ...p, _kind: 'restaurant' })),
    ...restaurants.map((p)  => ({ ...p, _kind: 'restaurant' })), // duplicate weight
    ...attractions.map((p)  => ({ ...p, _kind: 'attraction' })),
    ...hotels.map((p)       => ({ ...p, _kind: 'hotel' })),
    ...fuelStations.map((p) => ({ ...p, _kind: 'fuel' })),
  ];

  if (!pool.length) return null;

  const place = pool[Math.floor(Math.random() * pool.length)];

  const kindLabel = {
    restaurant: '🍛 Restaurant',
    attraction: '🏛️ Attraction',
    hotel:      '🏨 Hotel',
    fuel:       '⛽ Fuel Station',
  }[place._kind] || '📍 Place';

  return {
    id:      Date.now(),
    title:   `${kindLabel} nearby!`,
    message: `${place.name} is ${place.dist || '?'} km from your route`,
    icon:    place.icon || '📍',
    city:    place.city || '',
    kind:    place._kind,
  };
};

/** Format minutes into h/m string */
export const formatDuration = (minutes) => {
  const h = Math.floor((minutes || 0) / 60);
  const m = (minutes || 0) % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

/** Return label + colours for a trip status badge */
export const getTripStatusConfig = (status) => {
  const config = {
    planned:   { label: 'Planned',   color: '#5BC8F5', bg: 'rgba(91,200,245,0.15)' },
    wishlist:  { label: 'Wishlist',  color: '#FFB347', bg: 'rgba(255,179,71,0.15)' },
    completed: { label: 'Completed', color: '#7EF4C4', bg: 'rgba(126,244,196,0.15)' },
  };
  return config[status] || config.planned;
};

/** Percentage of amount within total (for budget bars) */
export const getBudgetPercentage = (amount, total) => {
  if (!total) return 0;
  return Math.round((amount / total) * 100);
};

/**
 * Build a flat place-detail lookup map from a route object.
 * Used by ProfileScreen to resolve favourite IDs → display names.
 * Returns { [placeId]: placeObject }
 */
export const buildPlaceMap = (route) => {
  if (!route) return {};
  const map = {};
  const addAll = (arr, kind) => {
    (arr || []).forEach((p) => { if (p?.id) map[p.id] = { ...p, _kind: kind }; });
  };
  addAll(route.restaurants,  'restaurant');
  addAll(route.attractions,  'attraction');
  addAll(route.hotels,       'hotel');
  addAll(route.fuelStations, 'fuel');
  return map;
};
