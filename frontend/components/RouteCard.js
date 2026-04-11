// components/RouteCard.js
import React, { useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { getTrafficColor, getScoreColor } from '../utils/helpers';

const RouteCard = ({ route, selected, onPress, index = 0 }) => {
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay: index * 80, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, delay: index * 80, useNativeDriver: true }),
    ]).start();
  }, []);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const onPressIn = () => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();

  const trafficColor = getTrafficColor(route.traffic);
  const scoreColor = getScoreColor(route.aiScore);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }, { scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        <View style={[
          styles.card,
          {
            backgroundColor: theme.panel,
            borderColor: selected ? route.routeColor : theme.border,
            borderWidth: selected ? 1.5 : 1,
          },
        ]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              {route.aiPick && (
                <LinearGradient colors={theme.gB} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.badge}>
                  <Text style={styles.badgeText}>✨ AI Best Pick</Text>
                </LinearGradient>
              )}
              {!route.aiPick && (
                <View style={[styles.badge, { backgroundColor: `${route.routeColor}20` }]}>
                  <Text style={[styles.badgeText, { color: route.routeColor }]}>{route.tag}</Text>
                </View>
              )}
            </View>
            {/* AI Score */}
            <View style={[styles.scoreChip, { backgroundColor: `${scoreColor}18` }]}>
              <Text style={[styles.scoreText, { color: scoreColor }]}>{route.aiScore}</Text>
              <Text style={[styles.scoreLabel, { color: scoreColor }]}> AI</Text>
            </View>
          </View>

          {/* Route Label */}
          <Text style={[styles.routeLabel, { color: theme.txt }]}>{route.label}</Text>
          <Text style={[styles.hwy, { color: theme.txt2 }]}>{route.hwy}</Text>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <Stat icon="📍" val={`${route.km} km`} theme={theme} />
            <Stat icon="⏱️" val={route.dur} theme={theme} />
            <Stat icon="🛣️" val={`₹${route.toll}`} theme={theme} />
            <View style={[styles.trafficChip, { backgroundColor: `${trafficColor}18` }]}>
              <View style={[styles.dot, { backgroundColor: trafficColor }]} />
              <Text style={[styles.trafficText, { color: trafficColor }]}>{route.traffic}</Text>
            </View>
          </View>

          {/* Score Bar */}
          <View style={styles.barWrap}>
            <View style={[styles.barTrack, { backgroundColor: theme.bg2 }]}>
              <Animated.View style={[styles.barFill, { width: `${route.aiScore}%`, backgroundColor: scoreColor }]} />
            </View>
            <Text style={[styles.barLabel, { color: theme.txt3 }]}>{route.aiScore}/100</Text>
          </View>

          {/* Stops */}
          <View style={styles.stopsRow}>
            {route.stops.map((stop, i) => (
              <React.Fragment key={i}>
                <Text style={[styles.stop, { color: theme.txt2 }]}>{stop}</Text>
                {i < route.stops.length - 1 && <Text style={{ color: theme.txt3, fontSize: 10 }}> → </Text>}
              </React.Fragment>
            ))}
          </View>

          {/* Reason */}
          <Text style={[styles.reason, { color: theme.txt2, borderTopColor: theme.border }]}>
            💡 {route.reason}
          </Text>

          {/* Place counts */}
          <View style={[styles.countsRow, { borderTopColor: theme.border }]}>
            <CountBadge icon="🍛" count={route.restaurants?.length || 0} label="Restaurants" theme={theme} />
            <CountBadge icon="🏛️" count={route.attractions?.length || 0} label="Attractions" theme={theme} />
            <CountBadge icon="🏨" count={route.hotels?.length || 0} label="Hotels" theme={theme} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const Stat = ({ icon, val, theme }) => (
  <View style={styles.stat}>
    <Text style={{ fontSize: 12 }}>{icon}</Text>
    <Text style={[styles.statVal, { color: theme.txt }]}>{val}</Text>
  </View>
);

const CountBadge = ({ icon, count, label, theme }) => (
  <View style={styles.countBadge}>
    <Text style={{ fontSize: 14 }}>{icon}</Text>
    <Text style={[styles.countNum, { color: theme.txt }]}>{count}</Text>
    <Text style={[styles.countLabel, { color: theme.txt3 }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: { flex: 1 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 4,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#06080F' },
  scoreChip: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  scoreText: { fontSize: 20, fontWeight: '800' },
  scoreLabel: { fontSize: 12, fontWeight: '600' },
  routeLabel: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  hwy: { fontSize: 12, marginBottom: 12 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statVal: { fontSize: 12, fontWeight: '600' },
  trafficChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  trafficText: { fontSize: 11, fontWeight: '600' },
  barWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  barTrack: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  barLabel: { fontSize: 11, fontWeight: '600', minWidth: 40 },
  stopsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 },
  stop: { fontSize: 11 },
  reason: { fontSize: 12, lineHeight: 18, paddingTop: 10, borderTopWidth: 1, marginBottom: 10 },
  countsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 10, borderTopWidth: 1 },
  countBadge: { alignItems: 'center', gap: 2 },
  countNum: { fontSize: 16, fontWeight: '700' },
  countLabel: { fontSize: 10 },
});

export default RouteCard;
