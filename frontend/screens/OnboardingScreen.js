// screens/OnboardingScreen.js
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions, FlatList,
  TouchableOpacity, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import GradientButton from '../components/GradientButton';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '🗺️',
    title: 'Smart Route\nPlanning',
    subtitle: 'AI compares every possible route between cities — scored for speed, scenic value, and stops.',
    gradient: ['#FF5F6D', '#FFB347'],
    bg: '#0F0A18',
  },
  {
    id: '2',
    emoji: '🍛',
    title: 'Discover Places\nAlong the Way',
    subtitle: 'Restaurants, temples, forts, and hidden gems — all surfaced automatically along your route.',
    gradient: ['#7EF4C4', '#5BC8F5'],
    bg: '#06100F',
  },
  {
    id: '3',
    emoji: '📅',
    title: 'Day-by-Day\nItinerary',
    subtitle: 'AI builds a perfect schedule for your trip. Drag and reorder stops. Export anytime.',
    gradient: ['#B48EFF', '#FF8FAB'],
    bg: '#0E0818',
  },
  {
    id: '4',
    emoji: '💰',
    title: 'Budget\nPlanner',
    subtitle: 'Full cost breakdown — fuel, food, hotels, entry fees. Switch between budget, mid and luxury styles.',
    gradient: ['#FFB347', '#FF5F6D'],
    bg: '#100A06',
  },
];

export default function OnboardingScreen({ navigation }) {
  const { theme } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const goNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      navigation.replace('Auth');
    }
  };

  const skip = () => navigation.replace('Auth');

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) setActiveIndex(viewableItems[0].index);
  });

  return (
    <View style={[styles.container, { backgroundColor: SLIDES[activeIndex]?.bg || theme.bg0 }]}>
      {/* Skip */}
      <TouchableOpacity style={styles.skipBtn} onPress={skip}>
        <Text style={[styles.skipText, { color: theme.txt2 }]}>Skip</Text>
      </TouchableOpacity>

      {/* Slides */}
      <Animated.FlatList
        ref={flatRef}
        data={SLIDES}
        keyExtractor={(s) => s.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onViewableItemsChanged={onViewableItemsChanged.current}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            {/* Decorative orb */}
            <LinearGradient
              colors={[...item.gradient, 'transparent']}
              style={styles.orb}
            />

            {/* Emoji card */}
            <LinearGradient colors={item.gradient} style={styles.emojiCard}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </LinearGradient>

            <Text style={[styles.title, { color: theme.txt }]}>{item.title}</Text>
            <Text style={[styles.subtitle, { color: theme.txt2 }]}>{item.subtitle}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((_, i) => {
          const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
          const dotWidth = scrollX.interpolate({ inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp' });
          const opacity  = scrollX.interpolate({ inputRange, outputRange: [0.35, 1, 0.35], extrapolate: 'clamp' });
          return (
            <Animated.View
              key={i}
              style={[styles.dot, { width: dotWidth, opacity, backgroundColor: SLIDES[activeIndex]?.gradient[0] || theme.B }]}
            />
          );
        })}
      </View>

      {/* CTA */}
      <View style={styles.ctaWrap}>
        <GradientButton
          label={activeIndex === SLIDES.length - 1 ? 'Get Started 🚀' : 'Next →'}
          onPress={goNext}
          gradient={SLIDES[activeIndex]?.gradient}
          size="lg"
          style={{ width: '100%' }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  skipBtn: {
    position: 'absolute',
    top: 56,
    right: 24,
    zIndex: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  skipText: { fontSize: 15, fontWeight: '600' },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingTop: 80,
  },
  orb: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    top: -60,
    opacity: 0.15,
    alignSelf: 'center',
  },
  emojiCard: {
    width: 140,
    height: 140,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 20,
  },
  emoji: { fontSize: 64 },
  title: {
    fontSize: 36,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 44,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '400',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  ctaWrap: {
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
});
