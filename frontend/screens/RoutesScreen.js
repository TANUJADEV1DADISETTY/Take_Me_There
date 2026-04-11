// screens/RoutesScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import RouteCard from '../components/RouteCard';
import PlaceCard from '../components/PlaceCard';
import MockMapView from '../components/MockMapView';
import GradientButton from '../components/GradientButton';

const { width } = Dimensions.get('window');
const TABS = ['restaurants', 'attractions', 'hotels', 'fuel'];

export default function RoutesScreen({ navigation }) {
  const { theme } = useTheme();
  const {
    routes, selectedRoute, setSelectedRoute,
    searchFrom, searchTo, activeTab, setActiveTab,
    pushNotification, toggleFavouriteRoute, favouriteRoutes,
  } = useApp();

  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (routes.length > 0 && !selectedRoute) {
      setSelectedRoute(routes[0]);
    }
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [routes]);

  const handleSelectRoute = () => {
    if (!selectedRoute) return;
    navigation.navigate('MainTabs', { screen: 'Map' });
  };

  const handleNotify = (place) => {
    pushNotification({
      title: `🔔 Reminder set!`,
      message: `You'll be notified when near ${place.name} in ${place.city}`,
      icon: place.icon,
    });
  };

  const places = selectedRoute
    ? activeTab === 'restaurants'
      ? selectedRoute.restaurants  || []
      : activeTab === 'attractions'
      ? selectedRoute.attractions  || []
      : activeTab === 'fuel'
      ? selectedRoute.fuelStations || []
      : selectedRoute.hotels       || []
    : [];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg0 }]}>
      {/* Header */}
      <Animated.View style={[styles.header, { backgroundColor: theme.bg0, opacity: headerAnim }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: theme.txt2 }]}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: theme.txt }]}>Route Comparison</Text>
          <Text style={[styles.headerSub, { color: theme.txt2 }]}>{searchFrom} → {searchTo}</Text>
        </View>
        <View style={[styles.routeCountBadge, { backgroundColor: theme.panel2 }]}>
          <Text style={[styles.routeCount, { color: theme.B }]}>{routes.length}</Text>
          <Text style={[styles.routeCountLabel, { color: theme.txt3 }]}> routes</Text>
        </View>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Map preview */}
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <MockMapView route={selectedRoute} compact />
        </View>

        {/* Route cards */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.txt }]}>🤖 AI Scored Routes</Text>
          {routes.length === 0 ? (
            <Text style={{ color: theme.txt2, padding: 20, textAlign: 'center' }}>No routes found. Try different cities.</Text>
          ) : (
            routes.map((route, i) => (
              <RouteCard
                key={route.id}
                route={route}
                selected={selectedRoute?.id === route.id}
                onPress={() => setSelectedRoute(route)}
                index={i}
              />
            ))
          )}
        </View>

        {/* Selected route detail */}
        {selectedRoute && (
          <View style={styles.section}>
            {/* Weather strip */}
            {selectedRoute.weather?.length > 0 && (
              <View style={[styles.weatherCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.txt, marginBottom: 12 }]}>🌤️ Weather Along Route</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                  {selectedRoute.weather.map((w, i) => (
                    <View key={i} style={[styles.weatherChip, { backgroundColor: theme.panel2 }]}>
                      <Text style={styles.weatherIcon}>{w.icon}</Text>
                      <Text style={[styles.weatherTemp, { color: theme.txt }]}>{w.temp}°C</Text>
                      <Text style={[styles.weatherCity, { color: theme.txt2 }]}>{w.city}</Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Tabs */}
            <Text style={[styles.sectionTitle, { color: theme.txt, marginBottom: 12 }]}>📍 Places Along Route</Text>
            <View style={[styles.tabRow, { backgroundColor: theme.panel2 }]}>
              {TABS.map((tab) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[styles.tab, activeTab === tab && { backgroundColor: theme.bg0 }]}
                >
                  <Text style={[styles.tabText, { color: activeTab === tab ? theme.B : theme.txt3 }]}>
                    {tab === 'restaurants' ? '🍛 Food'
                    : tab === 'attractions' ? '🏛️ Sights'
                    : tab === 'fuel'       ? '⛽ Fuel'
                    : '🏨 Hotels'}
                  </Text>
                  <View style={[styles.tabCount, { backgroundColor: `${theme.B}20` }]}>
                    <Text style={[styles.tabCountText, { color: theme.B }]}>
                      {tab === 'restaurants' ? selectedRoute.restaurants?.length || 0
                      : tab === 'attractions' ? selectedRoute.attractions?.length || 0
                      : tab === 'fuel'       ? selectedRoute.fuelStations?.length || 0
                      : selectedRoute.hotels?.length || 0}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {places.map((place, i) => (
              <PlaceCard
                key={place.id}
                place={place}
                type={
                  activeTab === 'restaurants' ? 'restaurant' :
                  activeTab === 'attractions' ? 'attraction' :
                  activeTab === 'fuel'        ? 'fuel'       : 'hotel'
                }
                onNotify={handleNotify}
              />
            ))}
          </View>
        )}

        {/* CTAs */}
        {selectedRoute && (
          <View style={{ paddingHorizontal: 16, marginTop: 8, gap: 10 }}>
            <GradientButton
              label={`Select "${selectedRoute.label}" →`}
              onPress={handleSelectRoute}
              gradient={theme.gB}
              size="lg"
            />
            <TouchableOpacity
              onPress={() => {
                toggleFavouriteRoute(selectedRoute.id);
                pushNotification({
                  title: favouriteRoutes.includes(selectedRoute.id) ? '💔 Removed from favourites' : '❤️ Added to favourites!',
                  message: selectedRoute.label,
                  icon: '🗺️',
                });
              }}
              style={[
                styles.favRouteBtn,
                {
                  borderColor: favouriteRoutes.includes(selectedRoute.id) ? theme.A : theme.border2,
                  backgroundColor: favouriteRoutes.includes(selectedRoute.id) ? `${theme.A}15` : 'transparent',
                },
              ]}
            >
              <Text style={[styles.favRouteBtnText, { color: favouriteRoutes.includes(selectedRoute.id) ? theme.A : theme.txt2 }]}>
                {favouriteRoutes.includes(selectedRoute.id) ? '❤️ Remove from Favourites' : '🤍 Add Route to Favourites'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 12,
    gap: 12,
  },
  backBtn: { padding: 4 },
  backText: { fontSize: 15, fontWeight: '600' },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 1 },
  routeCountBadge: { flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  routeCount: { fontSize: 18, fontWeight: '800' },
  routeCountLabel: { fontSize: 12 },
  section: { paddingHorizontal: 16, marginBottom: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  weatherCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  weatherChip: { alignItems: 'center', padding: 12, borderRadius: 12, gap: 4, minWidth: 72 },
  weatherIcon: { fontSize: 22 },
  weatherTemp: { fontSize: 16, fontWeight: '700' },
  weatherCity: { fontSize: 10, fontWeight: '500', textAlign: 'center' },
  tabRow: { flexDirection: 'row', borderRadius: 12, padding: 4, marginBottom: 14, gap: 2 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, gap: 6 },
  tabText: { fontSize: 12, fontWeight: '600' },
  tabCount: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  tabCountText: { fontSize: 11, fontWeight: '700' },
  favRouteBtn: { borderRadius: 14, borderWidth: 1, paddingVertical: 14, alignItems: 'center' },
  favRouteBtnText: { fontSize: 14, fontWeight: '600' },
});
