import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatCard } from "@/components/ui/StatCard";
import { useStudy } from "@/context/StudyContext";
import { useColors } from "@/hooks/useColors";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

function computeScore(
  studyMinutes: number,
  tasksCompleted: number,
  totalTasks: number,
  habitsCompleted: number,
  totalHabits: number
): number {
  const studyScore = Math.min((studyMinutes / 240) * 40, 40);
  const taskScore = totalTasks > 0 ? (tasksCompleted / totalTasks) * 30 : 0;
  const habitScore = totalHabits > 0 ? (habitsCompleted / totalHabits) * 30 : 0;
  return Math.round(studyScore + taskScore + habitScore);
}

function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
  const colors = useColors();
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const color = score >= 80 ? colors.success : score >= 60 ? colors.warning : colors.destructive;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 8,
          borderColor: colors.muted,
          alignItems: "center",
          justifyContent: "center",
          position: "absolute",
        }}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 8,
          borderColor: color,
          borderTopColor: progress > 0 ? color : "transparent",
          borderRightColor: progress > circumference * 0.25 ? color : "transparent",
          borderBottomColor: progress > circumference * 0.5 ? color : "transparent",
          borderLeftColor: progress > circumference * 0.75 ? color : "transparent",
          position: "absolute",
          transform: [{ rotate: "-90deg" }],
        }}
      />
      <View style={{ alignItems: "center" }}>
        <Text style={{ fontSize: 32, fontFamily: "Inter_700Bold", color: colors.foreground, letterSpacing: -1 }}>
          {score}
        </Text>
        <Text style={{ fontSize: 11, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>
          / 100
        </Text>
      </View>
    </View>
  );
}

