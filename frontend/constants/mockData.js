// constants/mockData.js
// Rich mock data for TakeMeThere AI Travel Planner

export const CITIES = [
  'Tirupati', 'Mysore', 'Bangalore', 'Chennai', 'Mumbai',
  'Delhi', 'Hyderabad', 'Kochi', 'Goa', 'Jaipur',
  'Agra', 'Pune', 'Kolkata', 'Coimbatore', 'Madurai',
  'Vellore', 'Salem', 'Trichy', 'Vijayawada', 'Vizag',
];

export const POPULAR_ROUTES = [
  { from: 'Tirupati', to: 'Mysore',    emoji: '🛕', label: 'Pilgrim Trail' },
  { from: 'Bangalore', to: 'Goa',      emoji: '🏖️', label: 'Beach Escape' },
  { from: 'Mumbai', to: 'Pune',        emoji: '🌆', label: 'City Hop' },
  { from: 'Delhi', to: 'Agra',         emoji: '🏛️', label: 'Heritage Run' },
  { from: 'Chennai', to: 'Kochi',      emoji: '🌴', label: 'Coastal Drive' },
  { from: 'Hyderabad', to: 'Bangalore', emoji: '🚗', label: 'Tech City' },
];

export const LOADING_STEPS = [
  'Connecting to Maps API',
  'Calculating all routes',
  'Scanning attractions',
  'Finding restaurants & hotels',
  'Locating fuel stations',
  'AI route scoring',
  'Generating smart itinerary',
];

// ─── Helper: generate fuel stations for a list of stops ───────────────────────
const _makeFuelStations = (stops) =>
  stops.map((city, i) => ({
    id:       `fs_${city}_${i}`,
    name:     `HP Petrol Pump — ${city}`,
    brand:    ['HP', 'IOC', 'BPCL', 'Shell', 'Reliance'][i % 5],
    city,
    dist:     +(0.3 + (i % 4) * 0.4).toFixed(1),
    type:     'Fuel Station',
    icon:     '⛽',
    open:     true,
    petrol:   +(96 + (i % 6) * 0.5).toFixed(2),
    diesel:   +(89 + (i % 4) * 0.4).toFixed(2),
    rating:   +(3.8 + (i % 5) * 0.15).toFixed(1),
    amenities: ['Toilet', 'Air', i % 2 === 0 ? 'Food' : 'ATM'],
    about:    `24/7 fuel stop in ${city} with all amenities.`,
  }));

