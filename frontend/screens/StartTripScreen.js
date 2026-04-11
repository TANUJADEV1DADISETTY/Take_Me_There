// screens/StartTripScreen.js
// ─────────────────────────────────────────────────────────────────────────────
// Fixes applied:
//  • notifIntervalRef used (was out-of-scope in cleanup)
//  • handleEndTrip clears BOTH intervals before calling endTrip
//  • null guard on selectedRoute — redirects gracefully
//  • endTrip return value checked before navigating
//  • Fuel station events added to live feed
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  Dimensions, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import MockMapView from '../components/MockMapView';
import { getRandomNotification } from '../utils/helpers';

const { width } = Dimensions.get('window');

const MOCK_GPS_EVENTS = [
  { at: 0,     msg: '🚗 Trip started! Have a safe journey.',           type: 'info'  },
  { at: 8000,  msg: '⛽ Fuel station 2 km ahead on left.',             type: 'fuel'  },
  { at: 16000, msg: '🍛 Restaurant near next exit — 0.8 km.',         type: 'place' },
  { at: 24000, msg: '⚠️ Speed limit 60 km/h in this zone.',            type: 'warn'  },
  { at: 32000, msg: '🛕 Attraction 1.5 km off-route — Detour?',       type: 'place' },
  { at: 40000, msg: '✅ Halfway point reached! Great progress.',        type: 'info'  },
  { at: 48000, msg: '⛽ Next fuel stop — IOC pump in 1 km.',           type: 'fuel'  },
  { at: 52000, msg: '🏨 Hotel 3 km ahead — check-in available.',       type: 'place' },
  { at: 62000, msg: '🏁 Approaching destination — 15 km left.',        type: 'info'  },
  { at: 72000, msg: '🎉 Destination reached! Trip complete.',           type: 'done'  },
];

