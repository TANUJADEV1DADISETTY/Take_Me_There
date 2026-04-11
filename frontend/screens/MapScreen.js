// screens/MapScreen.js
// ─────────────────────────────────────────────────────────────────────────────
// Fixes applied:
//  • Added ⛽ Fuel and 🏨 Hotels tabs alongside Restaurants/Attractions
//  • fuelStations and hotels rendered in place list with correct PlaceCard type
//  • City filter chips include fuel station cities
//  • Null guards on selectedRoute arrays
//  • clearSession NOT called here — only after full trip completion
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import MockMapView from '../components/MockMapView';
import PlaceCard from '../components/PlaceCard';
import GradientButton from '../components/GradientButton';
import { getRandomNotification } from '../utils/helpers';

const { width } = Dimensions.get('window');

// Added 'fuel' and 'hotels' tabs
const TABS = [
  { key: 'restaurants', label: '🍛 Food' },
  { key: 'attractions', label: '🏛️ Sights' },
  { key: 'fuel',        label: '⛽ Fuel' },
  { key: 'hotels',      label: '🏨 Hotels' },
  { key: 'itinerary',   label: '📅 Plan' },
];

export default function MapScreen({ navigation }) {
  const { theme } = useTheme();
  const {
    selectedRoute, activeTab, setActiveTab,
    pushNotification, itinerary,
    startTrip,
  } = useApp();

  const [filterCity, setFilterCity] = useState('All');
  const bottomAnim = useRef(new Animated.Value(0)).current;
  const slideAnim  = useRef(new Animated.Value(80)).current;

  useEffect(() => {
    // Reset filter when tab changes
    setFilterCity('All');
  }, [activeTab]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(bottomAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim,  { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();

    // Proximity notifications — includes fuel + hotels via updated helper
    const interval = setInterval(() => {
      if (selectedRoute) {
        const notif = getRandomNotification(selectedRoute);
        if (notif) pushNotification(notif);
      }
    }, 6800);

    return () => clearInterval(interval);
  }, [selectedRoute]);

  // ── Empty state ────────────────────────────────────────────────────────────
  if (!selectedRoute) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.bg0 }]}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>🗺️</Text>
        <Text style={[styles.emptyTitle, { color: theme.txt }]}>No Route Selected</Text>
        <Text style={[styles.emptyText, { color: theme.txt2 }]}>
          Search and select a route to view the map.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('HomeStack', { screen: 'Home' })}
          style={[styles.emptyBtn, { backgroundColor: theme.panel2 }]}
        >
          <Text style={[styles.emptyBtnText, { color: theme.B }]}>Go to Search →</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Derive place list for the active tab ───────────────────────────────────
  const restaurants  = selectedRoute.restaurants  || [];
  const attractions  = selectedRoute.attractions  || [];
  const fuelStations = selectedRoute.fuelStations || [];
  const hotels       = selectedRoute.hotels       || [];

  const activePlaces =
    activeTab === 'restaurants' ? restaurants :
    activeTab === 'attractions' ? attractions :
    activeTab === 'fuel'        ? fuelStations :
    activeTab === 'hotels'      ? hotels :
    [];

  // ── Build city chips from whichever list is active ─────────────────────────
  const cities = ['All', ...new Set(activePlaces.map((p) => p.city).filter(Boolean))];

  const filteredPlaces = filterCity === 'All'
    ? activePlaces
    : activePlaces.filter((p) => p.city === filterCity);

  const handleNotify = (place) => {
    pushNotification({
      title:   `🔔 Alert Set`,
      message: `Notifying when near ${place.name}`,
      icon:    place.icon || '📍',
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg0 }]}>
      {/* ── Top bar ── */}
      <View style={[styles.topBar, { backgroundColor: theme.panel, borderBottomColor: theme.border }]}>
        <View style={styles.topBarLeft}>
          <Text style={[styles.routeName, { color: theme.txt }]} numberOfLines={1}>
            {selectedRoute.label}
          </Text>
          <Text style={[styles.routeMeta, { color: theme.txt2 }]}>
            {selectedRoute.km} km · {selectedRoute.dur} · {selectedRoute.traffic} traffic
          </Text>
        </View>
        <View style={[styles.scoreChip, { backgroundColor: `${selectedRoute.routeColor}20` }]}>
          <Text style={[styles.scoreVal, { color: selectedRoute.routeColor }]}>{selectedRoute.aiScore}</Text>
          <Text style={[styles.scoreLabel, { color: selectedRoute.routeColor }]}>AI</Text>
        </View>
      </View>

      {/* ── Map ── */}
      <View style={styles.mapWrap}>
        <MockMapView route={selectedRoute} />
      </View>

      {/* ── Start Trip CTA ── */}
      <View style={{ paddingHorizontal: 16, paddingVertical: 8, backgroundColor: theme.bg0 }}>
        <GradientButton
          label="🚗 Start Trip Now"
          onPress={() => { startTrip(); navigation.navigate('StartTrip'); }}
          gradient={theme.gA}
          size="lg"
        />
      </View>

      {/* ── Bottom panel ── */}
      <Animated.View
        style={[
          styles.bottomPanel,
          { backgroundColor: theme.panel, borderTopColor: theme.border2, opacity: bottomAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Tabs — scrollable row for 5 tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.tabRow, { backgroundColor: theme.bg2 }]}
        >
          {TABS.map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tab, activeTab === t.key && { backgroundColor: theme.panel }]}
              onPress={() => setActiveTab(t.key)}
            >
              <Text style={[styles.tabText, { color: activeTab === t.key ? theme.B : theme.txt3 }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* City filter chips */}
        {activeTab !== 'itinerary' && cities.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cityChips}
          >
            {cities.map((city) => (
              <TouchableOpacity
                key={city}
                onPress={() => setFilterCity(city)}
                style={[
                  styles.cityChip,
                  { backgroundColor: filterCity === city ? theme.B : theme.panel2, borderColor: filterCity === city ? theme.B : theme.border },
                ]}
              >
                <Text style={[styles.cityChipText, { color: filterCity === city ? '#06080F' : theme.txt2 }]}>
                  {city}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Place list */}
        {activeTab !== 'itinerary' ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 14, paddingBottom: 20 }}
            style={{ maxHeight: 260 }}
          >
            {filteredPlaces.length === 0 ? (
              <Text style={{ color: theme.txt2, textAlign: 'center', padding: 20 }}>
                No {activeTab} found along this route.
              </Text>
            ) : (
              filteredPlaces.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  type={
                    activeTab === 'fuel'   ? 'fuel'   :
                    activeTab === 'hotels' ? 'hotel'  :
                    activeTab === 'attractions' ? 'attraction' : 'restaurant'
                  }
                  onNotify={handleNotify}
                />
              ))
            )}
          </ScrollView>
        ) : (
          <View style={{ padding: 14 }}>
            <Text style={[styles.itinLabel, { color: theme.txt2 }]}>
              📅 {itinerary.length} day itinerary generated
            </Text>
            <TouchableOpacity
              style={[styles.viewItinBtn, { backgroundColor: theme.panel2 }]}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Itinerary' })}
            >
              <Text style={[styles.viewItinText, { color: theme.B }]}>View Full Itinerary →</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyTitle: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  emptyBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  emptyBtnText: { fontSize: 15, fontWeight: '600' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 56, paddingBottom: 14, borderBottomWidth: 1 },
  topBarLeft: { flex: 1, marginRight: 10 },
  routeName: { fontSize: 15, fontWeight: '700' },
  routeMeta: { fontSize: 11, marginTop: 2 },
  scoreChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, alignItems: 'center' },
  scoreVal: { fontSize: 18, fontWeight: '800' },
  scoreLabel: { fontSize: 10, fontWeight: '600' },
  mapWrap: { flex: 1, margin: 12 },
  bottomPanel: { borderTopLeftRadius: 20, borderTopRightRadius: 20, borderTopWidth: 1, overflow: 'hidden' },
  tabRow: { margin: 12, borderRadius: 12, padding: 4, gap: 2 },
  tab: { paddingVertical: 9, paddingHorizontal: 12, borderRadius: 10, alignItems: 'center' },
  tabText: { fontSize: 12, fontWeight: '600' },
  cityChips: { paddingHorizontal: 14, paddingBottom: 10, gap: 8 },
  cityChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  cityChipText: { fontSize: 12, fontWeight: '600' },
  itinLabel: { fontSize: 14, marginBottom: 12 },
  viewItinBtn: { padding: 14, borderRadius: 12, alignItems: 'center' },
  viewItinText: { fontSize: 15, fontWeight: '600' },
});