export const MOCK_ROUTES = {
  'Tirupati→Mysore': [
    {
      id: 'rA',
      label: 'Via Vellore & Bangalore',
      hwy: 'NH 716 → NH 44',
      km: 519, dur: '9h 40m', durMin: 580,
      traffic: 'Moderate', toll: 185, fuel: 2600,
      aiScore: 94, aiPick: true,
      tag: 'AI Best Pick', tagKey: 'best', routeColor: '#7EF4C4',
      reason: 'Fastest with best road quality. Passes iconic Vellore Fort, Krishnagiri Dam & Lalbagh.',
      stops: ['Tirupati', 'Chittoor', 'Vellore', 'Krishnagiri', 'Bangalore', 'Mysore'],
      weather: [
        { city: 'Tirupati', icon: '☀️', temp: 28 },
        { city: 'Chittoor', icon: '⛅', temp: 26 },
        { city: 'Vellore',  icon: '☀️', temp: 30 },
        { city: 'Krishnagiri', icon: '☁️', temp: 25 },
        { city: 'Bangalore', icon: '🌧️', temp: 22 },
        { city: 'Mysore',   icon: '⛅', temp: 24 },
      ],
      restaurants: [
        { id: 'rA1', name: 'Annapurna Bhavan',  city: 'Tirupati',    dist: 0.2, type: 'South Indian', rating: 4.8, price: '₹',  priceN: 250, icon: '🍛', open: true,  about: 'Authentic ladoo thali & dosas since 1954' },
        { id: 'rA2', name: 'Sri Bhavan Hotel',  city: 'Vellore',     dist: 0.5, type: 'Chettinad',    rating: 4.6, price: '₹₹', priceN: 600, icon: '🍖', open: true,  about: 'Legendary Chettinad biryani since 1980' },
        { id: 'rA3', name: 'Green Park Dhaba',  city: 'Krishnagiri', dist: 1.2, type: 'Highway',      rating: 4.1, price: '₹',  priceN: 200, icon: '🥘', open: true,  about: 'Quick meals for highway travellers' },
        { id: 'rA4', name: 'MTR Restaurant',    city: 'Bangalore',   dist: 3.5, type: 'South Indian', rating: 4.9, price: '₹₹', priceN: 500, icon: '☕', open: true,  about: 'Bangalore institution since 1924' },
        { id: 'rA5', name: 'Hotel Dasaprakash', city: 'Mysore',      dist: 0.8, type: 'Udupi',        rating: 4.6, price: '₹₹', priceN: 450, icon: '🌺', open: true,  about: 'Authentic Udupi cuisine & famous Mysore Pak' },
      ],
      attractions: [
        { id: 'aA1', name: 'Tirumala Venkateswara', city: 'Tirupati',    dist: 0.5, type: 'Temple',  rating: 4.9, icon: '🛕', open: true, timing: '4AM–11PM',   entry: 'Free', entryN: 0,  about: "World's most visited religious site" },
        { id: 'aA2', name: 'Vellore Fort',           city: 'Vellore',     dist: 0.8, type: 'Fort',    rating: 4.5, icon: '🏯', open: true, timing: '9AM–6PM',    entry: '₹25', entryN: 25, about: '16th-century granite fort with moat' },
        { id: 'aA3', name: 'Krishnagiri Dam',        city: 'Krishnagiri', dist: 2.0, type: 'Nature',  rating: 4.3, icon: '🏞️', open: true, timing: 'All day',    entry: '₹10', entryN: 10, about: 'Scenic reservoir with boating' },
        { id: 'aA4', name: 'Lalbagh Garden',         city: 'Bangalore',   dist: 3.2, type: 'Garden',  rating: 4.5, icon: '🌿', open: true, timing: '6AM–7PM',    entry: '₹20', entryN: 20, about: '240-acre botanical marvel' },
        { id: 'aA5', name: 'Mysore Palace',          city: 'Mysore',      dist: 1.0, type: 'Palace',  rating: 4.8, icon: '🏰', open: true, timing: '10AM–5:30PM', entry: '₹70', entryN: 70, about: 'Illuminated by 97,000 bulbs on Sundays' },
        { id: 'aA6', name: 'Chamundi Hills',         city: 'Mysore',      dist: 5.0, type: 'Temple',  rating: 4.6, icon: '⛰️', open: true, timing: '7AM–6PM',    entry: 'Free', entryN: 0,  about: '1000-step hilltop panoramic views' },
      ],
      hotels: [
        { id: 'hA1', name: 'Hotel Bliss',           city: 'Tirupati',  priceN: 1800,  stars: 3, rating: 4.3, icon: '🏨', type: 'Budget' },
        { id: 'hA2', name: 'The Leela Palace',      city: 'Bangalore', priceN: 18000, stars: 5, rating: 4.8, icon: '👑', type: 'Luxury' },
        { id: 'hA3', name: 'Royal Orchid Metropole',city: 'Mysore',    priceN: 5800,  stars: 4, rating: 4.6, icon: '🌸', type: 'Heritage' },
      ],
      fuelStations: _makeFuelStations(['Tirupati', 'Chittoor', 'Vellore', 'Krishnagiri', 'Bangalore', 'Mysore']),
    },
    {
      id: 'rB',
      label: 'Via Chennai & Coimbatore',
      hwy: 'NH 16 → NH 544',
      km: 648, dur: '11h 20m', durMin: 680,
      traffic: 'Low', toll: 310, fuel: 3200,
      aiScore: 71, aiPick: false,
      tag: 'Scenic Route', tagKey: 'scenic', routeColor: '#FFB347',
      reason: 'Coastal stretch past Marina Beach. Longer but quieter roads.',
      stops: ['Tirupati', 'Chennai', 'Salem', 'Coimbatore', 'Mysore'],
      weather: [
        { city: 'Tirupati',   icon: '☀️', temp: 28 },
        { city: 'Chennai',    icon: '🌤️', temp: 32 },
        { city: 'Salem',      icon: '☀️', temp: 29 },
        { city: 'Coimbatore', icon: '⛅', temp: 27 },
        { city: 'Mysore',     icon: '⛅', temp: 24 },
      ],
      restaurants: [
        { id: 'rB1', name: 'Saravana Bhavan',          city: 'Chennai',    dist: 1.0, type: 'South Indian',  rating: 4.8, price: '₹',  priceN: 300, icon: '🍽️', open: true,  about: 'Legendary global vegetarian chain' },
        { id: 'rB2', name: 'Junior Kuppanna',           city: 'Salem',      dist: 0.4, type: 'Kongu Cuisine', rating: 4.7, price: '₹₹', priceN: 700, icon: '🍗', open: true,  about: 'Famous mutton biryani & kongu specials' },
        { id: 'rB3', name: 'Annapoorna Gowrishankar',  city: 'Coimbatore', dist: 0.6, type: 'Veg',           rating: 4.5, price: '₹',  priceN: 280, icon: '🥗', open: false, about: 'Pure veg Coimbatore institution' },
      ],
      attractions: [
        { id: 'aB1', name: 'Marina Beach',         city: 'Chennai', dist: 2.0, type: 'Beach',  rating: 4.4, icon: '🏖️', open: true, timing: 'All day',  entry: 'Free', entryN: 0, about: "World's 2nd longest urban beach" },
        { id: 'aB2', name: 'Kapaleeshwarar Temple',city: 'Chennai', dist: 1.5, type: 'Temple', rating: 4.6, icon: '🛕', open: true, timing: '5AM–10PM', entry: 'Free', entryN: 0, about: 'Dravidian 7th-century temple' },
        { id: 'aB3', name: 'Yercaud Hills',        city: 'Salem',   dist: 30,  type: 'Hills',  rating: 4.3, icon: '🌄', open: true, timing: 'All day',  entry: 'Free', entryN: 0, about: 'Scenic hills with coffee estates' },
      ],
      hotels: [
        { id: 'hB1', name: 'ITC Grand Chola', city: 'Chennai',    priceN: 12000, stars: 5, rating: 4.7, icon: '🏛️', type: 'Luxury' },
        { id: 'hB2', name: 'Vivanta Coimbatore', city: 'Coimbatore', priceN: 6500, stars: 5, rating: 4.5, icon: '🌴', type: 'Premium' },
      ],
      fuelStations: _makeFuelStations(['Tirupati', 'Chennai', 'Salem', 'Coimbatore', 'Mysore']),
    },
    {
      id: 'rC',
      label: 'Via Kolar Gold Fields',
      hwy: 'NH 75 → SH 82',
      km: 534, dur: '10h 10m', durMin: 610,
      traffic: 'Low', toll: 95, fuel: 2700,
      aiScore: 78, aiPick: false,
      tag: 'Heritage Path', tagKey: 'heritage', routeColor: '#B48EFF',
      reason: 'Historic mining region with quiet roads. Ideal for photography lovers.',
      stops: ['Tirupati', 'Kolar', 'Bangalore', 'Mandya', 'Mysore'],
      weather: [
        { city: 'Tirupati',  icon: '☀️', temp: 28 },
        { city: 'Kolar',     icon: '☀️', temp: 31 },
        { city: 'Bangalore', icon: '🌧️', temp: 22 },
        { city: 'Mandya',    icon: '⛅', temp: 26 },
        { city: 'Mysore',    icon: '⛅', temp: 24 },
      ],
      restaurants: [
        { id: 'rC1', name: 'Maa Bhavani Hotel',  city: 'Kolar',  dist: 0.3, type: 'N. Karnataka',   rating: 4.2, price: '₹', priceN: 180, icon: '🍲', open: true,  about: 'Local North Karnataka thali' },
        { id: 'rC2', name: 'Kamat Hotel Mandya', city: 'Mandya', dist: 0.5, type: 'Mandya Special', rating: 4.4, price: '₹', priceN: 220, icon: '🥛', open: true,  about: 'Famous for curd rice & sweets' },
      ],
      attractions: [
        { id: 'aC1', name: 'KGF Museum',              city: 'Kolar',  dist: 1.0, type: 'Museum', rating: 4.1, icon: '⛏️', open: true, timing: '10AM–5PM', entry: '₹30', entryN: 30, about: 'Historic gold mining heritage' },
        { id: 'aC2', name: 'Ranganathaswamy Temple',  city: 'Mandya', dist: 2.0, type: 'Temple', rating: 4.5, icon: '🛕', open: true, timing: '6AM–8PM',  entry: 'Free', entryN: 0,  about: 'Island temple on Cauvery River' },
      ],
      hotels: [
        { id: 'hC1', name: 'The Gateway Hotel', city: 'Mandya', priceN: 3200, stars: 3, rating: 4.2, icon: '🏡', type: 'Mid-Range' },
      ],
      fuelStations: _makeFuelStations(['Tirupati', 'Kolar', 'Bangalore', 'Mandya', 'Mysore']),
    },
  ],
};

