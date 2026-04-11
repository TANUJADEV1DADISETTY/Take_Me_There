// screens/BudgetScreen.js
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import BudgetBar from '../components/BudgetBar';
import GradientButton from '../components/GradientButton';
import { fetchBudget } from '../services/api';
import { AI_SAVING_TIPS } from '../constants/mockData';
import { formatINR, formatNumber } from '../utils/helpers';

const STYLES = ['budget', 'mid', 'luxury'];
const STYLE_LABELS = { budget: '🎒 Budget', mid: '🧳 Comfortable', luxury: '💎 Luxury' };
const STYLE_DESC = {
  budget:  'Dhabas · Budget hotels · Minimal entry fees',
  mid:     'Restaurants · 3★ hotels · Key attractions',
  luxury:  'Fine dining · 5★ resorts · Private tours',
};

export default function BudgetScreen({ navigation }) {
  const { theme } = useTheme();
  const {
    selectedRoute,
    budgetPeople, setBudgetPeople,
    budgetDays, setBudgetDays,
    budgetStyle, setBudgetStyle,
    budgetData, setBudgetData,
    startTrip,
  } = useApp();

  const [loading, setLoading] = useState(false);
  const headerAnim = useRef(new Animated.Value(0)).current;
  const summaryAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (selectedRoute) recalculate();
  }, [selectedRoute, budgetPeople, budgetDays, budgetStyle]);

  const recalculate = useCallback(async () => {
    if (!selectedRoute) return;
    setLoading(true);
    summaryAnim.setValue(0);
    try {
      const data = await fetchBudget(selectedRoute, budgetPeople, budgetDays, budgetStyle);
      setBudgetData(data);
      Animated.timing(summaryAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    } finally {
      setLoading(false);
    }
  }, [selectedRoute, budgetPeople, budgetDays, budgetStyle]);

  const perPerson      = budgetData ? Math.round(budgetData.total / budgetPeople) : 0;
  const perDay         = budgetData ? Math.round(budgetData.total / budgetDays) : 0;
  const perPersonPerDay = budgetData ? Math.round(budgetData.total / budgetPeople / budgetDays) : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg0 }]}>
      <Animated.View style={{ opacity: headerAnim }}>
        <LinearGradient colors={[theme.bg0, theme.bg1]} style={styles.header}>
          <Text style={[styles.title, { color: theme.txt }]}>💰 AI Budget Planner</Text>
          <Text style={[styles.sub, { color: theme.txt2 }]}>Full trip cost estimate — updates in real time</Text>
        </LinearGradient>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Config card */}
        <View style={[styles.configCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
          <Text style={[styles.configTitle, { color: theme.txt }]}>Trip Parameters</Text>

          <ConfigRow label="👥 People" theme={theme}>
            <Stepper value={budgetPeople} min={1} max={20} onChange={setBudgetPeople} theme={theme} />
          </ConfigRow>

          <ConfigRow label="📅 Days" theme={theme}>
            <Stepper value={budgetDays} min={1} max={15} onChange={setBudgetDays} theme={theme} />
          </ConfigRow>

          <View style={styles.configRowFull}>
            <Text style={[styles.configLabel, { color: theme.txt2 }]}>🎒 Travel Style</Text>
            <View style={[styles.styleRow, { backgroundColor: theme.bg2 }]}>
              {STYLES.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setBudgetStyle(s)}
                  style={[styles.styleBtn, budgetStyle === s && { backgroundColor: theme.panel }]}
                >
                  <Text style={[styles.styleBtnText, { color: budgetStyle === s ? theme.B : theme.txt3 }]}>
                    {s === 'budget' ? '🎒' : s === 'mid' ? '🧳' : '💎'}
                  </Text>
                  <Text style={[styles.styleBtnLabel, { color: budgetStyle === s ? theme.txt : theme.txt3 }]}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.styleDesc, { color: theme.txt3 }]}>{STYLE_DESC[budgetStyle]}</Text>
          </View>

          {!selectedRoute && (
            <View style={[styles.noRouteWarn, { backgroundColor: `${theme.C}15`, borderColor: `${theme.C}30` }]}>
              <Text style={[styles.noRouteText, { color: theme.C }]}>
                ⚠️ Select a route first to calculate the budget.
              </Text>
            </View>
          )}
        </View>

        {/* Budget breakdown */}
        {budgetData && !loading && (
          <>
            <Animated.View
              style={[
                styles.summaryCard,
                { backgroundColor: theme.panel, borderColor: theme.border, opacity: summaryAnim },
              ]}
            >
              <Text style={[styles.summaryTitle, { color: theme.txt }]}>Total Estimated Cost</Text>
              <LinearGradient colors={theme.gA} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.totalChip}>
                <Text style={styles.totalAmount}>₹{formatNumber(budgetData.total)}</Text>
              </LinearGradient>

              <View style={styles.summaryGrid}>
                <SummaryStat label="Per Person" val={formatINR(perPerson)} theme={theme} color={theme.B} />
                <SummaryStat label="Per Day" val={formatINR(perDay)} theme={theme} color={theme.C} />
                <SummaryStat label="Per Person/Day" val={formatINR(perPersonPerDay)} theme={theme} color={theme.D} />
              </View>

              {/* Colour split bar */}
              <View style={styles.splitBarWrap}>
                {budgetData.cats.map((cat) => (
                  <View
                    key={cat.id}
                    style={[
                      styles.splitSegment,
                      {
                        flex: cat.amount / budgetData.total,
                        backgroundColor: cat.color,
                      },
                    ]}
                  />
                ))}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.splitLegend}>
                {budgetData.cats.map((cat) => (
                  <View key={cat.id} style={styles.splitLegItem}>
                    <View style={[styles.splitDot, { backgroundColor: cat.color }]} />
                    <Text style={[styles.splitLegText, { color: theme.txt2 }]}>{cat.label}</Text>
                  </View>
                ))}
              </ScrollView>
            </Animated.View>

            {/* Bar breakdown */}
            <View style={[styles.barsCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.txt }]}>Category Breakdown</Text>
              {budgetData.cats.map((cat, i) => (
                <BudgetBar
                  key={cat.id}
                  category={cat}
                  amount={cat.amount}
                  total={budgetData.total}
                  delay={i * 80}
                />
              ))}
            </View>

            {/* Style comparison */}
            <View style={[styles.comparisonCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.txt }]}>Style Comparison</Text>
              <View style={styles.comparisonRow}>
                {STYLES.map((s) => {
                  const multiplier = { budget: 0.55, mid: 1, luxury: 2.6 }[s];
                  const estTotal = Math.round(budgetData.total / ({ budget: 0.55, mid: 1, luxury: 2.6 }[budgetStyle]) * multiplier);
                  const isActive = s === budgetStyle;
                  return (
                    <TouchableOpacity
                      key={s}
                      onPress={() => setBudgetStyle(s)}
                      style={[
                        styles.compCard,
                        {
                          backgroundColor: isActive ? theme.panel2 : theme.bg2,
                          borderColor: isActive ? theme.B : theme.border,
                          borderWidth: isActive ? 1.5 : 1,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 22, marginBottom: 6 }}>
                        {s === 'budget' ? '🎒' : s === 'mid' ? '🧳' : '💎'}
                      </Text>
                      <Text style={[styles.compLabel, { color: isActive ? theme.B : theme.txt2 }]}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </Text>
                      <Text style={[styles.compVal, { color: theme.txt }]}>
                        {formatINR(estTotal)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* AI Saving Tips */}
            <View style={[styles.tipsCard, { backgroundColor: theme.panel, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.txt }]}>🤖 AI Saving Tips</Text>
              {AI_SAVING_TIPS.map((tip, i) => (
                <View key={i} style={[styles.tipRow, { borderBottomColor: theme.border }]}>
                  <Text style={styles.tipIcon}>{tip.icon}</Text>
                  <Text style={[styles.tipText, { color: theme.txt2 }]}>{tip.tip}</Text>
                </View>
              ))}
              <View style={[styles.savingBox, { backgroundColor: `${theme.B}15`, borderColor: `${theme.B}30` }]}>
                <Text style={[styles.savingText, { color: theme.B }]}>
                  💡 Switch to Budget style and save approximately{' '}
                  {formatINR(Math.round(budgetData.total * (1 - 0.55)))} on this trip!
                </Text>
              </View>
            </View>
          </>
        )}

        {loading && (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ fontSize: 32, marginBottom: 12 }}>🧮</Text>
            <Text style={[{ color: theme.txt2, fontSize: 15 }]}>Calculating budget…</Text>
          </View>
        )}

        {/* Start Trip CTA */}
        {selectedRoute && (
          <View style={{ paddingHorizontal: 16, marginTop: 4, paddingBottom: 8 }}>
            <GradientButton
              label="🚗 Start Trip Now"
              onPress={() => { startTrip(); navigation.navigate('StartTrip'); }}
              gradient={theme.gA}
              size="lg"
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const ConfigRow = ({ label, children, theme }) => (
  <View style={[styles.configRow, { borderBottomColor: theme.border }]}>
    <Text style={[styles.configLabel, { color: theme.txt2 }]}>{label}</Text>
    {children}
  </View>
);

const Stepper = ({ value, min, max, onChange, theme }) => (
  <View style={styles.stepper}>
    <TouchableOpacity
      onPress={() => onChange(Math.max(min, value - 1))}
      style={[styles.stepBtn, { backgroundColor: theme.panel2 }]}
    >
      <Text style={{ color: theme.txt, fontSize: 18 }}>−</Text>
    </TouchableOpacity>
    <Text style={[styles.stepVal, { color: theme.txt }]}>{value}</Text>
    <TouchableOpacity
      onPress={() => onChange(Math.min(max, value + 1))}
      style={[styles.stepBtn, { backgroundColor: theme.panel2 }]}
    >
      <Text style={{ color: theme.txt, fontSize: 18 }}>+</Text>
    </TouchableOpacity>
  </View>
);

const SummaryStat = ({ label, val, theme, color }) => (
  <View style={styles.sumStat}>
    <Text style={[styles.sumStatVal, { color }]}>{val}</Text>
    <Text style={[styles.sumStatLabel, { color: theme.txt3 }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingTop: 56, paddingHorizontal: 24, paddingBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  sub: { fontSize: 13, marginTop: 4 },
  configCard: {
    margin: 16,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 16,
    gap: 0,
  },
  configTitle: { fontSize: 15, fontWeight: '700', marginBottom: 14 },
  configRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  configLabel: { fontSize: 14, fontWeight: '500' },
  configRowFull: { paddingTop: 14 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  stepVal: { fontSize: 17, fontWeight: '700', minWidth: 28, textAlign: 'center' },
  styleRow: { flexDirection: 'row', borderRadius: 12, padding: 4, marginTop: 8, gap: 2 },
  styleBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', gap: 2 },
  styleBtnText: { fontSize: 18 },
  styleBtnLabel: { fontSize: 11, fontWeight: '600' },
  styleDesc: { fontSize: 11, marginTop: 8 },
  noRouteWarn: { borderRadius: 10, borderWidth: 1, padding: 12, marginTop: 12 },
  noRouteText: { fontSize: 13, fontWeight: '500' },
  summaryCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
  },
  summaryTitle: { fontSize: 14, fontWeight: '600', marginBottom: 12 },
  totalChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 16,
    marginBottom: 16,
  },
  totalAmount: { color: '#fff', fontSize: 26, fontWeight: '800' },
  summaryGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  sumStat: { alignItems: 'center', gap: 4 },
  sumStatVal: { fontSize: 16, fontWeight: '800' },
  sumStatLabel: { fontSize: 10 },
  splitBarWrap: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginBottom: 10 },
  splitSegment: { height: '100%' },
  splitLegend: { gap: 12 },
  splitLegItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  splitDot: { width: 8, height: 8, borderRadius: 4 },
  splitLegText: { fontSize: 10 },
  barsCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 16 },
  comparisonCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
  },
  comparisonRow: { flexDirection: 'row', gap: 10 },
  compCard: { flex: 1, alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1 },
  compLabel: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  compVal: { fontSize: 14, fontWeight: '800' },
  tipsCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
  },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10, borderBottomWidth: 1 },
  tipIcon: { fontSize: 20 },
  tipText: { flex: 1, fontSize: 13, lineHeight: 20 },
  savingBox: { borderRadius: 12, borderWidth: 1, padding: 14, marginTop: 12 },
  savingText: { fontSize: 13, lineHeight: 20 },
});
