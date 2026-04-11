// screens/HomeScreen.js
import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import SearchBar from '../components/SearchBar';
import GradientButton from '../components/GradientButton';
import { POPULAR_ROUTES } from '../constants/mockData';

const { width } = Dimensions.get('window');

const FEATURES = [
  { icon: '🗺️', title: 'Multi-Route AI', desc: 'Compare all routes with AI scoring' },
  { icon: '🍛', title: 'Place Discovery', desc: 'Restaurants & attractions on route' },
  { icon: '📅', title: 'Itinerary Builder', desc: 'Day-by-day plans with AI tips' },
  { icon: '💰', title: 'Budget Planner', desc: 'Full cost breakdown per style' },
];

export default function HomeScreen({ navigation }) {
  const { theme, toggleTheme, isDark } = useTheme();
  const { searchFrom, setSearchFrom, searchTo, setSearchTo, user } = useApp();
  const [error, setError] = useState('');

  // Animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const heroSlide     = useRef(new Animated.Value(-30)).current;
  const searchSlide   = useRef(new Animated.Value(40)).current;
  const searchOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(heroSlide,     { toValue: 0, duration: 600, useNativeDriver: true }),
      Animated.timing(searchOpacity, { toValue: 1, duration: 500, delay: 300, useNativeDriver: true }),
      Animated.timing(searchSlide,   { toValue: 0, duration: 500, delay: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSearch = () => {
    if (!searchFrom.trim() || !searchTo.trim()) {
      setError('Please enter both source and destination cities.');
      return;
    }
    if (searchFrom.trim().toLowerCase() === searchTo.trim().toLowerCase()) {
      setError('Source and destination must be different.');
      return;
    }
    setError('');
    navigation.navigate('Loading');
  };

  const handleQuickRoute = (route) => {
    setSearchFrom(route.from);
    setSearchTo(route.to);
    setError('');
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg0 }]}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* ── Hero Section ── */}
        <LinearGradient colors={[theme.bg0, theme.bg1, theme.bg2]} style={styles.hero}>
          {/* Orbs */}
          <View style={[styles.orb, styles.orbA, { backgroundColor: theme.A }]} />
          <View style={[styles.orb, styles.orbB, { backgroundColor: theme.B }]} />

          {/* Top bar */}
          <Animated.View style={[styles.topBar, { opacity: headerOpacity }]}>
            <View>
              <Text style={[styles.greeting, { color: theme.txt2 }]}>
                {user ? `Welcome back, ${user.name.split(' ')[0]} 👋` : 'Good to see you 👋'}
              </Text>
              <Text style={[styles.appTitle, { color: theme.txt }]}>
                <Text style={{ color: theme.B }}>Take</Text>
                <Text>Me</Text>
                <Text style={{ color: theme.A }}>There</Text>
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity onPress={toggleTheme} style={[styles.themeBtn, { backgroundColor: theme.panel2 }]}>
                <Text style={{ fontSize: 20 }}>{isDark ? '☀️' : '🌙'}</Text>
              </TouchableOpacity>
              {!user && (
                <TouchableOpacity
                  onPress={() => navigation.navigate('Auth')}
                  style={[styles.themeBtn, { backgroundColor: `${theme.B}20` }]}
                >
                  <Text style={{ fontSize: 20 }}>👤</Text>
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>

          {/* Hero text */}
          <Animated.View style={{ transform: [{ translateY: heroSlide }], opacity: headerOpacity, paddingHorizontal: 24, marginTop: 24, marginBottom: 32 }}>
            <Text style={[styles.heroHeadline, { color: theme.txt }]}>
              Your AI Travel{'\n'}
              <Text style={{ color: theme.A }}>Co-Pilot</Text> is Ready
            </Text>
            <Text style={[styles.heroSub, { color: theme.txt2 }]}>
              Compare every route. Discover hidden gems. Plan the perfect trip.
            </Text>
          </Animated.View>

          {/* Search Card */}
          <Animated.View
            style={[
              styles.searchCard,
              { backgroundColor: theme.panel, borderColor: theme.border2 },
              { opacity: searchOpacity, transform: [{ translateY: searchSlide }] },
            ]}
          >
            <Text style={[styles.searchTitle, { color: theme.txt }]}>Plan Your Route</Text>

            <View style={{ gap: 12, marginBottom: 12 }}>
              <SearchBar
                placeholder="From — source city"
                value={searchFrom}
                onChangeText={setSearchFrom}
                onSelect={setSearchFrom}
                icon="🟢"
              />
              {/* Swap button */}
              <TouchableOpacity
                style={[styles.swapBtn, { backgroundColor: theme.panel2 }]}
                onPress={() => { const t = searchFrom; setSearchFrom(searchTo); setSearchTo(t); }}
              >
                <Text>⇅</Text>
              </TouchableOpacity>
              <SearchBar
                placeholder="To — destination city"
                value={searchTo}
                onChangeText={setSearchTo}
                onSelect={setSearchTo}
                icon="🔴"
              />
            </View>

            {error ? (
              <Text style={[styles.errorText, { color: theme.A }]}>{error}</Text>
            ) : null}

            <GradientButton
              label="Find Routes with AI"
              icon="✨"
              onPress={handleSearch}
              gradient={theme.gA}
              size="lg"
              style={{ marginTop: 4 }}
            />
          </Animated.View>
        </LinearGradient>

        {/* ── Quick Routes ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.txt }]}>✈️ Popular Routes</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
            {POPULAR_ROUTES.map((r, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => handleQuickRoute(r)}
                style={[
                  styles.routeChip,
                  {
                    backgroundColor: theme.panel,
                    borderColor:
                      searchFrom === r.from && searchTo === r.to ? theme.B : theme.border,
                    borderWidth: searchFrom === r.from && searchTo === r.to ? 1.5 : 1,
                  },
                ]}
              >
                <Text style={styles.chipEmoji}>{r.emoji}</Text>
                <View>
                  <Text style={[styles.chipLabel, { color: theme.txt }]}>{r.label}</Text>
                  <Text style={[styles.chipRoute, { color: theme.txt2 }]}>
                    {r.from} → {r.to}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Features Grid ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.txt }]}>🚀 What We Do</Text>
          <View style={styles.featGrid}>
            {FEATURES.map((f, i) => (
              <FeatureCard key={i} feature={f} theme={theme} delay={i * 80} />
            ))}
          </View>
        </View>

        {/* ── AI Badge ── */}
        <View style={{ paddingHorizontal: 24, marginTop: 8 }}>
          <LinearGradient
            colors={[`${theme.D}22`, `${theme.B}22`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.aiBadge, { borderColor: `${theme.D}40` }]}
          >
            <Text style={styles.aiBadgeEmoji}>🤖</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.aiBadgeTitle, { color: theme.txt }]}>Powered by RouteAI Engine</Text>
              <Text style={[styles.aiBadgeSub, { color: theme.txt2 }]}>
                Scores routes on road quality · time · attractions · tolls · scenic value
              </Text>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    </View>
  );
}