const TASK_TYPE_COLORS: Record<string, string> = {
  study: "#3b82f6",
  revision: "#10b981",
  practice: "#f59e0b",
  mock: "#8b5cf6",
  other: "#6b7280",
};

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getTodayStats, getTodayTasks, habits, toggleTask, toggleHabit } = useStudy();
  const todayStats = getTodayStats();
  const todayTasks = getTodayTasks();
  const totalTasks = todayTasks.length;
  const completedTasks = todayTasks.filter((t) => t.completed).length;
  const today = todayStr();
  const completedHabits = habits.filter((h) => h.completedDates.includes(today)).length;

  const score = computeScore(
    todayStats.studyMinutes,
    completedTasks,
    totalTasks,
    completedHabits,
    habits.length
  );

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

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
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {getGreeting()}
          </Text>
          <Text style={[styles.date, { color: colors.foreground }]}>
            {formatDate(new Date())}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push("/ai-coach")}
          style={[styles.aiBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="cpu" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.scoreCard,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <LinearGradient
          colors={[colors.primary + "18", "transparent"]}
          style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
        />
        <View style={styles.scoreLeft}>
          <Text style={[styles.scoreTitle, { color: colors.foreground }]}>
            AI Productivity Score
          </Text>
          <Text style={[styles.scoreDesc, { color: colors.mutedForeground }]}>
            {score >= 80
              ? "Excellent focus today! Keep it up."
              : score >= 60
              ? "Good progress. Push a bit harder."
              : "Start a study session to boost your score."}
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/ai-coach")}
            style={[styles.coachBtn, { backgroundColor: colors.primary + "20" }]}
          >
            <Feather name="message-circle" size={12} color={colors.primary} />
            <Text style={[styles.coachBtnText, { color: colors.primary }]}>Ask AI Coach</Text>
          </TouchableOpacity>
        </View>
        <ScoreRing score={score} size={110} />
      </View>

      <View style={styles.statsRow}>
        <StatCard
          icon="clock"
          value={`${Math.round(todayStats.studyMinutes / 60 * 10) / 10}h`}
          label="Studied"
          iconColor={colors.study}
        />
        <StatCard
          icon="check-square"
          value={`${completedTasks}/${totalTasks}`}
          label="Tasks"
          iconColor={colors.success}
        />
        <StatCard
          icon="zap"
          value={`${completedHabits}/${habits.length}`}
          label="Habits"
          iconColor={colors.warning}
        />
      </View>

      <View
        style={[
          styles.section,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Tasks</Text>
          <Text style={[styles.sectionCount, { color: colors.mutedForeground }]}>
            {completedTasks}/{totalTasks}
          </Text>
        </View>
        <ProgressBar
          progress={totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}
          color={colors.success}
          style={{ marginBottom: 12 }}
        />
        {todayTasks.slice(0, 5).map((task) => (
          <TouchableOpacity
            key={task.id}
            style={styles.taskRow}
            onPress={() => {
              Haptics.selectionAsync();
              toggleTask(task.id);
            }}
          >
            <View
              style={[
                styles.taskCheck,
                {
                  borderColor: task.completed
                    ? TASK_TYPE_COLORS[task.type]
                    : colors.border,
                  backgroundColor: task.completed
                    ? TASK_TYPE_COLORS[task.type]
                    : "transparent",
                },
              ]}
            >
              {task.completed && <Feather name="check" size={10} color="#fff" />}
            </View>
            <View style={styles.taskInfo}>
              <Text
                style={[
                  styles.taskTitle,
                  {
                    color: task.completed ? colors.mutedForeground : colors.foreground,
                    textDecorationLine: task.completed ? "line-through" : "none",
                  },
                ]}
              >
                {task.title}
              </Text>
              <Text style={[styles.taskMeta, { color: colors.mutedForeground }]}>
                {task.duration}m
                {task.subjectName ? ` · ${task.subjectName}` : ""}
              </Text>
            </View>
            <View
              style={[
                styles.taskTypeBadge,
                { backgroundColor: TASK_TYPE_COLORS[task.type] + "20" },
              ]}
            >
              <Text
                style={[styles.taskTypeText, { color: TASK_TYPE_COLORS[task.type] }]}
              >
                {task.type}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
        {todayTasks.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="calendar" size={24} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No tasks planned for today
            </Text>
          </View>
        )}
      </View>

      <View
        style={[
          styles.section,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Habits</Text>
          <Text style={[styles.sectionCount, { color: colors.mutedForeground }]}>
            {completedHabits}/{habits.length}
          </Text>
        </View>
        <View style={styles.habitsGrid}>
          {habits.map((habit) => {
            const done = habit.completedDates.includes(today);
            return (
              <TouchableOpacity
                key={habit.id}
                style={[
                  styles.habitChip,
                  {
                    backgroundColor: done ? habit.color + "20" : colors.muted,
                    borderColor: done ? habit.color : colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
                onPress={() => {
                  Haptics.selectionAsync();
                  toggleHabit(habit.id);
                }}
              >
                <Feather
                  name={habit.icon as keyof typeof Feather.glyphMap}
                  size={16}
                  color={done ? habit.color : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.habitName,
                    { color: done ? habit.color : colors.mutedForeground },
                  ]}
                  numberOfLines={1}
                >
                  {habit.name}
                </Text>
                {habit.streak > 0 && (
                  <View style={[styles.streakBadge, { backgroundColor: habit.color + "30" }]}>
                    <Text style={[styles.streakText, { color: habit.color }]}>
                      {habit.streak}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: { fontSize: 14, fontFamily: "Inter_400Regular" },
  date: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  aiBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreCard: {
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    overflow: "hidden",
  },
  scoreLeft: { flex: 1, paddingRight: 16, gap: 8 },
  scoreTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  scoreDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  coachBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  coachBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  statsRow: { flexDirection: "row", gap: 10 },
  section: { padding: 16, borderWidth: 1, gap: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  sectionCount: { fontSize: 13, fontFamily: "Inter_500Medium" },
  taskRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 4 },
  taskCheck: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 14, fontFamily: "Inter_500Medium" },
  taskMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  taskTypeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  taskTypeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  emptyState: { alignItems: "center", gap: 8, paddingVertical: 16 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  habitsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  habitChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  habitName: { fontSize: 13, fontFamily: "Inter_500Medium" },
  streakBadge: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  streakText: { fontSize: 11, fontFamily: "Inter_700Bold" },
});
