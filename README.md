# TakeMeThere — AI-Powered Travel Planner 🌍

A premium React Native (Expo) mobile application for AI-powered road trip planning across India.
Built on the **RouteAI Engine** — compare routes, discover places, build itineraries, and plan budgets.

---

## 📁 Project Structure

```
TakeMeThere/
├── App.js                    ← Root entry point
├── app.json                  ← Expo config
├── babel.config.js
├── package.json
│
├── navigation/
│   └── AppNavigator.js       ← Stack + Bottom Tab navigator
│
├── screens/
│   ├── SplashScreen.js       ← Animated splash with progress bar
│   ├── OnboardingScreen.js   ← 4-slide feature tour
│   ├── HomeScreen.js         ← Search + quick routes + features
│   ├── LoadingScreen.js      ← 6-step AI processing animation
│   ├── RoutesScreen.js       ← Route comparison + place tabs
│   ├── MapScreen.js          ← Animated mock map + places
│   ├── ItineraryScreen.js    ← Day-by-day itinerary builder
│   ├── BudgetScreen.js       ← Full budget planner + AI tips
│   └── ProfileScreen.js      ← Saved trips, favs, settings
│
├── components/
│   ├── RouteCard.js          ← Animated route comparison card
│   ├── PlaceCard.js          ← Restaurant / attraction / hotel card
│   ├── BudgetBar.js          ← Animated budget category bar
│   ├── ItineraryCard.js      ← Timeline-style itinerary item
│   ├── GradientButton.js     ← Press-animated gradient button
│   ├── SearchBar.js          ← City search with autocomplete dropdown
│   ├── MockMapView.js        ← Animated route map (RN Animated)
│   ├── Loader.js             ← Spinner, skeleton, pulsing dot
│   └── Toast.js              ← Slide-in proximity notification
│
├── context/
│   ├── ThemeContext.js       ← Dark/Light theme toggle
│   └── AppContext.js         ← Global state (routes, trips, budget…)
│
├── services/
│   └── api.js                ← fetchRoutes / fetchItinerary / fetchBudget
│
├── constants/
│   ├── theme.js              ← Full design system (colors, spacing, radius)
│   └── mockData.js           ← Rich mock routes, trips, cities
│
└── utils/
    └── helpers.js            ← formatINR, getScoreColor, filterCities…
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS / Android)

### Installation

```bash
# 1. Clone / download the project
cd TakeMeThere

# 2. Install dependencies
npm install

# 3. Start the development server
npx expo start

# 4. Scan the QR code with Expo Go (Android)
#    or press 'i' for iOS simulator / 'a' for Android emulator
```

### Run on specific platform

```bash
npx expo start --ios      # iOS simulator
npx expo start --android  # Android emulator
npx expo start --web      # Web browser (limited support)
```

---

## 📦 Dependencies

| Package                          | Purpose                        |
| -------------------------------- | ------------------------------ |
| `expo` ~51                       | Expo SDK                       |
| `expo-linear-gradient`           | Gradient backgrounds & buttons |
| `expo-splash-screen`             | Native splash screen control   |
| `@react-navigation/native`       | Navigation core                |
| `@react-navigation/native-stack` | Stack navigator                |
| `@react-navigation/bottom-tabs`  | Bottom tab bar                 |
| `react-native-safe-area-context` | Safe area handling             |
| `react-native-screens`           | Native screen optimization     |
| `react-native-svg`               | SVG rendering                  |
| `react-native-reanimated`        | Advanced animations            |
| `@expo/vector-icons`             | Icon library                   |

---

## 🌐 Backend Integration

Currently running in **mock mode**. To connect a real backend:

1. Open `services/api.js`
2. Set `API_BASE_URL` to your backend URL:
   ```js
   const API_BASE_URL = 'https://your-api.railway.app';
   ```
3. Implement the following REST endpoints on your backend:
   - `GET /api/routes?from=Tirupati&to=Mysore`
   - `POST /api/itinerary` `{ routeId, days }`
   - `POST /api/budget` `{ routeId, people, days, style }`
   - `GET /api/popular-routes`

---

## 🎨 Design System

**Colors** (Dark Theme):

- Background: `#06080F` → `#101525`
- Panel: `#19203A`
- Text: `#EBE6FF` / `#7A82A6`
- Accent Red: `#FF5F6D`
- Accent Green: `#7EF4C4`
- Accent Amber: `#FFB347`
- Accent Purple: `#B48EFF`
- Accent Blue: `#5BC8F5`

**Fonts**: Inter (400 / 500 / 600 / 700 / 800)

**Animations**: React Native `Animated` API — spring, timing, sequence, stagger

---

## ✨ Features

- ✅ Animated splash screen
- ✅ 4-slide feature onboarding
- ✅ City autocomplete search
- ✅ 6-step AI loading animation
- ✅ Route comparison with AI scores
- ✅ Animated mock map with pins
- ✅ Place cards (restaurants / attractions / hotels)
- ✅ Favourite places (heart toggle)
- ✅ Day-by-day itinerary builder
- ✅ Budget planner with animated bars
- ✅ Style comparison (Budget / Mid / Luxury)
- ✅ AI saving tips
- ✅ Proximity toast notifications
- ✅ Saved trips management
- ✅ Dark / Light theme toggle
- ✅ Full React Navigation (Stack + Tabs)
- ✅ Context API state management
- ✅ API service layer with mock fallback

---

## 📞 Support

Built with ❤️ using the RouteAI Technical Specification.
For backend setup, refer to `RouteAI-Technical-Documentation.docx`.

> > > > > > > Frontend