const FeatureCard = ({ feature, theme, delay }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.featCard, { backgroundColor: theme.panel, borderColor: theme.border, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <Text style={styles.featIcon}>{feature.icon}</Text>
      <Text style={[styles.featTitle, { color: theme.txt }]}>{feature.title}</Text>
      <Text style={[styles.featDesc, { color: theme.txt2 }]}>{feature.desc}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: {
    paddingTop: 56,
    paddingBottom: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 300,
    opacity: 0.08,
  },
  orbA: { width: 280, height: 280, top: -80, right: -80 },
  orbB: { width: 220, height: 220, bottom: 40, left: -60 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  greeting: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  appTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  themeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroHeadline: {
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 42,
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  heroSub: { fontSize: 15, lineHeight: 24 },
  searchCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 14,
  },
  searchTitle: { fontSize: 17, fontWeight: '700', marginBottom: 16 },
  swapBtn: {
    alignSelf: 'flex-end',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -4,
    marginBottom: -4,
  },
  errorText: { fontSize: 13, fontWeight: '500', marginBottom: 8 },
  section: { paddingHorizontal: 24, marginTop: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 14 },
  chipScroll: { gap: 10, paddingRight: 24 },
  routeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  chipEmoji: { fontSize: 22 },
  chipLabel: { fontSize: 13, fontWeight: '700' },
  chipRoute: { fontSize: 11, marginTop: 1 },
  featGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  featCard: {
    width: (width - 60) / 2,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  featIcon: { fontSize: 28, marginBottom: 4 },
  featTitle: { fontSize: 14, fontWeight: '700' },
  featDesc: { fontSize: 12, lineHeight: 17 },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginTop: 4,
  },
  aiBadgeEmoji: { fontSize: 28 },
  aiBadgeTitle: { fontSize: 13, fontWeight: '700', marginBottom: 3 },
  aiBadgeSub: { fontSize: 12, lineHeight: 17 },
});
