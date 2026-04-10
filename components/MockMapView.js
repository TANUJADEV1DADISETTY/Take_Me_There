// components/MockMapView.js
// ─────────────────────────────────────────────────────────────────────────────
// Fixes applied:
//  • Fuel station pins rendered in amber colour ⛽
//  • Hotel pins rendered in purple colour 🏨
//  • All arrays null-guarded
//  • Pin positions distributed so fuel/hotel don't overlap restaurants
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');
const MAP_HEIGHT = 240;

const MockMapView = ({ route, compact = false }) => {
  const { theme }     = useTheme();
  const progressAnim  = useRef(new Animated.Value(0)).current;
  const pulseAnim     = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Reset & re-animate whenever route changes
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 1800,
      useNativeDriver: false,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,   duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [route?.id]);

  if (!route) {
    return (
      <View style={[styles.placeholder, { backgroundColor: theme.bg2, height: compact ? 140 : MAP_HEIGHT }]}>
        <Text style={{ fontSize: 32 }}>🗺️</Text>
        <Text style={[styles.placeholderText, { color: theme.txt2 }]}>Select a route to view map</Text>
      </View>
    );
  }

  const mapH        = compact ? 140 : MAP_HEIGHT;
  const stops       = route.stops       || [];
  const stopCount   = Math.max(stops.length, 1);
  const restaurants = (route.restaurants  || []).slice(0, 4);
  const attractions = (route.attractions  || []).slice(0, 4);
  const fuelStations = (route.fuelStations || []).slice(0, 3);
  const hotels      = (route.hotels       || []).slice(0, 2);

  // Distribute stops evenly along a gentle S-curve
  const stopPositions = stops.map((_, i) => ({
    x: stopCount === 1 ? 0.5 : i / (stopCount - 1),
    y: 0.3 + Math.sin((i / Math.max(stopCount - 1, 1)) * Math.PI) * 0.35,
  }));

  // Helper: pin at a fractional (x, y) within map bounds
  const pinStyle = (x, y, offsetX = -10, offsetY = -10) => ({
    position: 'absolute',
    left:     x * (width - 32) + 16 + offsetX,
    top:      y * mapH + offsetY,
  });

  return (
    <View style={[styles.mapContainer, { backgroundColor: theme.mapBg || '#060C18', height: mapH }]}>
      {/* Grid lines */}
      {[...Array(6)].map((_, i) => (
        <View key={`h${i}`} style={[styles.gridLine,  { top:  `${(i + 1) * 15}%`, backgroundColor: 'rgba(255,255,255,0.03)' }]} />
      ))}
      {[...Array(8)].map((_, i) => (
        <View key={`v${i}`} style={[styles.gridLineV, { left: `${(i + 1) * 12}%`, backgroundColor: 'rgba(255,255,255,0.03)' }]} />
      ))}

      {/* Route path segments */}
      {stopPositions.slice(0, -1).map((pos, i) => {
        const next  = stopPositions[i + 1];
        const x1    = pos.x  * (width - 32);
        const y1    = pos.y  * mapH;
        const x2    = next.x * (width - 32);
        const y2    = next.y * mapH;
        const len   = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
        return (
          <Animated.View
            key={`seg_${i}`}
            style={{
              position:    'absolute',
              left:        x1 + 16,
              top:         y1,
              width:       progressAnim.interpolate({ inputRange: [0, 1], outputRange: [0, len] }),
              height:      3,
              backgroundColor: route.routeColor || '#7EF4C4',
              opacity:     0.85,
              borderRadius: 2,
              transform:   [{ rotate: `${angle}deg` }, { translateY: -1.5 }],
              transformOrigin: 'left center',
            }}
          />
        );
      })}

      {/* Stop pins */}
      {stopPositions.map((pos, i) => (
        <Animated.View
          key={`stop_${i}`}
          style={[
            styles.stopPin,
            pinStyle(pos.x, pos.y, -14, -14),
            {
              opacity: progressAnim.interpolate({
                inputRange:  [i / stopCount, Math.min((i + 1) / stopCount, 1)],
                outputRange: [0, 1],
                extrapolate: 'clamp',
              }),
            },
          ]}
        >
          <View style={[
            styles.pinDot,
            { backgroundColor: i === 0 || i === stops.length - 1 ? route.routeColor || '#7EF4C4' : theme.panel2,
              borderColor: route.routeColor || '#7EF4C4' },
          ]}>
            <Text style={{ fontSize: 10 }}>
              {i === 0 ? '🚦' : i === stops.length - 1 ? '🏁' : '•'}
            </Text>
          </View>
          <View style={[styles.pinLabel, { backgroundColor: `${theme.panel}DD` }]}>
            <Text style={[styles.pinText, { color: theme.txt }]} numberOfLines={1}>{stops[i]}</Text>
          </View>
        </Animated.View>
      ))}

      {/* Restaurant pins — coral/red row at 65% height */}
      {restaurants.map((r, i) => (
        <View
          key={`r_${i}`}
          style={[
            styles.placePin,
            pinStyle(0.08 + i * 0.22, 0.65),
            { backgroundColor: `${theme.A}CC` },
          ]}
        >
          <Text style={{ fontSize: 10 }}>{r.icon || '🍛'}</Text>
        </View>
      ))}

      {/* Attraction pins — mint/green row at 25% height */}
      {attractions.map((a, i) => (
        <View
          key={`a_${i}`}
          style={[
            styles.placePin,
            pinStyle(0.12 + i * 0.22, 0.25),
            { backgroundColor: `${theme.B}CC` },
          ]}
        >
          <Text style={{ fontSize: 10 }}>{a.icon || '🏛️'}</Text>
        </View>
      ))}

      {/* Fuel station pins — amber row at 80% height */}
      {fuelStations.map((f, i) => (
        <View
          key={`f_${i}`}
          style={[
            styles.placePin,
            pinStyle(0.15 + i * 0.30, 0.80),
            { backgroundColor: `${theme.C}CC` },
          ]}
        >
          <Text style={{ fontSize: 10 }}>⛽</Text>
        </View>
      ))}

      {/* Hotel pins — purple row at 15% height */}
      {hotels.map((h, i) => (
        <View
          key={`h_${i}`}
          style={[
            styles.placePin,
            pinStyle(0.25 + i * 0.45, 0.12),
            { backgroundColor: `${theme.D}CC` },
          ]}
        >
          <Text style={{ fontSize: 10 }}>🏨</Text>
        </View>
      ))}

      {/* Route info overlay */}
      <View style={[styles.infoOverlay, { backgroundColor: `${theme.panel}EE` }]}>
        <Text style={[styles.infoText, { color: route.routeColor || theme.B }]}>
          ● {route.label}
        </Text>
        <Text style={[styles.infoMeta, { color: theme.txt2 }]}>
          {route.km} km · {route.dur}
        </Text>
      </View>

      {/* Legend */}
      {!compact && (
        <View style={[styles.legend, { backgroundColor: `${theme.panel}CC` }]}>
          <LegendItem color={theme.A} label="Food"   />
          <LegendItem color={theme.B} label="Sights" />
          <LegendItem color={theme.C} label="Fuel"   />
          <LegendItem color={theme.D} label="Hotels" />
        </View>
      )}
    </View>
  );
};

const LegendItem = ({ color, label }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={[styles.legendText, { color: theme.txt2 }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  mapContainer:   { width: '100%', position: 'relative', overflow: 'hidden', borderRadius: 16 },
  placeholder:    { width: '100%', borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 8 },
  placeholderText:{ fontSize: 14, fontWeight: '500' },
  gridLine:  { position: 'absolute', left: 0, right: 0, height: 1 },
  gridLineV: { position: 'absolute', top: 0, bottom: 0, width: 1 },
  stopPin:   { position: 'absolute', alignItems: 'center', zIndex: 10 },
  pinDot:    { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 4, elevation: 6 },
  pinLabel:  { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginTop: 2, maxWidth: 80 },
  pinText:   { fontSize: 9, fontWeight: '700', textAlign: 'center' },
  placePin:  { position: 'absolute', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', zIndex: 8 },
  infoOverlay: { position: 'absolute', top: 10, right: 10, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  infoText:  { fontSize: 11, fontWeight: '700' },
  infoMeta:  { fontSize: 10 },
  legend:    { position: 'absolute', bottom: 10, right: 10, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, gap: 4 },
  legendItem:{ flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText:{ fontSize: 10 },
});

export default MockMapView;
