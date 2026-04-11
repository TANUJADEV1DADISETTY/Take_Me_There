// components/Toast.js
import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

const ToastItem = ({ notification, onDismiss }) => {
  const { theme } = useTheme();
  const translateX = useRef(new Animated.Value(width)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }),
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  }, []);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateX, { toValue: width, duration: 250, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => onDismiss(notification.id));
  };

  return (
    <Animated.View style={[styles.toast, { backgroundColor: theme.panel, borderColor: theme.border2, transform: [{ translateX }], opacity }]}>
      <View style={[styles.toastAccent, { backgroundColor: theme.B }]} />
      <Text style={styles.icon}>{notification.icon}</Text>
      <View style={styles.toastContent}>
        <Text style={[styles.toastTitle, { color: theme.txt }]} numberOfLines={1}>{notification.title}</Text>
        <Text style={[styles.toastMsg, { color: theme.txt2 }]} numberOfLines={2}>{notification.message}</Text>
      </View>
      <TouchableOpacity onPress={dismiss} style={styles.dismissBtn}>
        <Text style={{ color: theme.txt3, fontSize: 16 }}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export const ToastContainer = () => {
  const { notifications, dismissNotification } = useApp();

  return (
    <View style={styles.container} pointerEvents="box-none">
      {notifications.map((n) => (
        <ToastItem key={n.id} notification={n} onDismiss={dismissNotification} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    right: 0,
    left: 0,
    zIndex: 9999,
    paddingHorizontal: 16,
    gap: 8,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
    marginBottom: 8,
  },
  toastAccent: {
    width: 4,
    alignSelf: 'stretch',
  },
  icon: { fontSize: 24, paddingHorizontal: 12 },
  toastContent: { flex: 1, paddingVertical: 12, paddingRight: 8 },
  toastTitle: { fontSize: 13, fontWeight: '700', marginBottom: 2 },
  toastMsg: { fontSize: 12, lineHeight: 16 },
  dismissBtn: { padding: 12 },
});
