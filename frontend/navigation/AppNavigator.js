// navigation/AppNavigator.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';

// Auth screens
import SignInScreen        from '../screens/SignInScreen';
import CreateAccountScreen from '../screens/CreateAccountScreen';

// App screens
import SplashScreen        from '../screens/SplashScreen';
import OnboardingScreen    from '../screens/OnboardingScreen';
import HomeScreen          from '../screens/HomeScreen';
import LoadingScreen       from '../screens/LoadingScreen';
import RoutesScreen        from '../screens/RoutesScreen';
import MapScreen           from '../screens/MapScreen';
import ItineraryScreen     from '../screens/ItineraryScreen';
import BudgetScreen        from '../screens/BudgetScreen';
import ProfileScreen       from '../screens/ProfileScreen';
import StartTripScreen     from '../screens/StartTripScreen';
import TripCompletionScreen from '../screens/TripCompletionScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ─── Tab icon config ──────────────────────────────────────────────────────────
const TAB_ICONS = {
  HomeStack: { icon: '🏠', label: 'Home' },
  Map:       { icon: '🗺️', label: 'Map' },
  Itinerary: { icon: '📅', label: 'Plan' },
  Budget:    { icon: '💰', label: 'Budget' },
  Profile:   { icon: '👤', label: 'Profile' },
};

// ─── Custom animated tab bar ──────────────────────────────────────────────────
const CustomTabBar = ({ state, descriptors, navigation }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.tabBar, { backgroundColor: theme.panel, borderTopColor: theme.border2 }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const cfg     = TAB_ICONS[route.name] || { icon: '●', label: route.name };
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <TouchableOpacity key={route.key} onPress={onPress} style={styles.tabItem} activeOpacity={0.8}>
            {focused && <View style={[styles.activePill, { backgroundColor: `${theme.B}20` }]} />}
            <Text style={[styles.tabIcon, focused && styles.tabIconActive]}>{cfg.icon}</Text>
            <Text style={[styles.tabLabel, { color: focused ? theme.B : theme.txt3 }]}>{cfg.label}</Text>
            {focused && <View style={[styles.activeDot, { backgroundColor: theme.B }]} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ─── Auth stack (before login) ────────────────────────────────────────────────
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="SignIn"        component={SignInScreen} />
    <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
  </Stack.Navigator>
);

// ─── Home stack: Home → Loading → Routes ─────────────────────────────────────
const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Home"    component={HomeScreen} />
    <Stack.Screen name="Loading" component={LoadingScreen} options={{ gestureEnabled: false }} />
    <Stack.Screen name="Routes"  component={RoutesScreen} />
  </Stack.Navigator>
);

// ─── Bottom tabs ──────────────────────────────────────────────────────────────
const MainTabs = () => (
  <Tab.Navigator
    tabBar={(props) => <CustomTabBar {...props} />}
    screenOptions={{ headerShown: false }}
    initialRouteName="HomeStack"
  >
    <Tab.Screen name="HomeStack" component={HomeStack} />
    <Tab.Screen name="Map"       component={MapScreen} />
    <Tab.Screen name="Itinerary" component={ItineraryScreen} />
    <Tab.Screen name="Budget"    component={BudgetScreen} />
    <Tab.Screen name="Profile"   component={ProfileScreen} />
  </Tab.Navigator>
);

// ─── Root navigator ───────────────────────────────────────────────────────────
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Initial flow */}
        <Stack.Screen name="Splash"      component={SplashScreen} />
        <Stack.Screen name="Onboarding"  component={OnboardingScreen} />

        {/* Auth */}
        <Stack.Screen name="Auth"          component={AuthStack} />

        {/* Main app */}
        <Stack.Screen name="MainTabs"      component={MainTabs} />

        {/* Full-screen trip flow (outside tabs) */}
        <Stack.Screen
          name="StartTrip"
          component={StartTripScreen}
          options={{ gestureEnabled: false, animation: 'fade' }}
        />
        <Stack.Screen
          name="TripCompletion"
          component={TripCompletionScreen}
          options={{ gestureEnabled: false, animation: 'slide_from_bottom' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4, position: 'relative' },
  activePill: { position: 'absolute', width: 44, height: 44, borderRadius: 22 },
  tabIcon: { fontSize: 20, marginBottom: 2 },
  tabIconActive: { transform: [{ scale: 1.1 }] },
  tabLabel: { fontSize: 10, fontWeight: '600' },
  activeDot: { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
});
