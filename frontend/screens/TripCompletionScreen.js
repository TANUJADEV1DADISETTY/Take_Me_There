// screens/TripCompletionScreen.js
// ─────────────────────────────────────────────────────────────────────────────
// Fixes applied:
//  • Full null guard on completedTrip — if null, redirects to MainTabs cleanly
//  • clearSession called on "Back to Home" so stale map/route is fully wiped
//  • route?.km added to StatItem (was missing)
//  • saveCompletedTrip uses updater form (no stale closure)
// ─────────────────────────────────────────────────────────────────────────────
import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  ScrollView, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import GradientButton from '../components/GradientButton';
import { formatINR } from '../utils/helpers';

export default function TripCompletionScreen({ navigation }) {
  const { theme } = useTheme();
  const {
    completedTrip,
    saveCompletedTrip,
    discardCompletedTrip,
    toggleFavouriteRoute,
    isFavouriteRoute,
    clearSession,
  } = useApp();

  const [rating,    setRating]    = useState(0);
  const [hovered,   setHovered]   = useState(0);
  const [saved,     setSaved]     = useState(false);
  const [addedFav,  setAddedFav]  = useState(false);
  const [showModal, setShowModal] = useState(false);

  const confettiAnim = useRef(new Animated.Value(0)).current;
  const cardAnim     = useRef(new Animated.Value(50)).current;
  const fadeAnim     = useRef(new Animated.Value(0)).current;
  const starAnims    = useRef([0,1,2,3,4].map(() => new Animated.Value(1))).current;

  // Guard: if no completedTrip (e.g. navigated here directly), go home
  useEffect(() => {
    if (!completedTrip) {
      console.warn('[TripCompletionScreen] No completedTrip — redirecting');
      navigation.replace('MainTabs');
      return;
    }
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(cardAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
      Animated.timing(confettiAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
    ]).start();
  }, []);

  const animateStar = (idx) => {
    Animated.sequence([
      Animated.spring(starAnims[idx], { toValue: 1.5, useNativeDriver: true, tension: 200 }),
      Animated.spring(starAnims[idx], { toValue: 1,   useNativeDriver: true, tension: 200 }),
    ]).start();
  };

  const handleRate = (star) => {
    setRating(star);
    for (let i = 0; i < star; i++) setTimeout(() => animateStar(i), i * 80);
  };

  const handleSave = () => {
    saveCompletedTrip(rating);
    setSaved(true);
    setShowModal(true);
  };

  const handleAddFav = () => {
    const routeId = completedTrip?.route?.id;
    if (routeId) {
      toggleFavouriteRoute(routeId);
      setAddedFav(true);
    }
  };

  const handleDone = () => {
    discardCompletedTrip(); // clears completedTrip from context
    clearSession();          // wipes routes/map/budget so no stale data after returning home
    navigation.replace('MainTabs');
  };

  // If completedTrip disappeared mid-render (race condition), render nothing
  if (!completedTrip) return null;

  const route   = completedTrip.route || {};
  const isFav   = isFavouriteRoute(route.id);
  const showFav = isFav || addedFav;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg0 }]}>
      {/* Confetti dots */}
      <Animated.View style={[styles.confettiWrap, { opacity: confettiAnim }]}>
        {[...Array(14)].map((_, i) => (
          <View
            key={i}
            style={[
              styles.confettiDot,
              {
                left: `${(i * 7) % 100}%`,
                top:  `${(i * 13) % 60}%`,
                backgroundColor: [theme.A, theme.B, theme.C, theme.D, theme.E][i % 5],
                width: 8 + (i % 4) * 3, height: 8 + (i % 4) * 3,
                borderRadius: i % 2 === 0 ? 4 : 2,
                opacity: 0.6,
              },
            ]}
          />
        ))}
      </Animated.View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Trophy */}
        <Animated.View style={[styles.trophyWrap, { opacity: fadeAnim }]}>
          <LinearGradient colors={theme.gB} style={styles.trophyCircle}>
            <Text style={styles.trophyEmoji}>🏆</Text>
          </LinearGradient>
          <Text style={[styles.congrats, { color: theme.txt }]}>Trip Completed!</Text>
          <Text style={[styles.congratsSub, { color: theme.txt2 }]}>
            {completedTrip.from || '?'} → {completedTrip.to || '?'}
          </Text>
        </Animated.View>

        {/* Stats card */}
        <Animated.View style={[styles.statsCard, { backgroundColor: theme.panel, borderColor: theme.border2 }, { transform: [{ translateY: cardAnim }], opacity: fadeAnim }]}>
          <Text style={[styles.cardTitle, { color: theme.txt }]}>Trip Summary</Text>
          <View style={styles.statsGrid}>
            <StatItem icon="📍" label="Route"      val={route.label  || '—'}                          color={route.routeColor || theme.B} theme={theme} />
            <StatItem icon="🛣️" label="Distance"  val={route.km     ? `${route.km} km` : '—'}        color={theme.C} theme={theme} />
            <StatItem icon="⏱️" label="Duration"  val={route.dur    || '—'}                          color={theme.D} theme={theme} />
            <StatItem icon="💰" label="Est. Budget" val={formatINR(completedTrip.budget || 0)}        color={theme.E} theme={theme} />
            <StatItem icon="👥" label="People"     val={completedTrip.people || 1}                    color={theme.A} theme={theme} />
            <StatItem icon="📅" label="Days"       val={completedTrip.days   || 1}                    color={theme.F || theme.D} theme={theme} />
          </View>
          {route.aiScore != null && (
            <LinearGradient
              colors={route.routeColor ? [route.routeColor, `${route.routeColor}99`] : theme.gB}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.scoreBadge}
            >
              <Text style={styles.scoreBadgeText}>✨ AI Score: {route.aiScore}/100 — {route.tag || ''}</Text>
            </LinearGradient>
          )}
        </Animated.View>

        {/* Rating card */}
        <Animated.View style={[styles.ratingCard, { backgroundColor: theme.panel, borderColor: theme.border2 }, { transform: [{ translateY: cardAnim }], opacity: fadeAnim }]}>
          <Text style={[styles.ratingTitle, { color: theme.txt }]}>How was your trip? ⭐</Text>
          <Text style={[styles.ratingSub, { color: theme.txt2 }]}>Your rating improves AI recommendations</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => handleRate(star)}
                onPressIn={() => setHovered(star)}
                onPressOut={() => setHovered(0)}
                activeOpacity={0.8}
              >
                <Animated.Text
                  style={[
                    styles.star,
                    { transform: [{ scale: starAnims[star - 1] }], opacity: star <= (hovered || rating) ? 1 : 0.3 },
                  ]}
                >
                  ⭐
                </Animated.Text>
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={[styles.ratingLabel, { color: theme.B }]}>
              {['', 'Poor 😕', 'Fair 😐', 'Good 🙂', 'Great 😄', 'Excellent! 🤩'][rating]}
            </Text>
          )}
        </Animated.View>

        {/* Actions */}
        <Animated.View style={[styles.actionsWrap, { opacity: fadeAnim }]}>
          {!saved ? (
            <GradientButton label="💾 Save This Trip" onPress={handleSave} gradient={theme.gB} size="lg" />
          ) : (
            <View style={[styles.savedBadge, { backgroundColor: `${theme.B}20`, borderColor: `${theme.B}40` }]}>
              <Text style={[styles.savedText, { color: theme.B }]}>✅ Trip saved to your profile!</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={handleAddFav}
            disabled={showFav}
            style={[
              styles.favBtn,
              { borderColor: showFav ? theme.A : theme.border2, backgroundColor: showFav ? `${theme.A}18` : 'transparent' },
            ]}
          >
            <Text style={[styles.favBtnText, { color: showFav ? theme.A : theme.txt2 }]}>
              {showFav ? '❤️ Added to Favourites' : '🤍 Add Route to Favourites'}
            </Text>
          </TouchableOpacity>

          <GradientButton label="Back to Home" icon="🏠" onPress={handleDone} gradient={theme.gA} size="lg" />
        </Animated.View>
      </ScrollView>

      {/* Confirmation modal */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.panel }]}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>🎉</Text>
            <Text style={[styles.modalTitle, { color: theme.txt }]}>Trip Saved!</Text>
            <Text style={[styles.modalSub, { color: theme.txt2 }]}>
              View it anytime in your Profile screen.
            </Text>
            <GradientButton label="Great!" onPress={() => setShowModal(false)} gradient={theme.gB} size="md" style={{ marginTop: 16 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const StatItem = ({ icon, label, val, color, theme }) => (
  <View style={styles.statItem}>
    <Text style={{ fontSize: 20 }}>{icon}</Text>
    <Text style={[styles.statVal, { color }]}>{val}</Text>
    <Text style={[styles.statLabel, { color: theme.txt3 }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  confettiWrap: { position: 'absolute', top: 0, left: 0, right: 0, height: 300, overflow: 'hidden' },
  confettiDot: { position: 'absolute' },
  scroll: { padding: 24, paddingTop: 64, paddingBottom: 48 },
  trophyWrap: { alignItems: 'center', marginBottom: 28 },
  trophyCircle: { width: 110, height: 110, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#7EF4C4', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.5, shadowRadius: 28, elevation: 16 },
  trophyEmoji: { fontSize: 56 },
  congrats: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5, marginBottom: 6 },
  congratsSub: { fontSize: 15 },
  statsCard: { borderRadius: 20, borderWidth: 1, padding: 20, marginBottom: 14 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 14 },
  statItem: { alignItems: 'center', gap: 3, minWidth: '28%' },
  statVal: { fontSize: 14, fontWeight: '800' },
  statLabel: { fontSize: 10 },
  scoreBadge: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center' },
  scoreBadgeText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  ratingCard: { borderRadius: 20, borderWidth: 1, padding: 20, marginBottom: 14, alignItems: 'center' },
  ratingTitle: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  ratingSub: { fontSize: 12, marginBottom: 16, textAlign: 'center' },
  starsRow: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  star: { fontSize: 36 },
  ratingLabel: { fontSize: 15, fontWeight: '700' },
  actionsWrap: { gap: 12 },
  savedBadge: { borderRadius: 14, borderWidth: 1, padding: 14, alignItems: 'center' },
  savedText: { fontSize: 15, fontWeight: '700' },
  favBtn: { borderRadius: 14, borderWidth: 1, padding: 14, alignItems: 'center' },
  favBtnText: { fontSize: 14, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: 32 },
  modalCard: { borderRadius: 24, padding: 32, alignItems: 'center', width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: 24 }, shadowOpacity: 0.4, shadowRadius: 40, elevation: 24 },
  modalTitle: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  modalSub: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
});