export const MOCK_TRIPS = [
  { id: 't1', name: 'Pilgrimage Circuit',       from: 'Tirupati', to: 'Mysore',  emoji: '🛕', days: 3, people: 4, budget: 15000, status: 'planned',   tags: ['Religious','Heritage'], accent: '#7EF4C4', date: '2025-02-14' },
  { id: 't2', name: 'South India Foodie Trail', from: 'Mumbai',   to: 'Chennai', emoji: '🍛', days: 5, people: 2, budget: 25000, status: 'wishlist',   tags: ['Food','Culture'],       accent: '#FFB347', date: '2025-03-22' },
  { id: 't3', name: 'Coastal Goa Escape',       from: 'Bangalore',to: 'Goa',     emoji: '🏖️', days: 4, people: 3, budget: 30000, status: 'completed',  tags: ['Beach','Relax'],        accent: '#B48EFF', date: '2025-01-05' },
];

export const BUDGET_CATEGORIES = [
  { id: 'fuel',  icon: '⛽', label: 'Fuel',           color: '#FF5F6D', baseMultiplier: 1 },
  { id: 'food',  icon: '🍛', label: 'Food & Dining',  color: '#FFB347', baseMultiplier: 880 },
  { id: 'hotel', icon: '🏨', label: 'Hotels',         color: '#B48EFF', baseMultiplier: 1 },
  { id: 'entry', icon: '🎫', label: 'Entry Fees',     color: '#5BC8F5', baseMultiplier: 1 },
  { id: 'toll',  icon: '🛣️', label: 'Toll Charges',  color: '#7EF4C4', baseMultiplier: 1 },
  { id: 'misc',  icon: '🛍️', label: 'Shopping/Misc', color: '#FF8FAB', baseMultiplier: 550 },
];

