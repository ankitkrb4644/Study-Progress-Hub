import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BarChart } from "@/components/charts/BarChart";
import { HeatMapCalendar } from "@/components/charts/HeatMapCalendar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useStudy } from "@/context/StudyContext";
import { useColors } from "@/hooks/useColors";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AnalyticsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getWeeklyStats, dailyStats, subjects, sessions, mockTests } = useStudy();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const weeklyStats = getWeeklyStats();

  const weeklyBarData = weeklyStats.map((s) => {
    const d = new Date(s.date + "T00:00:00");
    return {
      label: DAY_LABELS[d.getDay()],
      value: Math.round(s.studyMinutes / 60 * 10) / 10,
    };
  });

  const heatmapData = dailyStats.map((s) => ({
    date: s.date,
    value: s.studyMinutes,
  }));

  const totalStudyHours = weeklyStats.reduce((sum, s) => sum + s.studyMinutes, 0) / 60;
  const avgScore =
    weeklyStats.filter((s) => s.productivityScore > 0).reduce((sum, s) => sum + s.productivityScore, 0) /
    (weeklyStats.filter((s) => s.productivityScore > 0).length || 1);

  const bestMock = mockTests.length > 0 ? Math.max(...mockTests.map((m) => m.accuracy)) : 0;

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: topPad + 12,
        paddingBottom: botPad + 100,
        paddingHorizontal: 16,
        gap: 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Analytics</Text>

      <View style={styles.statsRow}>
        {[
          { label: "Hrs this week", value: `${Math.round(totalStudyHours * 10) / 10}h`, icon: "clock", color: colors.primary },
          { label: "Avg score", value: `${Math.round(avgScore)}`, icon: "trending-up", color: colors.success },
          { label: "Best mock", value: `${Math.round(bestMock)}%`, icon: "award", color: colors.warning },
        ].map((stat, i) => (
          <View
            key={i}
            style={[
              styles.miniStat,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <View style={[styles.miniIcon, { backgroundColor: stat.color + "20" }]}>
              <Feather name={stat.icon as keyof typeof Feather.glyphMap} size={16} color={stat.color} />
            </View>
            <Text style={[styles.miniValue, { color: colors.foreground }]}>{stat.value}</Text>
            <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Weekly Study Hours</Text>
        <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
          {Math.round(totalStudyHours * 10) / 10}h total this week
        </Text>
        <BarChart
          data={weeklyBarData}
          maxValue={8}
          height={100}
          color={colors.primary}
          style={{ marginTop: 12 }}
        />
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Study Consistency</Text>
        <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
          Last 13 weeks
        </Text>
        <HeatMapCalendar
          data={heatmapData}
          weeks={13}
          style={{ marginTop: 12 }}
        />
        <View style={styles.heatLegend}>
          <Text style={[styles.heatLegendText, { color: colors.mutedForeground }]}>Less</Text>
          {[0.15, 0.4, 0.6, 0.8, 1].map((op, i) => (
            <View
              key={i}
              style={[
                styles.heatLegendBox,
                { backgroundColor: colors.primary, opacity: op, borderRadius: 3 },
              ]}
            />
          ))}
          <Text style={[styles.heatLegendText, { color: colors.mutedForeground }]}>More</Text>
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Subject Progress</Text>
        <View style={styles.subjectProgressList}>
          {subjects.map((subject) => {
            const progress =
              subject.totalTopics > 0
                ? (subject.completedTopics / subject.totalTopics) * 100
                : 0;
            return (
              <View key={subject.id} style={styles.subjectProgressRow}>
                <View style={styles.subjectProgressLeft}>
                  <View
                    style={[styles.subjectDot, { backgroundColor: subject.color }]}
                  />
                  <Text style={[styles.subjectProgressName, { color: colors.foreground }]}>
                    {subject.name}
                  </Text>
                </View>
                <View style={styles.subjectProgressRight}>
                  <ProgressBar
                    progress={progress}
                    color={subject.color}
                    height={5}
                    style={{ width: 100 }}
                  />
                  <Text style={[styles.subjectProgressPct, { color: subject.color }]}>
                    {Math.round(progress)}%
                  </Text>
                </View>
              </View>
            );
          })}
          {subjects.length === 0 && (
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Add subjects to track progress
            </Text>
          )}
        </View>
      </View>

      {mockTests.length > 0 && (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Mock Test History</Text>
          {mockTests.slice(0, 5).map((test) => (
            <View
              key={test.id}
              style={[styles.mockRow, { borderTopColor: colors.border }]}
            >
              <View>
                <Text style={[styles.mockName, { color: colors.foreground }]}>{test.name}</Text>
                <Text style={[styles.mockDate, { color: colors.mutedForeground }]}>{test.date}</Text>
              </View>
              <View style={styles.mockRight}>
                <Text style={[styles.mockScore, { color: colors.foreground }]}>
                  {test.score}/{test.maxScore}
                </Text>
                <View
                  style={[
                    styles.accuracyBadge,
                    {
                      backgroundColor:
                        test.accuracy >= 80
                          ? colors.success + "20"
                          : test.accuracy >= 60
                          ? colors.warning + "20"
                          : colors.destructive + "20",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.accuracyText,
                      {
                        color:
                          test.accuracy >= 80
                            ? colors.success
                            : test.accuracy >= 60
                            ? colors.warning
                            : colors.destructive,
                      },
                    ]}
                  >
                    {test.accuracy}%
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <View style={styles.aiReviewHeader}>
          <Feather name="cpu" size={16} color={colors.primary} />
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>AI Weekly Review</Text>
        </View>
        <Text style={[styles.aiReviewText, { color: colors.mutedForeground }]}>
          {totalStudyHours >= 20
            ? "Outstanding week! You've put in serious hours. Keep the momentum and schedule a revision session this weekend to consolidate what you've learned."
            : totalStudyHours >= 10
            ? "Solid progress this week. You're building consistency — try to add one more study block daily to hit your weekly target of 20+ hours."
            : "A light week. Don't be discouraged — start with 1-2 hour sessions daily. Consistency beats intensity. Schedule tomorrow's first session now."}
        </Text>
        <View style={styles.aiTips}>
          {[
            "Review weak areas in subjects below 50%",
            "Schedule a mock test this weekend",
            "Maintain your morning study habit streak",
          ].map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <View style={[styles.tipDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.tipText, { color: colors.foreground }]}>{tip}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  pageTitle: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  statsRow: { flexDirection: "row", gap: 10 },
  miniStat: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
  },
  miniIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  miniValue: { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  miniLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  card: { padding: 16, borderWidth: 1, gap: 4 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  cardSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  heatLegend: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8, justifyContent: "flex-end" },
  heatLegendText: { fontSize: 10, fontFamily: "Inter_400Regular" },
  heatLegendBox: { width: 10, height: 10 },
  subjectProgressList: { gap: 12, marginTop: 8 },
  subjectProgressRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  subjectProgressLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  subjectDot: { width: 8, height: 8, borderRadius: 4 },
  subjectProgressName: { fontSize: 13, fontFamily: "Inter_500Medium" },
  subjectProgressRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  subjectProgressPct: { fontSize: 13, fontFamily: "Inter_700Bold", width: 34, textAlign: "right" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", paddingVertical: 8 },
  mockRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 8 },
  mockName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  mockDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  mockRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  mockScore: { fontSize: 15, fontFamily: "Inter_700Bold" },
  accuracyBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  accuracyText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  aiReviewHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  aiReviewText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21, marginTop: 4 },
  aiTips: { gap: 8, marginTop: 8 },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  tipDot: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  tipText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 19 },
});
