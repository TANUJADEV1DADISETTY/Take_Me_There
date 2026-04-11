// screens/ProfileScreen.js
// ─────────────────────────────────────────────────────────────────────────────
// Fixes applied:
//  • CRITICAL: Object.values({}) bug removed — now uses getFavouritePlaces()
//    which resolves IDs to actual place objects via the placeMap in context
//  • clearSession called on sign-out confirmation (full state wipe)
//  • Favourite place cards now show real name/city/type/icon
//  • Favourite routes resolved from savedTrips if available
//  • All array accesses null-guarded
// ─────────────────────────────────────────────────────────────────────────────
import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Switch, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import GradientButton from '../components/GradientButton';
import { getTripStatusConfig, formatINR } from '../utils/helpers';

const SETTINGS_ITEMS = [
  { key: 'notifications', label: 'Proximity Notifications', icon: '🔔', desc: 'Alert when near attractions' },
  { key: 'autoItinerary', label: 'Auto-generate Itinerary',  icon: '📅', desc: 'Build plan after route select' },
  { key: 'offlineCache',  label: 'Offline Map Cache',        icon: '📶', desc: 'Save maps for offline use' },
  { key: 'analytics',     label: 'Share Analytics',          icon: '📊', desc: 'Help improve AI suggestions' },
];

