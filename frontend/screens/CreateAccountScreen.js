// screens/CreateAccountScreen.js
import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Animated, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import GradientButton from '../components/GradientButton';

export default function CreateAccountScreen({ navigation }) {
  const { theme }                                    = useTheme();
  const { createAccount, authLoading, authError, clearAuthError, clearSession } = useApp();

  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [showPass, setShowPass] = useState(false);
  const [localErr, setLocalErr] = useState('');

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    clearAuthError();
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]).start();
  }, []);

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6,   duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleCreate = async () => {
    setLocalErr('');
    if (!name.trim())    { setLocalErr('Please enter your name.'); shake(); return; }
    if (!email.trim())   { setLocalErr('Please enter your email.'); shake(); return; }
    if (password.length < 6) { setLocalErr('Password must be at least 6 characters.'); shake(); return; }
    if (password !== confirm)  { setLocalErr('Passwords do not match.'); shake(); return; }

    const result = await createAccount(name.trim(), email.trim(), password);
    if (result.success) {
      clearSession();
      navigation.replace('MainTabs');
    } else {
      shake();
    }
  };

  const errorMsg = localErr || authError;

  return (
    <LinearGradient colors={[theme.bg0, theme.bg1, theme.bg2]} style={styles.root}>
      <View style={[styles.orb, { backgroundColor: theme.D, top: -60, left: -60 }]} />
      <View style={[styles.orb, { backgroundColor: theme.C, bottom: 80, right: -60 }]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Back button */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={[styles.backText, { color: theme.txt2 }]}>← Back</Text>
          </TouchableOpacity>

          {/* Header */}
          <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <LinearGradient colors={theme.gC} style={styles.headerIcon}>
              <Text style={{ fontSize: 36 }}>🧳</Text>
            </LinearGradient>
            <Text style={[styles.title, { color: theme.txt }]}>Create Account</Text>
            <Text style={[styles.sub, { color: theme.txt2 }]}>Start planning amazing trips today</Text>
          </Animated.View>

          {/* Form */}
          <Animated.View
            style={[
              styles.card,
              { backgroundColor: theme.panel, borderColor: theme.border2 },
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }, { translateX: shakeAnim }] },
            ]}
          >
            <Field label="Full Name" icon="👤" value={name} onChange={setName} placeholder="Your full name" theme={theme} />
            <Field label="Email" icon="📧" value={email} onChange={setEmail} placeholder="you@example.com" keyboardType="email-address" theme={theme} />

            {/* Password row */}
            <View style={styles.fieldWrap}>
              <Text style={[styles.label, { color: theme.txt2 }]}>Password</Text>
              <View style={[styles.inputRow, { backgroundColor: theme.panel2, borderColor: theme.border2 }]}>
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={[styles.input, { color: theme.txt }]}
                  placeholder="Min. 6 characters"
                  placeholderTextColor={theme.txt3}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                />
                <TouchableOpacity onPress={() => setShowPass((p) => !p)}>
                  <Text style={{ fontSize: 18 }}>{showPass ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Field label="Confirm Password" icon="🔐" value={confirm} onChange={setConfirm} placeholder="Repeat password" secure={!showPass} theme={theme} />

            {/* Password strength */}
            {password.length > 0 && (
              <View style={styles.strengthRow}>
                {[1, 2, 3, 4].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.strengthBar,
                      { backgroundColor: password.length >= i * 3 ? (password.length >= 10 ? theme.B : theme.C) : theme.border2 },
                    ]}
                  />
                ))}
                <Text style={[styles.strengthLabel, { color: password.length >= 10 ? theme.B : password.length >= 6 ? theme.C : theme.A }]}>
                  {password.length >= 10 ? 'Strong' : password.length >= 6 ? 'Good' : 'Weak'}
                </Text>
              </View>
            )}

            {errorMsg ? (
              <View style={[styles.errorBox, { backgroundColor: `${theme.A}15`, borderColor: `${theme.A}40` }]}>
                <Text style={[styles.errorText, { color: theme.A }]}>⚠️ {errorMsg}</Text>
              </View>
            ) : null}

            <GradientButton
              label="Create Account"
              icon="🚀"
              onPress={handleCreate}
              loading={authLoading}
              gradient={theme.gC}
              size="lg"
              style={{ marginTop: 10 }}
            />

            <TouchableOpacity
              onPress={() => navigation.navigate('SignIn')}
              style={[styles.signInBtn, { borderColor: theme.border2 }]}
            >
              <Text style={[styles.signInText, { color: theme.txt2 }]}>
                Already have an account?{' '}
                <Text style={{ color: theme.B, fontWeight: '700' }}>Sign In →</Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const Field = ({ label, icon, value, onChange, placeholder, keyboardType, secure, theme }) => (
  <View style={styles.fieldWrap}>
    <Text style={[styles.label, { color: theme.txt2 }]}>{label}</Text>
    <View style={[styles.inputRow, { backgroundColor: theme.panel2, borderColor: theme.border2 }]}>
      <Text style={styles.inputIcon}>{icon}</Text>
      <TextInput
        style={[styles.input, { color: theme.txt }]}
        placeholder={placeholder}
        placeholderTextColor={theme.txt3}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType || 'default'}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry={secure}
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  orb: { position: 'absolute', width: 220, height: 220, borderRadius: 110, opacity: 0.07 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  backBtn: { marginBottom: 20, alignSelf: 'flex-start' },
  backText: { fontSize: 15, fontWeight: '600' },
  header: { alignItems: 'center', marginBottom: 28 },
  headerIcon: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginBottom: 6 },
  sub: { fontSize: 14 },
  card: { borderRadius: 24, borderWidth: 1, padding: 24 },
  fieldWrap: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 4, gap: 10 },
  inputIcon: { fontSize: 18 },
  input: { flex: 1, fontSize: 15, paddingVertical: 12 },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10, marginTop: -4 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontSize: 11, fontWeight: '600', minWidth: 40 },
  errorBox: { borderRadius: 10, borderWidth: 1, padding: 10, marginBottom: 6 },
  errorText: { fontSize: 13, fontWeight: '500' },
  signInBtn: { borderRadius: 12, borderWidth: 1, padding: 14, alignItems: 'center', marginTop: 12 },
  signInText: { fontSize: 14 },
});
