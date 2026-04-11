// screens/ItineraryScreen.js
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import ItineraryCard from '../components/ItineraryCard';
import GradientButton from '../components/GradientButton';
import { fetchItinerary } from '../services/api';
import { MOCK_TRIPS } from '../constants/mockData';
import { getTripStatusConfig, formatINR } from '../utils/helpers';

const { width } = Dimensions.get('window');

export default function ItineraryScreen({ navigation }) {
  const { theme } = useTheme();
  const {
    selectedRoute, itinerary, setItinerary,
    itineraryDays, setItineraryDays,
    activeDay, setActiveDay,
    savedTrips, addSavedTrip,
    searchFrom, searchTo,
    startTrip,
  } = useApp();

  const [selectedTrip, setSelectedTrip] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeSource, setActiveSource] = useState('saved'); // 'saved' | 'current'
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    // Auto-load current route itinerary if available
    if (selectedRoute && itinerary.length === 0) {
      loadItinerary(selectedRoute, itineraryDays);
    }
  }, []);

  const loadItinerary = async (route, days) => {
    setLoading(true);
    try {
      const data = await fetchItinerary(route, days);
      setItinerary(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDayChange = (day) => setActiveDay(day);

  const handleDaysChange = (delta) => {
    const newDays = Math.min(5, Math.max(1, itineraryDays + delta));
    setItineraryDays(newDays);
    if (selectedRoute) loadItinerary(selectedRoute, newDays);
  };

  const handleSaveTrip = () => {
    if (!selectedRoute || !searchFrom || !searchTo) return;
    const trip = {
      id: `t_${Date.now()}`,
      name: `${searchFrom} → ${searchTo}`,
      from: searchFrom,
      to: searchTo,
      emoji: '✈️',
      days: itineraryDays,
      people: 2,
      budget: 0,
      status: 'planned',
      tags: ['Custom'],
      accent: selectedRoute.routeColor || '#7EF4C4',
      date: new Date().toISOString().split('T')[0],
    };
    addSavedTrip(trip);
  };

  const currentDayItems = itinerary.find((d) => d.day === activeDay)?.items || [];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg0 }]}>
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerAnim }]}>
        <LinearGradient colors={[theme.bg0, theme.bg1]} style={styles.headerBg}>
          <Text style={[styles.headerTitle, { color: theme.txt }]}>📅 Itinerary Builder</Text>
          <Text style={[styles.headerSub, { color: theme.txt2 }]}>AI-generated day-by-day plans</Text>
        </LinearGradient>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Source toggle */}
        <View style={[styles.toggleRow, { backgroundColor: theme.panel2, borderColor: theme.border }]}>
          {['saved', 'current'].map((src) => (
            <TouchableOpacity
              key={src}
              style={[styles.toggleBtn, activeSource === src && { backgroundColor: theme.bg0 }]}
              onPress={() => setActiveSource(src)}
            >
              <Text style={[styles.toggleText, { color: activeSource === src ? theme.B : theme.txt3 }]}>
                {src === 'saved' ? '🗂️ Saved Trips' : '✈️ Current Route'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Saved trips panel */}
        {activeSource === 'saved' && (
          <View style={{ paddingHorizontal: 16, marginBottom: 8 }}>
            <View style={styles.tripsGrid}>
              {savedTrips.map((trip) => (
                <SavedTripCard
                  key={trip.id}
                  trip={trip}
                  selected={selectedTrip?.id === trip.id}
                  theme={theme}
                  onPress={() => setSelectedTrip(trip)}
                />
              ))}
            </View>
            {selectedTrip && (
              <View style={[styles.tripDetail, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                <Text style={[styles.tripDetailTitle, { color: theme.txt }]}>
                  {selectedTrip.emoji} {selectedTrip.name}
                </Text>
                <View style={styles.tripStats}>
                  <TripStat icon="📅" val={`${selectedTrip.days} days`} theme={theme} />
                  <TripStat icon="👥" val={`${selectedTrip.people} people`} theme={theme} />
                  <TripStat icon="💰" val={formatINR(selectedTrip.budget)} theme={theme} />
                </View>
                <View style={styles.tripTags}>
                  {selectedTrip.tags.map((tag) => (
                    <View key={tag} style={[styles.tag, { backgroundColor: `${selectedTrip.accent}20` }]}>
                      <Text style={[styles.tagText, { color: selectedTrip.accent }]}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}

        {/* Current route itinerary */}
        {activeSource === 'current' && (
          <View style={{ paddingHorizontal: 16 }}>
            {!selectedRoute ? (
              <View style={[styles.emptyCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                <Text style={{ fontSize: 40, marginBottom: 12 }}>🗺️</Text>
                <Text style={[styles.emptyTitle, { color: theme.txt }]}>No Route Selected</Text>
                <Text style={[styles.emptySub, { color: theme.txt2 }]}>
                  Search for a route first to generate an AI itinerary.
                </Text>
              </View>
            ) : (
              <>
                {/* Route info */}
                <View style={[styles.routeInfo, { backgroundColor: theme.panel, borderColor: `${selectedRoute.routeColor}40` }]}>
                  <View style={[styles.routeAccent, { backgroundColor: selectedRoute.routeColor }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.routeInfoLabel, { color: theme.txt }]}>{selectedRoute.label}</Text>
                    <Text style={[styles.routeInfoSub, { color: theme.txt2 }]}>
                      {selectedRoute.km} km · {selectedRoute.dur}
                    </Text>
                  </View>
                  <Text style={[styles.routeScore, { color: selectedRoute.routeColor }]}>{selectedRoute.aiScore}</Text>
                </View>

                {/* Days control */}
                <View style={[styles.daysControl, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                  <Text style={[styles.daysLabel, { color: theme.txt }]}>Trip Duration</Text>
                  <View style={styles.daysRow}>
                    <TouchableOpacity
                      style={[styles.daysBtn, { backgroundColor: theme.panel2 }]}
                      onPress={() => handleDaysChange(-1)}
                    >
                      <Text style={{ color: theme.txt, fontSize: 18 }}>−</Text>
                    </TouchableOpacity>
                    <Text style={[styles.daysVal, { color: theme.txt }]}>{itineraryDays} days</Text>
                    <TouchableOpacity
                      style={[styles.daysBtn, { backgroundColor: theme.panel2 }]}
                      onPress={() => handleDaysChange(1)}
                    >
                      <Text style={{ color: theme.txt, fontSize: 18 }}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Day tabs */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayTabs}>
                  {itinerary.map((d) => (
                    <TouchableOpacity
                      key={d.day}
                      onPress={() => handleDayChange(d.day)}
                      style={[
                        styles.dayTab,
                        {
                          backgroundColor: activeDay === d.day ? selectedRoute.routeColor : theme.panel2,
                          borderColor: activeDay === d.day ? selectedRoute.routeColor : theme.border,
                        },
                      ]}
                    >
                      <Text style={[styles.dayTabText, { color: activeDay === d.day ? '#06080F' : theme.txt2 }]}>
                        Day {d.day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* Itinerary items — expandable */}
                {loading ? (
                  <View style={{ padding: 20, alignItems: 'center' }}>
                    <Text style={[{ color: theme.txt2 }]}>Building AI itinerary…</Text>
                  </View>
                ) : currentDayItems.length > 0 ? (
                  <View style={{ marginTop: 4 }}>
                    {currentDayItems.map((item, i) => (
                      <ExpandableItineraryCard
                        key={i}
                        item={item}
                        index={i}
                        isLast={i === currentDayItems.length - 1}
                        theme={theme}
                      />
                    ))}
                  </View>
                ) : (
                  <Text style={{ color: theme.txt2, textAlign: 'center', padding: 24 }}>
                    No itinerary data for this day.
                  </Text>
                )}

                {/* Stats sidebar */}
                <View style={[styles.statsGrid, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                  <Text style={[styles.statsTitle, { color: theme.txt }]}>📊 Trip Overview</Text>
                  <View style={styles.statsRow}>
                    <StatItem icon="📍" label="Distance" val={`${selectedRoute.km} km`} theme={theme} />
                    <StatItem icon="⏱️" label="Duration" val={selectedRoute.dur} theme={theme} />
                    <StatItem icon="🍛" label="Restaurants" val={selectedRoute.restaurants?.length} theme={theme} />
                    <StatItem icon="🏛️" label="Attractions" val={selectedRoute.attractions?.length} theme={theme} />
                    <StatItem icon="🏨" label="Hotels" val={selectedRoute.hotels?.length} theme={theme} />
                    <StatItem icon="🛣️" label="Toll" val={`₹${selectedRoute.toll}`} theme={theme} />
                  </View>
                  <View style={[styles.aiTip, { backgroundColor: `${theme.B}15`, borderColor: `${theme.B}30` }]}>
                    <Text style={[styles.aiTipText, { color: theme.B }]}>
                      💡 AI Tip: Best overnight stop is {selectedRoute.hotels[0]?.city || selectedRoute.stops[Math.floor(selectedRoute.stops.length / 2)]} — ideal mid-route rest point.
                    </Text>
                  </View>
                </View>

                {/* CTAs */}
                <View style={styles.ctaRow}>
                  <GradientButton
                    label="Save Trip"
                    icon="💾"
                    onPress={handleSaveTrip}
                    gradient={theme.gC}
                    size="md"
                    style={{ flex: 1 }}
                  />
                  <GradientButton
                    label="Budget →"
                    icon="💰"
                    onPress={() => navigation.navigate('MainTabs', { screen: 'Budget' })}
                    gradient={theme.gA}
                    size="md"
                    style={{ flex: 1 }}
                  />
                </View>
                <GradientButton
                  label="🚗 Start Trip Now"
                  onPress={() => { startTrip(); navigation.navigate('StartTrip'); }}
                  gradient={['#FF5F6D', '#FFB347']}
                  size="lg"
                  style={{ marginTop: 8 }}
                />
              </>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const SavedTripCard = ({ trip, selected, theme, onPress }) => {
  const statusCfg = getTripStatusConfig(trip.status);
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.tripCard,
        {
          backgroundColor: theme.panel,
          borderColor: selected ? trip.accent : theme.border,
          borderWidth: selected ? 1.5 : 1,
        },
      ]}
    >
      <Text style={styles.tripEmoji}>{trip.emoji}</Text>
      <Text style={[styles.tripName, { color: theme.txt }]} numberOfLines={1}>{trip.name}</Text>
      <Text style={[styles.tripRoute, { color: theme.txt2 }]}>{trip.from} → {trip.to}</Text>
      <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
        <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
      </View>
    </TouchableOpacity>
  );
};

const TripStat = ({ icon, val, theme }) => (
  <View style={styles.tripStat}>
    <Text style={{ fontSize: 14 }}>{icon}</Text>
    <Text style={[styles.tripStatVal, { color: theme.txt }]}>{val}</Text>
  </View>
);

const StatItem = ({ icon, label, val, theme }) => (
  <View style={styles.statItem}>
    <Text style={{ fontSize: 18 }}>{icon}</Text>
    <Text style={[styles.statVal, { color: theme.txt }]}>{val}</Text>
    <Text style={[styles.statLabel, { color: theme.txt3 }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingTop: 56 },
  headerBg: { paddingHorizontal: 24, paddingBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  headerSub: { fontSize: 13, marginTop: 4 },
  toggleRow: {
    flexDirection: 'row',
    margin: 16,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    gap: 2,
  },
  toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  toggleText: { fontSize: 13, fontWeight: '600' },
  tripsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  tripCard: {
    width: (width - 52) / 2,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  tripEmoji: { fontSize: 28, marginBottom: 4 },
  tripName: { fontSize: 13, fontWeight: '700', lineHeight: 17 },
  tripRoute: { fontSize: 11 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginTop: 4 },
  statusText: { fontSize: 10, fontWeight: '700' },
  tripDetail: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 8 },
  tripDetailTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  tripStats: { flexDirection: 'row', gap: 16, marginBottom: 10 },
  tripStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tripStatVal: { fontSize: 13, fontWeight: '600' },
  tripTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText: { fontSize: 11, fontWeight: '600' },
  emptyCard: { borderRadius: 20, borderWidth: 1, padding: 32, alignItems: 'center', marginTop: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    overflow: 'hidden',
    marginBottom: 12,
    padding: 12,
    gap: 12,
  },
  routeAccent: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  routeInfoLabel: { fontSize: 14, fontWeight: '700' },
  routeInfoSub: { fontSize: 12, marginTop: 2 },
  routeScore: { fontSize: 22, fontWeight: '800' },
  daysControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  daysLabel: { fontSize: 15, fontWeight: '600' },
  daysRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  daysBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  daysVal: { fontSize: 16, fontWeight: '700', minWidth: 60, textAlign: 'center' },
  dayTabs: { gap: 8, paddingBottom: 14 },
  dayTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  dayTabText: { fontSize: 13, fontWeight: '600' },
  statsGrid: { borderRadius: 16, borderWidth: 1, padding: 16, marginTop: 12 },
  statsTitle: { fontSize: 14, fontWeight: '700', marginBottom: 14 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 14 },
  statItem: { alignItems: 'center', gap: 3, minWidth: 70 },
  statVal: { fontSize: 15, fontWeight: '700' },
  statLabel: { fontSize: 10 },
  aiTip: { borderRadius: 10, borderWidth: 1, padding: 10 },
  aiTipText: { fontSize: 12, lineHeight: 18 },
  ctaRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
});

// ─────────────────────────────────────────────────────────────────
// ExpandableItineraryCard — tap to expand/collapse details & AI tip
// ─────────────────────────────────────────────────────────────────
const TYPE_COLORS = {
  dep:   { bg: '#5BC8F520', border: '#5BC8F5' },
  stop:  { bg: '#FFB34720', border: '#FFB347' },
  visit: { bg: '#7EF4C420', border: '#7EF4C4' },
  food:  { bg: '#FF5F6D20', border: '#FF5F6D' },
  hotel: { bg: '#B48EFF20', border: '#B48EFF' },
};

const ExpandableItineraryCard = ({ item, index, isLast, theme }) => {
  const [expanded, setExpanded] = React.useState(false);
  const fadeAnim   = React.useRef(new Animated.Value(0)).current;
  const slideAnim  = React.useRef(new Animated.Value(20)).current;
  const heightAnim = React.useRef(new Animated.Value(0)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 350, delay: index * 60, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 350, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, [index]);

  const toggleExpand = () => {
    const toVal = expanded ? 0 : 1;
    setExpanded(!expanded);
    Animated.parallel([
      Animated.timing(heightAnim, { toValue: toVal, duration: 300, useNativeDriver: false }),
      Animated.timing(rotateAnim, { toValue: toVal, duration: 250, useNativeDriver: true }),
    ]).start();
  };

  const typeStyle = TYPE_COLORS[item.type] || TYPE_COLORS.stop;
  const chevronRotate = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const expandHeight  = heightAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 90] });

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <View style={expStyles.row}>
        {/* Timeline */}
        <View style={expStyles.timeline}>
          <View style={[expStyles.dot, { backgroundColor: typeStyle.border }]} />
          {!isLast && <View style={[expStyles.line, { backgroundColor: theme.border2 }]} />}
        </View>

        {/* Card */}
        <TouchableOpacity
          onPress={toggleExpand}
          activeOpacity={0.9}
          style={[expStyles.card, { backgroundColor: typeStyle.bg, borderColor: typeStyle.border }]}
        >
          {/* Header row */}
          <View style={expStyles.cardHeader}>
            <Text style={expStyles.icon}>{item.icon}</Text>
            <View style={expStyles.headerText}>
              <Text style={[expStyles.time, { color: typeStyle.border }]}>{item.time}</Text>
              <Text style={[expStyles.act, { color: theme.txt }]}>{item.act}</Text>
            </View>
            <Animated.Text style={[{ color: theme.txt3, fontSize: 12 }, { transform: [{ rotate: chevronRotate }] }]}>
              ▼
            </Animated.Text>
          </View>

          {/* Expandable body */}
          <Animated.View style={{ height: expandHeight, overflow: 'hidden' }}>
            <View style={{ paddingTop: 8, gap: 6 }}>
              {item.det && (
                <Text style={[expStyles.det, { color: theme.txt2 }]}>{item.det}</Text>
              )}
              {item.tip && (
                <View style={[expStyles.tipBox, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                  <Text style={[expStyles.tipText, { color: theme.B }]}>💡 {item.tip}</Text>
                </View>
              )}
            </View>
          </Animated.View>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const expStyles = StyleSheet.create({
  row:      { flexDirection: 'row', marginBottom: 4 },
  timeline: { width: 24, alignItems: 'center', paddingTop: 14 },
  dot:      { width: 10, height: 10, borderRadius: 5, zIndex: 1 },
  line:     { width: 2, flex: 1, marginTop: 4 },
  card:     { flex: 1, borderRadius: 12, borderWidth: 1, padding: 12, marginLeft: 10, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  icon:     { fontSize: 22, marginTop: 2 },
  headerText: { flex: 1 },
  time:     { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  act:      { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  det:      { fontSize: 12, lineHeight: 18 },
  tipBox:   { borderRadius: 8, borderWidth: 1, padding: 8 },
  tipText:  { fontSize: 12, lineHeight: 18 },
});
