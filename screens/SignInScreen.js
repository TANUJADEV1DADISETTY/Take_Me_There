// screens/SignInScreen.js
import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Animated, KeyboardAvoidingView, Platform, ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import GradientButton from '../components/GradientButton';

export default function SignInScreen({ navigation }) {
  const { theme }                          = useTheme();
  const { signIn, authLoading, authError, clearAuthError, clearSession } = useApp();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [localErr, setLocalErr] = useState('');

  const logoAnim  = useRef(new Animated.Value(0)).current;
  const formAnim  = useRef(new Animated.Value(40)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    clearAuthError();
    Animated.parallel([
      Animated.spring(logoAnim, { toValue: 1, useNativeDriver: true, tension: 60 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, delay: 200, useNativeDriver: true }),
      Animated.timing(formAnim, { toValue: 0, duration: 500, delay: 200, useNativeDriver: true }),
    ]).start();
  }, []);

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,   duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleSignIn = async () => {
    setLocalErr('');
    if (!email.trim()) { setLocalErr('Please enter your email.'); shake(); return; }
    if (!password)     { setLocalErr('Please enter your password.'); shake(); return; }

    const result = await signIn(email.trim(), password);
    if (result.success) {
      clearSession();               // wipe any stale state from previous session
      navigation.replace('MainTabs');
    } else {
      shake();
    }
  };

  const errorMsg = localErr || authError;

  return (
    <LinearGradient colors={[theme.bg0, theme.bg1, theme.bg2]} style={styles.root}>
      {/* Orbs */}
      <View style={[styles.orb, { backgroundColor: theme.A, top: -80, right: -60 }]} />
      <View style={[styles.orb, { backgroundColor: theme.B, bottom: 60, left: -80 }]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <Animated.View style={[styles.logoWrap, { transform: [{ scale: logoAnim }] }]}>
            <LinearGradient colors={theme.gA} style={styles.logoCircle}>
              <Text style={styles.logoEmoji}>✈️</Text>
            </LinearGradient>
            <Text style={[styles.appName, { color: theme.txt }]}>
              <Text style={{ color: theme.B }}>Take</Text>
              <Text>Me</Text>
              <Text style={{ color: theme.A }}>There</Text>
            </Text>
            <Text style={[styles.tagline, { color: theme.txt2 }]}>Sign in to plan your journey</Text>
          </Animated.View>

          {/* Form card */}
          <Animated.View
            style={[
              styles.card,
              { backgroundColor: theme.panel, borderColor: theme.border2 },
              { opacity: fadeAnim, transform: [{ translateY: formAnim }, { translateX: shakeAnim }] },
            ]}
          >
            <Text style={[styles.cardTitle, { color: theme.txt }]}>Welcome back 👋</Text>

            {/* Email */}
            <View style={styles.fieldWrap}>
              <Text style={[styles.label, { color: theme.txt2 }]}>Email</Text>
              <View style={[styles.inputRow, { backgroundColor: theme.panel2, borderColor: theme.border2 }]}>
                <Text style={styles.inputIcon}>📧</Text>
                <TextInput
                  style={[styles.input, { color: theme.txt }]}
                  placeholder="you@example.com"
                  placeholderTextColor={theme.txt3}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.fieldWrap}>
              <Text style={[styles.label, { color: theme.txt2 }]}>Password</Text>
              <View style={[styles.inputRow, { backgroundColor: theme.panel2, borderColor: theme.border2 }]}>
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={[styles.input, { color: theme.txt }]}
                  placeholder="Enter password"
                  placeholderTextColor={theme.txt3}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                  returnKeyType="done"
                  onSubmitEditing={handleSignIn}
                />
                <TouchableOpacity onPress={() => setShowPass((p) => !p)}>
                  <Text style={{ fontSize: 18 }}>{showPass ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Error */}
            {errorMsg ? (
              <View style={[styles.errorBox, { backgroundColor: `${theme.A}15`, borderColor: `${theme.A}40` }]}>
                <Text style={[styles.errorText, { color: theme.A }]}>⚠️ {errorMsg}</Text>
              </View>
            ) : null}

            {/* Demo hint */}
            <TouchableOpacity
              onPress={() => { setEmail('demo@takemethere.app'); setPassword('demo123'); }}
              style={[styles.demoHint, { backgroundColor: `${theme.B}12` }]}
            >
              <Text style={[styles.demoText, { color: theme.B }]}>
                💡 Use demo account: demo@takemethere.app / demo123
              </Text>
            </TouchableOpacity>

            {/* Sign In button */}
            <GradientButton
              label="Sign In"
              icon="🚀"
              onPress={handleSignIn}
              loading={authLoading}
              gradient={theme.gA}
              size="lg"
              style={{ marginTop: 8 }}
            />

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={[styles.divider, { backgroundColor: theme.border2 }]} />
              <Text style={[styles.dividerText, { color: theme.txt3 }]}>or</Text>
              <View style={[styles.divider, { backgroundColor: theme.border2 }]} />
            </View>

            {/* Create account */}
            <TouchableOpacity
              onPress={() => navigation.navigate('CreateAccount')}
              style={[styles.createBtn, { borderColor: theme.border2 }]}
            >
              <Text style={[styles.createText, { color: theme.txt2 }]}>
                Don't have an account?{' '}
                <Text style={{ color: theme.B, fontWeight: '700' }}>Create one →</Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Skip / Guest */}
          <TouchableOpacity
            onPress={() => navigation.replace('MainTabs')}
            style={styles.guestBtn}
          >
            <Text style={[styles.guestText, { color: theme.txt3 }]}>Continue as Guest →</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  orb: { position: 'absolute', width: 240, height: 240, borderRadius: 120, opacity: 0.08 },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  logoWrap: { alignItems: 'center', marginBottom: 32 },
  logoCircle: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#FF5F6D', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 14 },
  logoEmoji: { fontSize: 38 },
  appName: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  tagline: { fontSize: 13, marginTop: 6 },
  card: { width: '100%', borderRadius: 24, borderWidth: 1, padding: 24, gap: 0, shadowColor: '#000', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.3, shadowRadius: 32, elevation: 14 },
  cardTitle: { fontSize: 22, fontWeight: '800', marginBottom: 20 },
  fieldWrap: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 4, gap: 10 },
  inputIcon: { fontSize: 18 },
  input: { flex: 1, fontSize: 15, paddingVertical: 12 },
  errorBox: { borderRadius: 10, borderWidth: 1, padding: 10, marginBottom: 4 },
  errorText: { fontSize: 13, fontWeight: '500' },
  demoHint: { borderRadius: 10, padding: 10, marginBottom: 10, alignItems: 'center' },
  demoText: { fontSize: 12, fontWeight: '500', textAlign: 'center' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 14 },
  divider: { flex: 1, height: 1 },
  dividerText: { fontSize: 13 },
  createBtn: { borderRadius: 12, borderWidth: 1, padding: 14, alignItems: 'center' },
  createText: { fontSize: 14 },
  guestBtn: { marginTop: 20, padding: 12 },
  guestText: { fontSize: 13, textAlign: 'center' },
});
