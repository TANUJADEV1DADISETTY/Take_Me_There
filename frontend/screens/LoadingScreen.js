// screens/LoadingScreen.js
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { fetchRoutes } from '../services/api';
import { LOADING_STEPS } from '../constants/mockData';

const { width } = Dimensions.get('window');

export default function LoadingScreen({ navigation }) {
  const { theme } = useTheme();
  const { searchFrom, searchTo, setRoutes } = useApp();

  const [currentStep, setCurrentStep] = useState(0);
  const [done, setDone] = useState(false);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim    = useRef(new Animated.Value(1)).current;
  const fadeAnim     = useRef(new Animated.Value(0)).current;

  // Step timings (ms)
  const STEP_DURATION = 380;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,   duration: 600, useNativeDriver: true }),
      ])
    ).start();

    // Step through loading steps
    let step = 0;
    const stepInterval = setInterval(() => {
      step += 1;
      if (step < LOADING_STEPS.length) {
        setCurrentStep(step);
        Animated.timing(progressAnim, {
          toValue: (step + 1) / LOADING_STEPS.length,
          duration: STEP_DURATION,
          useNativeDriver: false,
        }).start();
      } else {
        clearInterval(stepInterval);
      }
    }, STEP_DURATION + 100);

    // Fetch routes in parallel
    fetchRoutes(searchFrom, searchTo)
      .then((data) => {
        setRoutes(data);
        const minDelay = (LOADING_STEPS.length + 1) * (STEP_DURATION + 100);
        const elapsed  = Date.now();
        setDone(true);
        clearInterval(stepInterval);
        setCurrentStep(LOADING_STEPS.length - 1);
        Animated.timing(progressAnim, {
          toValue: 1, duration: 400, useNativeDriver: false,
        }).start(() => {
          setTimeout(() => navigation.replace('Routes'), 500);
        });
      })
      .catch((err) => {
        console.error('fetchRoutes error:', err);
        setTimeout(() => navigation.replace('Routes'), (LOADING_STEPS.length + 1) * (STEP_DURATION + 100) + 600);
      });

    return () => clearInterval(stepInterval);
  }, []);

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <LinearGradient colors={[theme.bg0, theme.bg1, theme.bg2]} style={styles.container}>
      {/* Decorative orbs */}
      <View style={[styles.orb, { backgroundColor: theme.A, top: -80, right: -60 }]} />
      <View style={[styles.orb, { backgroundColor: theme.B, bottom: 40, left: -60 }]} />

      <Animated.View style={[styles.inner, { opacity: fadeAnim }]}>
        {/* Animated logo */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }], marginBottom: 32 }}>
          <LinearGradient colors={theme.gA} style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🤖</Text>
          </LinearGradient>
        </Animated.View>

        <Text style={[styles.title, { color: theme.txt }]}>AI is Planning</Text>
        <Text style={[styles.subtitle, { color: theme.txt2 }]}>
          {searchFrom} → {searchTo}
        </Text>

        {/* Step list */}
        <View style={[styles.stepsCard, { backgroundColor: theme.panel, borderColor: theme.border2 }]}>
          {LOADING_STEPS.map((step, i) => {
            const isActive    = i === currentStep;
            const isCompleted = i < currentStep;
            return (
              <StepRow
                key={i}
                step={step}
                isActive={isActive}
                isCompleted={isCompleted}
                theme={theme}
                index={i}
              />
            );
          })}
        </View>

        {/* Progress bar */}
        <View style={styles.progressWrap}>
          <View style={[styles.progressTrack, { backgroundColor: theme.panel2 }]}>
            <Animated.View style={[styles.progressFill, { width: barWidth }]}>
              <LinearGradient
                colors={theme.gB}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>
          <Text style={[styles.progressLabel, { color: theme.txt3 }]}>
            {Math.round(((currentStep + 1) / LOADING_STEPS.length) * 100)}% complete
          </Text>
        </View>
      </Animated.View>
    </LinearGradient>
  );
}

const StepRow = ({ step, isActive, isCompleted, theme, index }) => {
  const slideAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    if (isActive || isCompleted) {
      Animated.parallel([
        Animated.timing(opacityAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 4, duration: 200, useNativeDriver: true }),
      ]).start(() => {
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      });
    }
  }, [isActive, isCompleted]);

  return (
    <Animated.View style={[styles.stepRow, { opacity: opacityAnim, transform: [{ translateX: slideAnim }] }]}>
      <View style={[
        styles.stepDot,
        {
          backgroundColor: isCompleted ? theme.B : isActive ? theme.A : theme.panel2,
          borderColor: isCompleted ? theme.B : isActive ? theme.A : theme.border2,
        },
      ]}>
        <Text style={{ fontSize: 10, color: isCompleted || isActive ? '#fff' : theme.txt3 }}>
          {isCompleted ? '✓' : index + 1}
        </Text>
      </View>
      <Text style={[
        styles.stepText,
        { color: isCompleted ? theme.B : isActive ? theme.txt : theme.txt3 },
      ]}>
        {step}
      </Text>
      {isActive && (
        <View style={[styles.activeDot, { backgroundColor: theme.A }]} />
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orb: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    opacity: 0.09,
  },
  inner: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF5F6D',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 14,
  },
  logoEmoji: { fontSize: 44 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 6, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, fontWeight: '500', marginBottom: 28 },
  stepsCard: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 2,
    marginBottom: 24,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1, fontSize: 13, fontWeight: '500' },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  progressWrap: { width: '100%', gap: 8, alignItems: 'center' },
  progressTrack: { width: '100%', height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3, overflow: 'hidden' },
  progressLabel: { fontSize: 12, fontWeight: '500' },
});