export default function StartTripScreen({ navigation }) {
  const { theme } = useTheme();
  const { selectedRoute, searchFrom, searchTo, endTrip, pushNotification } = useApp();

  const [mockProgress, setMockProgress] = useState(0);
  const [tripDone,     setTripDone]     = useState(false);
  const [liveEvents,   setLiveEvents]   = useState([]);
  const [mockSpeed]                     = useState(65 + Math.floor(Math.random() * 25));

  const progressAnim    = useRef(new Animated.Value(0)).current;
  const fadeAnim        = useRef(new Animated.Value(0)).current;
  const pulseAnim       = useRef(new Animated.Value(1)).current;
  const startTime       = useRef(Date.now());
  const intervalRef     = useRef(null);   // progress ticker
  const notifIntervalRef = useRef(null);  // proximity notifs — FIX: was a local const, now a ref

  // Guard: if selectedRoute is null when screen mounts, go back safely
  useEffect(() => {
    if (!selectedRoute) {
      console.warn('[StartTripScreen] No selectedRoute — redirecting to MainTabs');
      navigation.replace('MainTabs');
      return;
    }

    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,   duration: 800, useNativeDriver: true }),
      ])
    ).start();

    // ── Proximity notifications every 7 s ─────────────────────────────────
    notifIntervalRef.current = setInterval(() => {
      const notif = getRandomNotification(selectedRoute);
      if (notif) pushNotification(notif);
    }, 7000);

    // ── Progress ticker every 2 s ─────────────────────────────────────────
    intervalRef.current = setInterval(() => {
      const elapsedMs = Date.now() - startTime.current;
      const totalMs   = 80000;
      const progress  = Math.min(elapsedMs / totalMs, 1);

      setMockProgress(progress);

      Animated.timing(progressAnim, {
        toValue: progress, duration: 2000, useNativeDriver: false,
      }).start();

      // Emit GPS events — each fires once in its 2.5 s window
      MOCK_GPS_EVENTS.forEach((evt) => {
        if (elapsedMs >= evt.at && elapsedMs < evt.at + 2500) {
          setLiveEvents((prev) => {
            if (prev.find((e) => e.at === evt.at)) return prev;
            if (evt.type === 'done') {
              // Auto-complete after showing the event
              setTimeout(() => setTripDone(true), 1500);
            }
            return [{ ...evt, id: Date.now() }, ...prev].slice(0, 5);
          });
        }
      });

      if (progress >= 1) {
        _clearIntervals();
        setTimeout(() => setTripDone(true), 1500);
      }
    }, 2000);

    // Cleanup: clear both intervals on unmount
    return () => _clearIntervals();
  }, []); // run once on mount — selectedRoute read from ref inside context

  const _clearIntervals = () => {
    if (intervalRef.current)      { clearInterval(intervalRef.current);      intervalRef.current = null; }
    if (notifIntervalRef.current) { clearInterval(notifIntervalRef.current); notifIntervalRef.current = null; }
  };

  const handleEndTrip = () => {
    // 1. Stop all intervals immediately
    _clearIntervals();
    // 2. Call endTrip — returns false if no route (safe guard)
    const ok = endTrip();
    if (ok) {
      navigation.replace('TripCompletion');
    } else {
      // No route was set — just go home cleanly
      navigation.replace('MainTabs');
    }
  };

  // Null guard for render (selectedRoute may be null on first render before redirect)
  if (!selectedRoute) return null;

  const kmCovered   = Math.round(selectedRoute.km * mockProgress);
  const kmRemaining = Math.max(selectedRoute.km - kmCovered, 0);
  const progressBarWidth = progressAnim.interpolate({
    inputRange: [0, 1], outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.root, { backgroundColor: theme.bg0 }]}>
      <LinearGradient colors={[theme.bg0, 'transparent']} style={styles.topGradient} pointerEvents="none" />

      {/* HUD */}
      <Animated.View style={[styles.hud, { backgroundColor: `${theme.panel}F0`, borderBottomColor: theme.border2, opacity: fadeAnim }]}>
        <View style={styles.hudLeft}>
          <Animated.View style={[styles.liveDot, { backgroundColor: tripDone ? theme.B : theme.A, transform: [{ scale: pulseAnim }] }]} />
          <Text style={[styles.hudStatus, { color: theme.txt }]}>
            {tripDone ? '🏁 Arrived!' : '🚗 Trip in Progress'}
          </Text>
        </View>
        <TouchableOpacity onPress={handleEndTrip} style={[styles.endBtn, { backgroundColor: `${theme.A}20`, borderColor: theme.A }]}>
          <Text style={[styles.endBtnText, { color: theme.A }]}>End Trip</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Map */}
      <View style={styles.mapWrap}>
        <MockMapView route={selectedRoute} />
        <Animated.View style={[styles.gpsPin, { left: `${20 + mockProgress * 60}%`, top: '45%', transform: [{ scale: pulseAnim }] }]}>
          <LinearGradient colors={theme.gA} style={styles.gpsPinInner}>
            <Text style={{ fontSize: 14 }}>📍</Text>
          </LinearGradient>
        </Animated.View>
      </View>

      {/* Bottom panel */}
      <View style={[styles.bottomPanel, { backgroundColor: theme.panel, borderTopColor: theme.border2 }]}>
        {/* Progress bar */}
        <View style={styles.progWrap}>
          <View style={[styles.progTrack, { backgroundColor: theme.bg2 }]}>
            <Animated.View style={[styles.progFill, { width: progressBarWidth, backgroundColor: tripDone ? theme.B : theme.A }]} />
          </View>
          <View style={styles.progLabels}>
            <Text style={[styles.progLabel, { color: theme.txt2 }]}>{searchFrom}</Text>
            <Text style={[styles.progPct, { color: theme.txt }]}>{Math.round(mockProgress * 100)}%</Text>
            <Text style={[styles.progLabel, { color: theme.txt2 }]}>{searchTo}</Text>
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <TripStat icon="📍" label="Covered"    val={`${kmCovered} km`}       color={theme.B} theme={theme} />
          <TripStat icon="🏁" label="Remaining"  val={`${kmRemaining} km`}     color={theme.C} theme={theme} />
          <TripStat icon="🚗" label="Mock Speed" val={`${mockSpeed} km/h`}     color={theme.D} theme={theme} />
          <TripStat icon="⏱️" label="ETA"        val={selectedRoute.dur || '—'} color={theme.E} theme={theme} />
        </View>

        {/* Live event feed */}
        <View style={styles.eventFeed}>
          {liveEvents.slice(0, 3).map((evt, i) => (
            <View
              key={evt.id}
              style={[
                styles.eventRow,
                {
                  backgroundColor: evt.type === 'warn'  ? `${theme.C}18`
                                 : evt.type === 'done'  ? `${theme.B}18`
                                 : evt.type === 'fuel'  ? `${theme.C}22`
                                 : `${theme.E}12`,
                  opacity: 1 - i * 0.25,
                },
              ]}
            >
              <Text style={[
                styles.eventText,
                { color: evt.type === 'warn' ? theme.C
                       : evt.type === 'done' ? theme.B
                       : evt.type === 'fuel' ? theme.C
                       : theme.txt2 },
              ]}>
                {evt.msg}
              </Text>
            </View>
          ))}
        </View>

        {/* End trip button */}
        <TouchableOpacity onPress={handleEndTrip} style={styles.bigEndBtn}>
          <LinearGradient colors={theme.gA} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bigEndBtnInner}>
            <Text style={styles.bigEndBtnText}>
              {tripDone ? '🎉 Arrived! View Summary' : '🏁 End Trip Early'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const TripStat = ({ icon, label, val, color, theme }) => (
  <View style={styles.tripStat}>
    <Text style={{ fontSize: 16 }}>{icon}</Text>
    <Text style={[styles.statVal, { color }]}>{val}</Text>
    <Text style={[styles.statLabel, { color: theme.txt3 }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  topGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 100, zIndex: 5 },
  hud: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 54, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  hudLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  liveDot: { width: 10, height: 10, borderRadius: 5 },
  hudStatus: { fontSize: 15, fontWeight: '700' },
  endBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  endBtnText: { fontSize: 13, fontWeight: '700' },
  mapWrap: { flex: 1, marginTop: 90 },
  gpsPin: { position: 'absolute', zIndex: 20, alignItems: 'center', justifyContent: 'center' },
  gpsPinInner: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', shadowColor: '#FF5F6D', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.6, shadowRadius: 10, elevation: 10 },
  bottomPanel: { borderTopWidth: 1, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: 28 },
  progWrap: { marginBottom: 14 },
  progTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 6 },
  progFill: { height: '100%', borderRadius: 4 },
  progLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progLabel: { fontSize: 11 },
  progPct: { fontSize: 13, fontWeight: '700' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  tripStat: { alignItems: 'center', gap: 3 },
  statVal: { fontSize: 13, fontWeight: '800' },
  statLabel: { fontSize: 10 },
  eventFeed: { gap: 6, marginBottom: 12 },
  eventRow: { borderRadius: 8, padding: 8 },
  eventText: { fontSize: 12, lineHeight: 18 },
  bigEndBtn: { borderRadius: 16, overflow: 'hidden' },
  bigEndBtnInner: { paddingVertical: 14, alignItems: 'center' },
  bigEndBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
