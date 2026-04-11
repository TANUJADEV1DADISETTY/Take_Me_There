// components/ItineraryCard.js
import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const TYPE_COLORS = {
  dep:   { bg: '#5BC8F520', border: '#5BC8F5' },
  stop:  { bg: '#FFB34720', border: '#FFB347' },
  visit: { bg: '#7EF4C420', border: '#7EF4C4' },
  food:  { bg: '#FF5F6D20', border: '#FF5F6D' },
  hotel: { bg: '#B48EFF20', border: '#B48EFF' },
};

const ItineraryCard = ({ item, index = 0, isLast = false }) => {
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 350, delay: index * 60, useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 350, delay: index * 60, useNativeDriver: true,
      }),
    ]).start();
  }, [index]);

  const typeStyle = TYPE_COLORS[item.type] || TYPE_COLORS.stop;

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <View style={styles.row}>
        {/* Timeline */}
        <View style={styles.timeline}>
          <View style={[styles.dot, { backgroundColor: typeStyle.border }]} />
          {!isLast && <View style={[styles.line, { backgroundColor: theme.border2 }]} />}
        </View>

        {/* Content */}
        <View style={[styles.card, { backgroundColor: typeStyle.bg, borderColor: typeStyle.border }]}>
          <View style={styles.cardHeader}>
            <Text style={styles.icon}>{item.icon}</Text>
            <View style={styles.headerText}>
              <Text style={[styles.time, { color: typeStyle.border }]}>{item.time}</Text>
              <Text style={[styles.act, { color: theme.txt }]}>{item.act}</Text>
            </View>
          </View>
          {item.det && (
            <Text style={[styles.det, { color: theme.txt2 }]}>{item.det}</Text>
          )}
          {item.tip && (
            <View style={[styles.tipBox, { backgroundColor: theme.panel, borderColor: theme.border }]}>
              <Text style={[styles.tipText, { color: theme.B }]}>💡 {item.tip}</Text>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  timeline: {
    width: 24,
    alignItems: 'center',
    paddingTop: 14,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    zIndex: 1,
  },
  line: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  card: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginLeft: 10,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 6,
  },
  icon: { fontSize: 22, marginTop: 2 },
  headerText: { flex: 1 },
  time: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  act: { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  det: { fontSize: 12, lineHeight: 18, marginBottom: 8 },
  tipBox: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 8,
  },
  tipText: { fontSize: 12, lineHeight: 18 },
});

export default ItineraryCard;
