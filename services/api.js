// services/api.js
// ─────────────────────────────────────────────────────────────────────────────
// All functions try a real API first, then fall back to rich mock data.
// Set API_BASE_URL to connect a real backend.
// ─────────────────────────────────────────────────────────────────────────────

import { MOCK_ROUTES, buildItinerary, calculateBudget } from '../constants/mockData';

export const API_BASE_URL = ''; // e.g. 'https://api.takemethere.app'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ═══════════════════════════════════════════════════════════════════════
// fetchRoutes(from, to) — dynamic per city pair
// ═══════════════════════════════════════════════════════════════════════
export const fetchRoutes = async (from, to) => {
  if (API_BASE_URL) {
    try {
      return await apiFetch(`/api/routes?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
    } catch (e) { console.warn('[api] fetchRoutes:', e.message); }
  }
  await sleep(2200);
  const key = `${from.trim()}→${to.trim()}`;
  return MOCK_ROUTES[key] || _generateDynamicRoutes(from, to);
};

// ═══════════════════════════════════════════════════════════════════════
// fetchPlaces(routeId)
// ═══════════════════════════════════════════════════════════════════════
export const fetchPlaces = async (routeId) => {
  if (API_BASE_URL) {
    try { return await apiFetch(`/api/places/${routeId}`); }
    catch (e) { console.warn('[api] fetchPlaces:', e.message); }
  }
  await sleep(400);
  for (const routes of Object.values(MOCK_ROUTES)) {
    const route = routes.find((r) => r.id === routeId);
    if (route) {
      return {
        restaurants:  route.restaurants  || [],
        attractions:  route.attractions  || [],
        hotels:       route.hotels       || [],
        fuelStations: route.fuelStations || [],
      };
    }
  }
  return { restaurants: [], attractions: [], hotels: [], fuelStations: [] };
};

// ═══════════════════════════════════════════════════════════════════════
// fetchItinerary(route, days)
// ═══════════════════════════════════════════════════════════════════════
export const fetchItinerary = async (route, days) => {
  if (API_BASE_URL) {
    try {
      return await apiFetch('/api/itinerary', { method: 'POST', body: JSON.stringify({ routeId: route.id, days }) });
    } catch (e) { console.warn('[api] fetchItinerary:', e.message); }
  }
  await sleep(350);
  return buildItinerary(route, days);
};

// ═══════════════════════════════════════════════════════════════════════
// fetchBudget(route, people, days, style)
// ═══════════════════════════════════════════════════════════════════════
export const fetchBudget = async (route, people, days, style) => {
  if (API_BASE_URL) {
    try {
      return await apiFetch('/api/budget', { method: 'POST', body: JSON.stringify({ routeId: route.id, people, days, style }) });
    } catch (e) { console.warn('[api] fetchBudget:', e.message); }
  }
  await sleep(200);
  return calculateBudget(route, people, days, style);
};

// ═══════════════════════════════════════════════════════════════════════
// fetchWeather(city)
// ═══════════════════════════════════════════════════════════════════════
export const fetchWeather = async (city) => {
  if (API_BASE_URL) {
    try { return await apiFetch(`/api/weather/${encodeURIComponent(city)}`); }
    catch (e) { console.warn('[api] fetchWeather:', e.message); }
  }
  const icons = ['☀️', '⛅', '🌤️', '🌧️', '☁️'];
  const conditions = ['Clear', 'Partly Cloudy', 'Mostly Sunny', 'Light Rain', 'Overcast'];
  const idx = Math.abs(city.charCodeAt(0)) % icons.length;
  return { city, temp: 22 + Math.floor(Math.random() * 12), icon: icons[idx], condition: conditions[idx] };
};

// ═══════════════════════════════════════════════════════════════════════
// saveTrip(tripData)
// ═══════════════════════════════════════════════════════════════════════
export const saveTrip = async (tripData) => {
  if (API_BASE_URL) {
    try { return await apiFetch('/api/trips', { method: 'POST', body: JSON.stringify(tripData) }); }
    catch (e) { console.warn('[api] saveTrip:', e.message); }
  }
  return { ...tripData, id: `trip_${Date.now()}`, savedAt: new Date().toISOString() };
};

// ═══════════════════════════════════════════════════════════════════════
// DYNAMIC ROUTE GENERATOR — any city pair
// ═══════════════════════════════════════════════════════════════════════
function _generateDynamicRoutes(from, to) {
  const seed = (from + to).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const baseKm   = 300 + (seed % 400);
  const baseFuel = Math.round(baseKm * 5.1);
  const baseToll = 60 + (seed % 240);
  const midCities = ['Pune', 'Salem', 'Vellore', 'Kolar', 'Hosur', 'Mandya', 'Satara', 'Krishnagiri'];
  const midA = midCities[seed % midCities.length];
  const midB = midCities[(seed + 3) % midCities.length];

  return [
    {
      id: `dyn_${seed}_A`,
      label: `Via ${midA} · Fastest`,
      hwy: 'NH Direct',
      km: baseKm,
      dur: _minToDur(Math.round(baseKm * 1.1)),
      durMin: Math.round(baseKm * 1.1),
      traffic: 'Moderate',
      toll: baseToll, fuel: baseFuel,
      aiScore: 88 + (seed % 8), aiPick: true,
      tag: 'AI Best Pick', tagKey: 'best', routeColor: '#7EF4C4',
      reason: `Fastest route via ${midA}. Best road quality with minimal traffic. Recommended for first-timers.`,
      stops: [from, midA, to],
      weather: [{ city: from, icon: '☀️', temp: 26 + (seed % 6) }, { city: midA, icon: '⛅', temp: 24 + (seed % 5) }, { city: to, icon: '🌤️', temp: 23 + (seed % 7) }],
      restaurants:  _genRest([from, midA, to], seed),
      attractions:  _genAttr([from, midA, to], seed),
      hotels:       _genHotels([from, to], seed),
      fuelStations: _genFuel([from, midA, to], seed),
    },
    {
      id: `dyn_${seed}_B`,
      label: `Via ${midB} · Scenic`,
      hwy: 'State Highway',
      km: baseKm + 80 + (seed % 60),
      dur: _minToDur(Math.round((baseKm + 80) * 1.2)),
      durMin: Math.round((baseKm + 80) * 1.2),
      traffic: 'Low', toll: Math.round(baseToll * 0.5), fuel: Math.round(baseFuel * 1.2),
      aiScore: 72 + (seed % 10), aiPick: false,
      tag: 'Scenic Route', tagKey: 'scenic', routeColor: '#FFB347',
      reason: `Longer but peaceful via ${midB}. Great for road-trip photography.`,
      stops: [from, midB, to],
      weather: [{ city: from, icon: '☀️', temp: 28 + (seed % 4) }, { city: midB, icon: '🌤️', temp: 25 + (seed % 5) }, { city: to, icon: '⛅', temp: 24 + (seed % 6) }],
      restaurants:  _genRest([from, midB, to], seed + 1),
      attractions:  _genAttr([from, midB, to], seed + 1),
      hotels:       _genHotels([from, to], seed + 2),
      fuelStations: _genFuel([from, midB, to], seed + 1),
    },
    {
      id: `dyn_${seed}_C`,
      label: `Via ${midA} & ${midB} · Heritage`,
      hwy: 'NH + SH Mix',
      km: baseKm + 30 + (seed % 50),
      dur: _minToDur(Math.round((baseKm + 30) * 1.15)),
      durMin: Math.round((baseKm + 30) * 1.15),
      traffic: 'Low', toll: Math.round(baseToll * 0.7), fuel: Math.round(baseFuel * 1.1),
      aiScore: 76 + (seed % 9), aiPick: false,
      tag: 'Heritage Path', tagKey: 'heritage', routeColor: '#B48EFF',
      reason: `Cultural route through ${midA} and ${midB}. Ideal for history enthusiasts.`,
      stops: [from, midA, midB, to],
      weather: [{ city: from, icon: '☀️', temp: 27 + (seed % 5) }, { city: midA, icon: '☁️', temp: 25 + (seed % 4) }, { city: to, icon: '⛅', temp: 24 + (seed % 6) }],
      restaurants:  _genRest([from, midA, midB, to], seed + 3),
      attractions:  _genAttr([from, midA, midB, to], seed + 3),
      hotels:       _genHotels([from, to], seed + 4),
      fuelStations: _genFuel([from, midA, midB, to], seed + 3),
    },
  ];
}

function _minToDur(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

const R_TYPES = ['South Indian', 'Chettinad', 'Udupi', 'Highway', 'Multi-cuisine', 'Dhaba', 'Biryani'];
const A_TYPES = ['Temple', 'Fort', 'Palace', 'Garden', 'Lake', 'Museum', 'Viewpoint', 'Beach'];
const H_TYPES = ['Budget', 'Mid-Range', 'Heritage', 'Luxury', 'Boutique'];
const R_ICONS = ['🍛', '🍖', '🥘', '🍽️', '🥗', '☕', '🌺'];
const A_ICONS = ['🛕', '🏯', '🏰', '🌿', '🏞️', '⛏️', '🌄', '🏖️'];

const BRANDS = ['HP', 'IOC', 'BPCL', 'Shell', 'Reliance'];

function _genFuel(cities, seed) {
  return cities.map((city, ci) => ({
    id:        `fs_${seed}_${ci}`,
    name:      `${BRANDS[(seed + ci) % BRANDS.length]} Petrol Pump — ${city}`,
    brand:     BRANDS[(seed + ci) % BRANDS.length],
    city,
    dist:      +(0.3 + (ci % 4) * 0.4).toFixed(1),
    type:      'Fuel Station',
    icon:      '⛽',
    open:      true,
    petrol:    +(96   + (seed + ci) % 6  * 0.5).toFixed(2),
    diesel:    +(89   + (seed + ci) % 4  * 0.4).toFixed(2),
    rating:    +(3.8  + (seed + ci) % 5  * 0.15).toFixed(1),
    amenities: ['Toilet', 'Air', ci % 2 === 0 ? 'Food' : 'ATM'],
    about:     `24/7 ${BRANDS[(seed + ci) % BRANDS.length]} fuel stop in ${city} with all amenities.`,
  }));
}

function _genRest(cities, seed) {
  return cities.map((city, ci) => ({
    id: `r_${seed}_${ci}`, name: [`${city} Bhavan`, `Sri ${city} Kitchen`, `Highway Treats`, `Grand Café`][ci % 4],
    city, dist: +(0.2 + ci * 0.4).toFixed(1),
    type: R_TYPES[(seed + ci) % R_TYPES.length],
    rating: +( 3.8 + ((seed + ci) % 12) * 0.1).toFixed(1),
    price: ci % 2 === 0 ? '₹' : '₹₹', priceN: 200 + ci * 100,
    icon: R_ICONS[(seed + ci) % R_ICONS.length], open: ci % 3 !== 2,
    about: `Popular ${R_TYPES[(seed + ci) % R_TYPES.length]} spot in ${city}.`,
  }));
}

function _genAttr(cities, seed) {
  return cities.map((city, ci) => {
    const feeN = [0, 25, 50, 75][(seed + ci) % 4];
    return {
      id: `a_${seed}_${ci}`, name: [`${city} Heritage Site`, `${city} Fort`, `${city} Gardens`, `Scenic ${city}`][ci % 4],
      city, dist: +(0.5 + ci * 0.7).toFixed(1),
      type: A_TYPES[(seed + ci) % A_TYPES.length],
      rating: +(4.0 + ((seed + ci) % 10) * 0.1).toFixed(1),
      icon: A_ICONS[(seed + ci) % A_ICONS.length], open: true,
      timing: '9AM–6PM', entry: feeN === 0 ? 'Free' : `₹${feeN}`, entryN: feeN,
      about: `Historic ${A_TYPES[(seed + ci) % A_TYPES.length]} in ${city}.`,
    };
  });
}

function _genHotels(cities, seed) {
  return cities.map((city, ci) => ({
    id: `h_${seed}_${ci}`, name: `${['Hotel', 'Grand', 'Residency', 'Retreat'][ci % 4]} ${city}`,
    city, priceN: 1500 + ci * 2000 + (seed % 500),
    stars: 2 + (ci % 4), rating: +(4.0 + (seed % 8) * 0.1).toFixed(1),
    icon: '🏨', type: H_TYPES[(seed + ci) % H_TYPES.length],
  }));
}
