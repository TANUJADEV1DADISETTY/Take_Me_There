// components/BudgetBar.js
import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { formatINR } from '../utils/helpers';

const BudgetBar = ({ category, amount, total, delay = 0 }) => {
  const { theme } = useTheme();
  const widthAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const percentage = total > 0 ? Math.round((amount / total) * 100) : 0;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(widthAnim, { toValue: percentage, duration: 600, useNativeDriver: false }),
      ]),
    ]).start();
  }, [percentage, delay]);

  const animatedWidth = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.wrap, { opacity: fadeAnim }]}>
      <View style={styles.labelRow}>
        <View style={styles.labelLeft}>
          <Text style={styles.catIcon}>{category.icon}</Text>
          <Text style={[styles.catLabel, { color: theme.txt }]}>{category.label}</Text>
        </View>
        <View style={styles.labelRight}>
          <Text style={[styles.amount, { color: theme.txt }]}>{formatINR(Math.round(amount))}</Text>
          <Text style={[styles.pct, { color: theme.txt3 }]}> {percentage}%</Text>
        </View>
      </View>
      <View style={[styles.track, { backgroundColor: theme.bg2 }]}>
        <Animated.View
          style={[styles.fill, { width: animatedWidth, backgroundColor: category.color }]}
        />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  labelLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catIcon: { fontSize: 18 },
  catLabel: { fontSize: 14, fontWeight: '600' },
  labelRight: { flexDirection: 'row', alignItems: 'baseline' },
  amount: { fontSize: 15, fontWeight: '700' },
  pct: { fontSize: 12 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});

export default BudgetBar;