export const AI_SAVING_TIPS = [
  { icon: '⛽', tip: 'Fill fuel at city pumps — highway rates are 8–12% higher on average.' },
  { icon: '🏨', tip: 'Book hotels 10+ days in advance for up to 35% savings on the same property.' },
  { icon: '🍛', tip: 'Choose local dhabas over restaurant chains — equal quality, 60% lower cost.' },
  { icon: '🎫', tip: 'Buy attraction bundle passes — save up to ₹200 per person on entry fees.' },
];

// ─── Build itinerary from route ───────────────────────────────────────────────
export const buildItinerary = (route, days) => {
  if (!route) return [];
  const safeAttr = route.attractions || [];
  const safeRest = route.restaurants || [];
  const safeHotels = route.hotels || [];
  const safeFuel = route.fuelStations || [];

  const baseDay1 = [
    { time: '8:30 AM',  type: 'dep',   icon: '🚗', act: `Depart from ${route.stops?.[0] || 'Start'}`,             det: 'Hit the road early. Fill fuel before leaving.',                        tip: 'Departing before 9 AM avoids most morning congestion.' },
    { time: '9:00 AM',  type: 'fuel',  icon: '⛽', act: `Fuel up — ${safeFuel[0]?.name || 'HP Petrol Pump'}`,     det: `Petrol: ₹${safeFuel[0]?.petrol || 96}/L · Diesel: ₹${safeFuel[0]?.diesel || 89}/L`, tip: 'Fill a full tank at the start — highway pumps charge more.' },
    { time: '10:15 AM', type: 'stop',  icon: '☕', act: `Break at ${route.stops?.[1] || 'First Stop'}`,           det: 'Stretch your legs. Local filter coffee and quick snacks.',             tip: 'Roadside dhabas here are authentic and freshly made.' },
    { time: '11:45 AM', type: 'visit', icon: '🏛️', act: `Visit ${safeAttr[1]?.name || safeAttr[0]?.name || 'Key Attraction'}`, det: 'Main attraction on this leg. Allow 60–90 minutes.', tip: 'Go early to beat tourist crowds.' },
    { time: '1:30 PM',  type: 'food',  icon: '🍛', act: `Lunch at ${safeRest[1]?.name || safeRest[0]?.name || 'Local Restaurant'}`, det: 'Regional speciality restaurant.',     tip: 'Arrive before 1 PM on weekends to avoid queues.' },
    { time: '3:30 PM',  type: 'stop',  icon: '🌅', act: 'Scenic viewpoint stop',                                  det: 'Picturesque rest point — great for photography.',                      tip: 'Many good photo spots just off the highway.' },
    { time: '7:00 PM',  type: 'hotel', icon: '🏨', act: `Check in — ${safeHotels[0]?.name || 'Hotel'}`,           det: 'Freshen up and rest.',                                                 tip: 'Book dinner before 7:30 PM in smaller cities.' },
  ];
  const baseDay2 = [
    { time: '7:30 AM',  type: 'dep',   icon: '🌅', act: 'Morning departure',                                      det: 'Enjoy hotel breakfast. Check out before 9 AM.',                        tip: 'Buffet breakfast at heritage hotels is worth staying for.' },
    { time: '8:30 AM',  type: 'fuel',  icon: '⛽', act: `Fuel check — ${safeFuel[1]?.name || 'IOC Pump'}`,        det: `Top up if below half tank. Petrol: ₹${safeFuel[1]?.petrol || 96.5}/L`, tip: 'Always keep tank above 1/4 on highway legs.' },
    { time: '9:30 AM',  type: 'visit', icon: '🌿', act: `Visit ${safeAttr[Math.min(2, safeAttr.length - 1)]?.name || 'Garden/Museum'}`, det: 'Mid-route cultural attraction. Allow 45–60 minutes.', tip: 'Weekday mornings are the least crowded.' },
    { time: '12:00 PM', type: 'food',  icon: '🍽️', act: `Lunch at ${safeRest[Math.min(2, safeRest.length - 1)]?.name || 'Local Eatery'}`, det: 'Iconic local eatery on this route.', tip: 'The thali here is extraordinary value.' },
    { time: '2:30 PM',  type: 'visit', icon: '🏰', act: `Visit ${safeAttr[safeAttr.length - 1]?.name || 'Main Destination'}`, det: 'The crown jewel of the destination.', tip: 'Sunday evenings have special illumination.' },
    { time: '5:30 PM',  type: 'stop',  icon: '⛰️', act: 'Sunset viewpoint',                                       det: 'Best viewpoint for panoramic evening views.',                          tip: 'Carry a light jacket — evenings can be cool at elevation.' },
    { time: '8:00 PM',  type: 'hotel', icon: '🏨', act: `Final hotel — ${safeHotels[safeHotels.length - 1]?.name || 'Hotel'}`, det: 'Settle in at the destination.',       tip: 'Night markets near the main palace/temple are excellent.' },
  ];
  const baseDay3 = [
    { time: '9:00 AM',  type: 'visit', icon: '🛕', act: `Visit ${safeAttr[0]?.name || 'Local Temple'}`,           det: 'Morning spiritual visit.',                                             tip: 'Temple visits are most peaceful early morning.' },
    { time: '11:30 AM', type: 'food',  icon: '☕', act: 'Local breakfast & coffee',                                det: 'Famous local breakfast spot.',                                         tip: 'Filter coffee in South India is not to be missed.' },
    { time: '1:00 PM',  type: 'stop',  icon: '🛍️', act: 'Shopping & souvenirs',                                   det: 'Local market for handicrafts and spices.',                             tip: 'Bargain politely — expect 20–30% off asking price.' },
    { time: '2:30 PM',  type: 'fuel',  icon: '⛽', act: `Fill up for return — ${safeFuel[safeFuel.length - 1]?.name || 'BPCL Pump'}`, det: 'Fill tank before starting return journey.',  tip: 'Fuel is cheaper in cities than on the highway.' },
    { time: '3:00 PM',  type: 'dep',   icon: '🚗', act: 'Begin return journey',                                   det: 'Start heading back in the afternoon.',                                 tip: 'Avoid driving after 8 PM on unfamiliar highways.' },
  ];
  const dayBases = [baseDay1, baseDay2, baseDay3];
  return Array.from({ length: days }, (_, i) => ({ day: i + 1, items: dayBases[i % dayBases.length] }));
};