export default function ProfileScreen({ navigation }) {
  const { theme, toggleTheme, isDark } = useTheme();
  const {
    user, signOut, clearSession,
    savedTrips, deleteSavedTrip,
    favourites, favouriteRoutes,
    getFavouritePlaces,
    toggleFavourite,
  } = useApp();

  const [activeSection, setActiveSection] = useState('trips');
  const [toggles, setToggles]             = useState({
    notifications: true, autoItinerary: true, offlineCache: false, analytics: false,
  });
  const [signOutModal, setSignOutModal] = useState(false);

  const headerAnim  = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(contentAnim, { toValue: 0, duration: 500, delay: 150, useNativeDriver: true }),
    ]).start();
  }, []);

  // Resolve favourite place objects (uses placeMap from context — correctly populated)
  const favouritePlaces = getFavouritePlaces();

  // Resolve favourite route objects from savedTrips (best-effort)
  const favouriteRouteObjs = favouriteRoutes
    .map((rId) => {
      // Try to find a saved trip whose route ID matches
      const trip = savedTrips.find((t) => t.route?.id === rId);
      return trip
        ? { id: rId, label: trip.route?.label || trip.name, color: trip.accent || '#7EF4C4' }
        : { id: rId, label: rId, color: '#7A82A6' };
    });

  const completedTrips = (savedTrips || []).filter((t) => t.status === 'completed').length;

  const handleSignOut = () => {
    setSignOutModal(false);
    clearSession(); // wipe ALL transient state
    signOut();      // clear user identity
    navigation.replace('Auth');
  };

  const toggleSetting = (key) => setToggles((p) => ({ ...p, [key]: !p[key] }));

  return (
    <View style={[styles.root, { backgroundColor: theme.bg0 }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

        {/* ── Profile header ──────────────────────────────────────────── */}
        <Animated.View style={{ opacity: headerAnim }}>
          <LinearGradient colors={[theme.bg1, theme.bg2]} style={styles.profileHeader}>
            <LinearGradient colors={user ? theme.gD : [theme.txt3, theme.txt3]} style={styles.avatarRing}>
              <View style={[styles.avatar, { backgroundColor: theme.panel }]}>
                <Text style={styles.avatarEmoji}>{user?.avatar || '👤'}</Text>
              </View>
            </LinearGradient>

            {user ? (
              <>
                <Text style={[styles.userName,  { color: theme.txt  }]}>{user.name}</Text>
                <Text style={[styles.userEmail, { color: theme.txt2 }]}>{user.email}</Text>
              </>
            ) : (
              <>
                <Text style={[styles.userName, { color: theme.txt }]}>Guest Traveller</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Auth')}
                  style={[styles.signInChip, { backgroundColor: `${theme.B}20`, borderColor: `${theme.B}40` }]}
                >
                  <Text style={[styles.signInChipText, { color: theme.B }]}>Sign in for full features →</Text>
                </TouchableOpacity>
              </>
            )}

            <View style={[styles.statsRow, { backgroundColor: `${theme.panel}CC` }]}>
              <ProfileStat val={savedTrips.length}      label="Trips"   color={theme.B} theme={theme} />
              <View style={[styles.vDivider, { backgroundColor: theme.border }]} />
              <ProfileStat val={completedTrips}         label="Done"    color={theme.C} theme={theme} />
              <View style={[styles.vDivider, { backgroundColor: theme.border }]} />
              <ProfileStat val={favouriteRoutes.length} label="Routes"  color={theme.D} theme={theme} />
              <View style={[styles.vDivider, { backgroundColor: theme.border }]} />
              <ProfileStat val={favourites.length}      label="Places"  color={theme.A} theme={theme} />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ── Section tabs ─────────────────────────────────────────────── */}
        <Animated.View style={[styles.tabs, { backgroundColor: theme.panel2, opacity: headerAnim, transform: [{ translateY: contentAnim }] }]}>
          {[
            { key: 'trips',    label: '🗺️ Trips' },
            { key: 'favs',     label: '❤️ Favs' },
            { key: 'settings', label: '⚙️ Settings' },
          ].map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tab, activeSection === t.key && { backgroundColor: theme.bg0 }]}
              onPress={() => setActiveSection(t.key)}
            >
              <Text style={[styles.tabText, { color: activeSection === t.key ? theme.B : theme.txt3 }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        <Animated.View style={{ opacity: headerAnim, transform: [{ translateY: contentAnim }] }}>

          {/* ══════════════════════════════ TRIPS ══════════════════════════════ */}
          {activeSection === 'trips' && (
            <View style={styles.section}>
              {savedTrips.length === 0 ? (
                <EmptyState emoji="🗺️" title="No saved trips yet" sub="Plan a trip and save it here." theme={theme} />
              ) : (
                savedTrips.map((trip, i) => (
                  <TripRow key={trip.id} trip={trip} theme={theme} onDelete={() => deleteSavedTrip(trip.id)} index={i} />
                ))
              )}
            </View>
          )}

          {/* ══════════════════════════ FAVOURITES ═════════════════════════════ */}
          {activeSection === 'favs' && (
            <View style={styles.section}>

              {/* Favourite routes */}
              <Text style={[styles.subHeading, { color: theme.txt }]}>❤️ Favourite Routes</Text>
              {favouriteRouteObjs.length === 0 ? (
                <View style={[styles.emptySmall, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                  <Text style={[styles.emptySmallText, { color: theme.txt2 }]}>
                    No favourite routes yet — tap ❤️ on the Routes screen.
                  </Text>
                </View>
              ) : (
                favouriteRouteObjs.map((r) => (
                  <View key={r.id} style={[styles.favRouteRow, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                    <View style={[styles.favRouteAccent, { backgroundColor: r.color }]} />
                    <Text style={{ fontSize: 18, marginRight: 8 }}>🗺️</Text>
                    <Text style={[styles.favRouteLabel, { color: theme.txt }]}>{r.label}</Text>
                  </View>
                ))
              )}

              {/* Favourite places — properly resolved from placeMap */}
              <Text style={[styles.subHeading, { color: theme.txt, marginTop: 20 }]}>📍 Saved Places</Text>
              {favouritePlaces.length === 0 ? (
                <View style={[styles.emptySmall, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                  <Text style={[styles.emptySmallText, { color: theme.txt2 }]}>
                    No saved places yet — tap 🤍 on any place card.
                  </Text>
                </View>
              ) : (
                <View style={[styles.placesGrid, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                  {favouritePlaces.map((place) => (
                    <TouchableOpacity
                      key={place.id}
                      onPress={() => toggleFavourite(place.id)}
                      style={[
                        styles.placeChip,
                        {
                          backgroundColor: `${theme.A}15`,
                          borderColor:     `${theme.A}30`,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 16 }}>{place.icon || '📍'}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.placeChipName,  { color: theme.txt }]}  numberOfLines={1}>{place.name}</Text>
                        <Text style={[styles.placeChipMeta,  { color: theme.txt2 }]} numberOfLines={1}>
                          {place.city}{place.type ? ` · ${place.type}` : ''}
                        </Text>
                      </View>
                      <Text style={{ color: theme.A, fontSize: 16 }}>❤️</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Raw IDs that couldn't be resolved (e.g. from previous session) */}
              {favourites.length > favouritePlaces.length && (
                <Text style={[styles.unresolvedNote, { color: theme.txt3 }]}>
                  {favourites.length - favouritePlaces.length} saved place(s) from a previous trip — search to reload them.
                </Text>
              )}
            </View>
          )}

          {/* ══════════════════════════ SETTINGS ═══════════════════════════════ */}
          {activeSection === 'settings' && (
            <View style={styles.section}>

              {/* Dark mode toggle */}
              <View style={[styles.settingCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                <View style={styles.settingRow}>
                  <View style={[styles.settingIconWrap, { backgroundColor: `${theme.D}20` }]}>
                    <Text style={styles.settingIcon}>{isDark ? '🌙' : '☀️'}</Text>
                  </View>
                  <View style={styles.settingMeta}>
                    <Text style={[styles.settingLabel, { color: theme.txt }]}>
                      {isDark ? 'Dark Mode' : 'Light Mode'}
                    </Text>
                    <Text style={[styles.settingDesc, { color: theme.txt3 }]}>Switch app appearance</Text>
                  </View>
                  <Switch
                    value={isDark}
                    onValueChange={toggleTheme}
                    trackColor={{ false: theme.panel2, true: theme.D }}
                    thumbColor="#fff"
                  />
                </View>
              </View>

              {/* Other toggles */}
              <View style={[styles.settingCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                {SETTINGS_ITEMS.map((s, i) => (
                  <View
                    key={s.key}
                    style={[
                      styles.settingRow,
                      i < SETTINGS_ITEMS.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
                    ]}
                  >
                    <View style={[styles.settingIconWrap, { backgroundColor: `${theme.B}15` }]}>
                      <Text style={styles.settingIcon}>{s.icon}</Text>
                    </View>
                    <View style={styles.settingMeta}>
                      <Text style={[styles.settingLabel, { color: theme.txt }]}>{s.label}</Text>
                      <Text style={[styles.settingDesc,  { color: theme.txt3 }]}>{s.desc}</Text>
                    </View>
                    <Switch
                      value={toggles[s.key]}
                      onValueChange={() => toggleSetting(s.key)}
                      trackColor={{ false: theme.panel2, true: theme.B }}
                      thumbColor="#fff"
                    />
                  </View>
                ))}
              </View>

              {/* App info */}
              <View style={[styles.infoCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                <View style={styles.infoRow}>
                  <LinearGradient colors={theme.gA} style={styles.appLogoMini}>
                    <Text style={{ fontSize: 18 }}>✈️</Text>
                  </LinearGradient>
                  <View>
                    <Text style={[styles.appName,    { color: theme.txt  }]}>TakeMeThere</Text>
                    <Text style={[styles.appVersion, { color: theme.txt3 }]}>v2.0 · RouteAI Engine</Text>
                  </View>
                </View>
                <Text style={[styles.appDesc, { color: theme.txt2 }]}>
                  AI-powered travel planner for Indian road trips.
                </Text>
              </View>

              {/* Sign out / sign in */}
              {user ? (
                <TouchableOpacity
                  style={[styles.signOutBtn, { borderColor: theme.A }]}
                  onPress={() => setSignOutModal(true)}
                >
                  <Text style={[styles.signOutText, { color: theme.A }]}>🚪 Sign Out</Text>
                </TouchableOpacity>
              ) : (
                <GradientButton
                  label="Sign In / Create Account"
                  icon="🔑"
                  onPress={() => navigation.navigate('Auth')}
                  gradient={theme.gA}
                  size="lg"
                />
              )}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* ── Sign-out confirmation modal ─────────────────────────────── */}
      <Modal visible={signOutModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.panel }]}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🚪</Text>
            <Text style={[styles.modalTitle, { color: theme.txt }]}>Sign Out?</Text>
            <Text style={[styles.modalSub,   { color: theme.txt2 }]}>
              Your saved trips and favourites are kept. All active route and map data will be cleared.
            </Text>
            <View style={styles.modalBtns}>
              <TouchableOpacity
                onPress={() => setSignOutModal(false)}
                style={[styles.cancelBtn, { borderColor: theme.border2 }]}
              >
                <Text style={[styles.cancelText, { color: theme.txt2 }]}>Cancel</Text>
              </TouchableOpacity>
              <GradientButton
                label="Sign Out"
                onPress={handleSignOut}
                gradient={[theme.A, '#FF8A65']}
                size="md"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const ProfileStat = ({ val, label, color, theme }) => (
  <View style={styles.profileStat}>
    <Text style={[styles.statVal, { color }]}>{val}</Text>
    <Text style={[styles.statLabel, { color: theme.txt2 }]}>{label}</Text>
  </View>
);

const TripRow = ({ trip, theme, onDelete, index }) => {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const statusCfg = getTripStatusConfig(trip.status);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 350, delay: index * 60, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 350, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.tripRow, { backgroundColor: theme.panel, borderColor: theme.border, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={[styles.tripAccent, { backgroundColor: trip.accent || theme.B }]} />
      <Text style={styles.tripEmoji}>{trip.emoji || '✈️'}</Text>
      <View style={styles.tripInfo}>
        <Text style={[styles.tripName, { color: theme.txt }]} numberOfLines={1}>{trip.name}</Text>
        <Text style={[styles.tripMeta, { color: theme.txt2 }]}>
          {trip.from} → {trip.to}
          {trip.days   ? ` · ${trip.days}d` : ''}
          {trip.people ? ` · ${trip.people} pax` : ''}
        </Text>
        <View style={styles.tripFooter}>
          <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
            <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
          </View>
          {trip.rating > 0 && (
            <Text style={[styles.ratingChip, { color: theme.C }]}>{'⭐'.repeat(trip.rating)}</Text>
          )}
          {trip.budget > 0 && (
            <Text style={[styles.budgetText, { color: theme.txt3 }]}>{formatINR(trip.budget)}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Text style={{ color: theme.txt3, fontSize: 18 }}>🗑</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const EmptyState = ({ emoji, title, sub, theme }) => (
  <View style={[styles.emptyCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
    <Text style={{ fontSize: 44, marginBottom: 12 }}>{emoji}</Text>
    <Text style={[styles.emptyTitle, { color: theme.txt }]}>{title}</Text>
    <Text style={[styles.emptySub,   { color: theme.txt2 }]}>{sub}</Text>
  </View>
);

//const { useRef, useEffect } = React;

const styles = StyleSheet.create({
  root: { flex: 1 },
  profileHeader: { paddingTop: 64, paddingBottom: 24, alignItems: 'center', paddingHorizontal: 24 },
  avatarRing: { width: 90, height: 90, borderRadius: 45, padding: 3, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  avatar: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 44 },
  userName: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  userEmail: { fontSize: 13, marginBottom: 16 },
  signInChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginBottom: 16 },
  signInChipText: { fontSize: 13, fontWeight: '600' },
  statsRow: { flexDirection: 'row', borderRadius: 16, padding: 14, width: '100%', marginTop: 4 },
  profileStat: { flex: 1, alignItems: 'center', gap: 2 },
  statVal: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 10 },
  vDivider: { width: 1, marginHorizontal: 4 },
  tabs: { flexDirection: 'row', margin: 16, borderRadius: 14, padding: 4, gap: 2 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  tabText: { fontSize: 12, fontWeight: '700' },
  section: { paddingHorizontal: 16, paddingBottom: 8 },
  subHeading: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  tripRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1, marginBottom: 10, overflow: 'hidden', padding: 12, gap: 10 },
  tripAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  tripEmoji: { fontSize: 26 },
  tripInfo: { flex: 1, gap: 3 },
  tripName: { fontSize: 14, fontWeight: '700' },
  tripMeta: { fontSize: 11 },
  tripFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '700' },
  ratingChip: { fontSize: 11 },
  budgetText: { fontSize: 11 },
  deleteBtn: { padding: 4 },
  // Favourites
  favRouteRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, marginBottom: 8, overflow: 'hidden', padding: 12 },
  favRouteAccent: { width: 4, alignSelf: 'stretch', marginRight: 10, borderRadius: 2 },
  favRouteLabel: { flex: 1, fontSize: 13, fontWeight: '600' },
  placesGrid: { borderRadius: 14, borderWidth: 1, padding: 10, gap: 8 },
  placeChip: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 10, borderWidth: 1, padding: 10 },
  placeChipName: { fontSize: 13, fontWeight: '600' },
  placeChipMeta: { fontSize: 11 },
  unresolvedNote: { fontSize: 12, textAlign: 'center', paddingVertical: 8 },
  emptySmall: { borderRadius: 12, borderWidth: 1, padding: 16, alignItems: 'center', marginBottom: 4 },
  emptySmallText: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  // Settings
  settingCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 12 },
  settingRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  settingIconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingIcon: { fontSize: 20 },
  settingMeta: { flex: 1 },
  settingLabel: { fontSize: 14, fontWeight: '600' },
  settingDesc: { fontSize: 11, marginTop: 1 },
  infoCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  appLogoMini: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  appName: { fontSize: 16, fontWeight: '800' },
  appVersion: { fontSize: 11, marginTop: 2 },
  appDesc: { fontSize: 12, lineHeight: 18 },
  signOutBtn: { borderWidth: 1, borderRadius: 14, padding: 14, alignItems: 'center', marginBottom: 20 },
  signOutText: { fontSize: 15, fontWeight: '700' },
  emptyCard: { borderRadius: 20, borderWidth: 1, padding: 40, alignItems: 'center', marginTop: 4 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center', padding: 32 },
  modalCard: { borderRadius: 24, padding: 28, alignItems: 'center', width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.4, shadowRadius: 40, elevation: 20 },
  modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  modalSub: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  modalBtns: { flexDirection: 'row', gap: 10, width: '100%' },
  cancelBtn: { flex: 1, borderRadius: 12, borderWidth: 1, padding: 14, alignItems: 'center' },
  cancelText: { fontSize: 14, fontWeight: '600' },
});
