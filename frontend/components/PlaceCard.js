// components/PlaceCard.js
// ─────────────────────────────────────────────────────────────────────────────
// Fixes applied:
//  • Added 'fuel' type with correct accent colour and fuel-specific fields
//  • Null-safe on all optional fields (price, entry, timing, about)
//  • isFavourite uses the context helper instead of direct array include
//  • compact variant also handles fuel type
// ─────────────────────────────────────────────────────────────────────────────
import React, { useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';

const PlaceCard = ({ place, type = 'restaurant', onNotify, compact = false }) => {
  const { theme }                   = useTheme();
  const { isFavourite, toggleFavourite } = useApp();

  if (!place) return null; // null guard

  const fav = isFavourite(place.id);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true }).start();

  // Accent colour per type
  const accentColor =
    type === 'restaurant' ? theme.A :
    type === 'attraction' ? theme.B :
    type === 'hotel'      ? theme.D :
    type === 'fuel'       ? theme.C : // amber for fuel
    theme.E;

  // ── Compact variant (horizontal scroll cards) ──────────────────────────────
  if (compact) {
    return (
      <View style={[styles.compactCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
        <Text style={styles.compactIcon}>{place.icon || '📍'}</Text>
        <View style={styles.compactInfo}>
          <Text style={[styles.compactName, { color: theme.txt }]} numberOfLines={1}>{place.name}</Text>
          <Text style={[styles.compactMeta, { color: theme.txt2 }]}>
            {place.city} · {place.rating ? `${place.rating}⭐` : ''}
          </Text>
        </View>
        {/* Show relevant quick info per type */}
        {type === 'fuel' && place.petrol != null
          ? <Text style={[styles.compactPrice, { color: theme.C }]}>₹{place.petrol}</Text>
          : place.price
          ? <Text style={[styles.compactPrice, { color: theme.C }]}>{place.price}</Text>
          : place.entry
          ? <Text style={[styles.compactPrice, { color: theme.B }]}>{place.entry}</Text>
          : null}
      </View>
    );
  }

  // ── Full card ──────────────────────────────────────────────────────────────
  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
        style={[styles.card, { backgroundColor: theme.panel, borderColor: theme.border }]}
      >
        {/* Top row */}
        <View style={styles.topRow}>
          <View style={[styles.iconWrap, { backgroundColor: `${accentColor}15` }]}>
            <Text style={styles.placeIcon}>{place.icon || '📍'}</Text>
          </View>
          <View style={styles.mainInfo}>
            <Text style={[styles.name, { color: theme.txt }]} numberOfLines={1}>{place.name}</Text>
            <Text style={[styles.city, { color: theme.txt2 }]}>
              {place.city}{place.dist != null ? ` · ${place.dist} km from route` : ''}
            </Text>
          </View>
          {/* Favourite button — not shown for fuel stations */}
          {type !== 'fuel' && (
            <TouchableOpacity onPress={() => toggleFavourite(place.id)} style={styles.favBtn}>
              <Text style={{ fontSize: 18 }}>{fav ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Meta chips */}
        <View style={styles.chipRow}>
          {place.rating != null && <Chip label={`⭐ ${place.rating}`} color={theme.C} />}
          {place.type   && <Chip label={place.type}  color={theme.txt3} />}

          {/* Open/closed status */}
          {place.open != null && (
            <Chip
              label={place.open ? '● Open' : '● Closed'}
              color={place.open ? theme.B : theme.A}
            />
          )}

          {/* Type-specific chips */}
          {type === 'fuel' ? (
            <>
              {place.brand   && <Chip label={place.brand}           color={accentColor} />}
              {place.petrol  != null && <Chip label={`⛽ ₹${place.petrol}/L`}  color={theme.C} />}
              {place.diesel  != null && <Chip label={`🛢 ₹${place.diesel}/L`}  color={theme.txt2} />}
              {(place.amenities || []).map((a) => (
                <Chip key={a} label={a} color={theme.txt3} />
              ))}
            </>
          ) : (
            <>
              {place.price   && <Chip label={place.price}   color={theme.txt2} />}
              {place.entry   && <Chip label={place.entry}   color={theme.B}    />}
              {place.timing  && <Chip label={place.timing}  color={theme.txt3} />}
            </>
          )}
        </View>

        {/* About text */}
        {place.about && (
          <Text style={[styles.about, { color: theme.txt2 }]}>{place.about}</Text>
        )}

        {/* Notify button */}
        {onNotify && (
          <TouchableOpacity
            onPress={() => onNotify(place)}
            style={[styles.notifyBtn, { borderColor: accentColor }]}
          >
            <Text style={[styles.notifyText, { color: accentColor }]}>🔔 Notify When Near</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Reusable chip ─────────────────────────────────────────────────────────────
const Chip = ({ label, color }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.chip, { backgroundColor: `${color}14` }]}>
      <Text style={[styles.chipText, { color }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  topRow:   { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  placeIcon: { fontSize: 22 },
  mainInfo: { flex: 1 },
  name:     { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  city:     { fontSize: 12 },
  favBtn:   { padding: 4 },
  chipRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chip:     { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  chipText: { fontSize: 11, fontWeight: '600' },
  about:    { fontSize: 12, lineHeight: 18, marginBottom: 10 },
  notifyBtn:  { paddingVertical: 8, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  notifyText: { fontSize: 13, fontWeight: '600' },
  // compact
  compactCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 10, marginRight: 10, borderWidth: 1, minWidth: 200, gap: 8 },
  compactIcon: { fontSize: 20 },
  compactInfo: { flex: 1 },
  compactName:  { fontSize: 13, fontWeight: '600', marginBottom: 1 },
  compactMeta:  { fontSize: 11 },
  compactPrice: { fontSize: 12, fontWeight: '700' },
});

export default PlaceCard;