// ─── Calculate budget ─────────────────────────────────────────────────────────
export const calculateBudget = (route, people, days, style) => {
  if (!route) return null;
  const multiplier = { budget: 0.55, mid: 1, luxury: 2.6 }[style] || 1;
  const avgHotelPrice = (route.hotels || []).length
    ? route.hotels.reduce((a, h) => a + (h.priceN || 0), 0) / route.hotels.length
    : 3000;
  const totalEntryFees = (route.attractions || []).reduce((a, x) => a + (x.entryN || 0), 0);
  const cats = [
    { id: 'fuel',  icon: '⛽', label: 'Fuel',           amount: Math.round((route.fuel || 2000) * multiplier), color: '#FF5F6D' },
    { id: 'food',  icon: '🍛', label: 'Food & Dining',  amount: Math.round(880 * people * days * multiplier), color: '#FFB347' },
    { id: 'hotel', icon: '🏨', label: 'Hotels',         amount: Math.round(avgHotelPrice * Math.min(days, 3) * multiplier), color: '#B48EFF' },
    { id: 'entry', icon: '🎫', label: 'Entry Fees',     amount: Math.round(totalEntryFees * people), color: '#5BC8F5' },
    { id: 'toll',  icon: '🛣️', label: 'Toll Charges',  amount: route.toll || 0, color: '#7EF4C4' },
    { id: 'misc',  icon: '🛍️', label: 'Shopping/Misc', amount: Math.round(550 * people * multiplier), color: '#FF8FAB' },
  ];
  return { cats, total: cats.reduce((a, c) => a + c.amount, 0) };
};
