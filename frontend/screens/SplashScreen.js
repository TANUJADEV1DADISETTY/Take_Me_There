// screens/SplashScreen.js
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  const { theme } = useTheme();

  const logoScale  = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const tagOpacity  = useRef(new Animated.Value(0)).current;
  const barWidth    = useRef(new Animated.Value(0)).current;
  const dotY        = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.sequence([
      // Logo pops in
      Animated.parallel([
        Animated.spring(logoScale,   { toValue: 1,    useNativeDriver: true, tension: 80 }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
      Animated.delay(200),
      // Text fades in
      Animated.parallel([
        Animated.timing(textOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(dotY,        { toValue: 0,  duration: 400, useNativeDriver: true }),
      ]),
      Animated.delay(200),
      Animated.timing(tagOpacity,   { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.delay(300),
      // Progress bar
      Animated.timing(barWidth, { toValue: 1, duration: 900, useNativeDriver: false }),
    ]).start(() => {
      // Route to Onboarding for first-time feel;
      // in a real app you'd check AsyncStorage for 'hasSeenOnboarding'
      navigation.replace('Onboarding');
    });
  }, []);

  const animatedBarWidth = barWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <LinearGradient colors={['#06080F', '#0B0E1A', '#101525']} style={styles.container}>
      {/* Decorative orbs */}
      <View style={[styles.orb, styles.orbA]} />
      <View style={[styles.orb, styles.orbB]} />

      {/* Logo */}
      <Animated.View style={[styles.logoWrap, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
        <LinearGradient colors={['#FF5F6D', '#FFB347']} style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>✈️</Text>
        </LinearGradient>
      </Animated.View>

      {/* App Name */}
      <Animated.View style={[styles.textBlock, { opacity: textOpacity, transform: [{ translateY: dotY }] }]}>
        <Text style={styles.appName}>
          <Text style={{ color: theme.B }}>Take</Text>
          <Text style={{ color: '#fff' }}>Me</Text>
          <Text style={{ color: theme.A }}>There</Text>
        </Text>
      </Animated.View>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { color: theme.txt2, opacity: tagOpacity }]}>
        AI-Powered Travel Planner 🌍
      </Animated.Text>

      {/* Progress bar */}
      <View style={styles.progressWrap}>
        <View style={[styles.progressTrack, { backgroundColor: theme.panel2 }]}>
          <Animated.View style={[styles.progressFill, { width: animatedBarWidth }]}>
            <LinearGradient
              colors={['#FF5F6D', '#FFB347']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
        <Text style={[styles.progressLabel, { color: theme.txt3 }]}>Loading experience…</Text>
      </View>

      {/* Version */}
      <Text style={[styles.version, { color: theme.txt3 }]}>v2.0 · RouteAI Engine</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  orb: {
    position: 'absolute',
    borderRadius: 300,
    opacity: 0.12,
  },
  orbA: {
    width: 320,
    height: 320,
    backgroundColor: '#FF5F6D',
    top: -80,
    right: -100,
  },
  orbB: {
    width: 260,
    height: 260,
    backgroundColor: '#7EF4C4',
    bottom: -60,
    left: -80,
  },
  logoWrap: {
    marginBottom: 28,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF5F6D',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 16,
  },
  logoEmoji: { fontSize: 48 },
  textBlock: { marginBottom: 10 },
  appName: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 60,
    letterSpacing: 0.3,
  },
  progressWrap: {
    width: '100%',
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  version: {
    position: 'absolute',
    bottom: 40,
    fontSize: 12,
  },
});
