// components/GradientButton.js
import React, { useRef } from 'react';
import {
  TouchableOpacity, Text, StyleSheet, Animated, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

const GradientButton = ({
  label,
  onPress,
  gradient,
  loading = false,
  icon,
  size = 'md',
  style,
  textStyle,
  disabled = false,
}) => {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const colors = gradient || theme.gA;

  const onPressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, tension: 200 }).start();
  const onPressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 200 }).start();

  const sizeStyle = size === 'sm'
    ? { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 12 }
    : size === 'lg'
    ? { paddingVertical: 18, paddingHorizontal: 32, borderRadius: 16 }
    : { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14 };

  const textSize = size === 'sm' ? 13 : size === 'lg' ? 17 : 15;

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
        disabled={loading || disabled}
      >
        <LinearGradient
          colors={disabled ? [theme.txt3, theme.txt3] : colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.btn, sizeStyle]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              {icon && <Text style={styles.icon}>{icon}</Text>}
              <Text style={[styles.label, { fontSize: textSize }, textStyle]}>{label}</Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  icon: { fontSize: 18 },
  label: { color: '#fff', fontWeight: '700', letterSpacing: 0.3 },
});

export default GradientButton;
