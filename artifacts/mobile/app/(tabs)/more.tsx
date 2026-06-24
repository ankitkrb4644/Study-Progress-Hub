import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { useStudy } from "@/context/StudyContext";
import { useColors } from "@/hooks/useColors";

const HABIT_ICONS = ["sun", "activity", "book", "shield", "droplet", "moon", "heart", "coffee"];
const HABIT_COLORS = ["#f59e0b", "#10b981", "#6366f1", "#ef4444", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6"];
const GOAL_TYPES = ["daily", "weekly", "monthly", "yearly"] as const;
const GOAL_PRIORITIES = ["high", "medium", "low"] as const;

const PRIORITY_COLORS: Record<string, string> = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#10b981",
};

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { habits, addHabit, toggleHabit, deleteHabit, goals, addGoal, deleteGoal, addMockTest, mockTests } =
    useStudy();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const today = new Date().toISOString().split("T")[0];

  const [showAddHabit, setShowAddHabit] = useState(false);
  const [habitName, setHabitName] = useState("");
  const [habitIcon, setHabitIcon] = useState(HABIT_ICONS[0]);
  const [habitColor, setHabitColor] = useState(HABIT_COLORS[0]);

  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalType, setGoalType] = useState<typeof GOAL_TYPES[number]>("weekly");
  const [goalPriority, setGoalPriority] = useState<typeof GOAL_PRIORITIES[number]>("medium");
  const [goalDeadline, setGoalDeadline] = useState("");

  const [showAddMock, setShowAddMock] = useState(false);
  const [mockName, setMockName] = useState("");
  const [mockScore, setMockScore] = useState("");
  const [mockMax, setMockMax] = useState("100");
  const [mockTime, setMockTime] = useState("180");

  function handleAddHabit() {
    if (!habitName.trim()) return;
    addHabit(habitName.trim(), habitIcon, habitColor);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setHabitName("");
    setShowAddHabit(false);
  }

  function handleAddGoal() {
    if (!goalTitle.trim()) return;
    addGoal({
      title: goalTitle.trim(),
      priority: goalPriority,
      deadline: goalDeadline || "2025-12-31",
      progress: 0,
      type: goalType,
      milestones: [],
      completedMilestones: 0,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setGoalTitle("");
    setShowAddGoal(false);
  }

  function handleAddMock() {
    if (!mockName.trim() || !mockScore) return;
    const score = parseInt(mockScore);
    const max = parseInt(mockMax) || 100;
    addMockTest({
      name: mockName.trim(),
      score,
      maxScore: max,
      accuracy: Math.round((score / max) * 100),
      date: today,
      timeTaken: parseInt(mockTime) || 180,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setMockName("");
    setMockScore("");
    setShowAddMock(false);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 12,
          paddingBottom: botPad + 100,
          paddingHorizontal: 16,
          gap: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>More</Text>

        <TouchableOpacity
          style={[styles.aiCard, { borderRadius: colors.radius, overflow: "hidden" }]}
          onPress={() => router.push("/ai-coach")}
        >
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.primary }]} />
          <View style={styles.aiCardContent}>
            <View style={[styles.aiIconWrap, { backgroundColor: "#ffffff20" }]}>
              <Feather name="cpu" size={28} color="#fff" />
            </View>
            <View style={styles.aiText}>
              <Text style={styles.aiCardTitle}>AI Study Coach</Text>
              <Text style={styles.aiCardDesc}>Get personalized advice, schedule help, and insights</Text>
            </View>
            <Feather name="arrow-right" size={20} color="#fff" />
          </View>
        </TouchableOpacity>

        <View>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Habits</Text>
            <TouchableOpacity
              onPress={() => setShowAddHabit(true)}
              style={[styles.addSmall, { backgroundColor: colors.primary }]}
            >
              <Feather name="plus" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.habitsGrid}>
            {habits.map((h) => {
              const done = h.completedDates.includes(today);
              return (
                <TouchableOpacity
                  key={h.id}
                  style={[
                    styles.habitCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: done ? h.color : colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    toggleHabit(h.id);
                  }}
                  onLongPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    deleteHabit(h.id);
                  }}
                >
                  <View
                    style={[
                      styles.habitIconWrap,
                      { backgroundColor: done ? h.color + "30" : colors.muted },
                    ]}
                  >
                    <Feather
                      name={h.icon as keyof typeof Feather.glyphMap}
                      size={20}
                      color={done ? h.color : colors.mutedForeground}
                    />
                  </View>
                  <Text
                    style={[
                      styles.habitCardName,
                      { color: done ? colors.foreground : colors.mutedForeground },
                    ]}
                    numberOfLines={1}
                  >
                    {h.name}
                  </Text>
                  <View style={styles.habitStreak}>
                    <Feather name="zap" size={11} color={h.color} />
                    <Text style={[styles.habitStreakNum, { color: h.color }]}>{h.streak}</Text>
                  </View>
                  {done && (
                    <View style={[styles.doneCheck, { backgroundColor: h.color }]}>
                      <Feather name="check" size={10} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={[
                styles.habitCardAdd,
                { borderColor: colors.border, borderRadius: colors.radius, backgroundColor: colors.card },
              ]}
              onPress={() => setShowAddHabit(true)}
            >
              <Feather name="plus" size={20} color={colors.mutedForeground} />
              <Text style={[styles.habitCardName, { color: colors.mutedForeground }]}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Goals</Text>
            <TouchableOpacity
              onPress={() => setShowAddGoal(true)}
              style={[styles.addSmall, { backgroundColor: colors.primary }]}
            >
              <Feather name="plus" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.goalList}>
            {goals.map((g) => (
              <View
                key={g.id}
                style={[
                  styles.goalCard,
                  { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
                ]}
              >
                <View style={styles.goalTop}>
                  <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[g.priority] }]} />
                  <Text style={[styles.goalTitle, { color: colors.foreground }]} numberOfLines={1}>
                    {g.title}
                  </Text>
                  <Text style={[styles.goalPct, { color: colors.primary }]}>{g.progress}%</Text>
                  <TouchableOpacity onPress={() => deleteGoal(g.id)}>
                    <Feather name="x" size={14} color={colors.mutedForeground} />
                  </TouchableOpacity>
                </View>
                <ProgressBar
                  progress={g.progress}
                  color={PRIORITY_COLORS[g.priority]}
                  height={4}
                />
                <View style={styles.goalMeta}>
                  <Text style={[styles.goalMetaText, { color: colors.mutedForeground }]}>
                    {g.type} · Due {g.deadline}
                  </Text>
                </View>
              </View>
            ))}
            {goals.length === 0 && (
              <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Feather name="target" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No goals set. Add your first goal!
                </Text>
              </View>
            )}
          </View>
        </View>

        <View>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Mock Tests</Text>
            <TouchableOpacity
              onPress={() => setShowAddMock(true)}
              style={[styles.addSmall, { backgroundColor: colors.primary }]}
            >
              <Feather name="plus" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.goalList}>
            {mockTests.slice(0, 4).map((m) => (
              <View
                key={m.id}
                style={[
                  styles.mockCard,
                  { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
                ]}
              >
                <View>
                  <Text style={[styles.mockName, { color: colors.foreground }]}>{m.name}</Text>
                  <Text style={[styles.mockDate, { color: colors.mutedForeground }]}>
                    {m.date} · {m.timeTaken} min
                  </Text>
                </View>
                <View style={styles.mockStats}>
                  <Text style={[styles.mockScoreText, { color: colors.foreground }]}>
                    {m.score}/{m.maxScore}
                  </Text>
                  <View
                    style={[
                      styles.accuracyBadge,
                      {
                        backgroundColor:
                          m.accuracy >= 80
                            ? colors.success + "20"
                            : m.accuracy >= 60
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
                            m.accuracy >= 80
                              ? colors.success
                              : m.accuracy >= 60
                              ? colors.warning
                              : colors.destructive,
                        },
                      ]}
                    >
                      {m.accuracy}%
                    </Text>
                  </View>
                </View>
              </View>
            ))}
            {mockTests.length === 0 && (
              <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Feather name="clipboard" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No mock tests recorded yet
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <Modal visible={showAddHabit} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setShowAddHabit(false)} />
        <View style={[styles.sheet, { backgroundColor: colors.card, paddingBottom: insets.bottom + 24, borderTopLeftRadius: 24, borderTopRightRadius: 24 }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Add Habit</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 }]}
            placeholder="Habit name"
            placeholderTextColor={colors.mutedForeground}
            value={habitName}
            onChangeText={setHabitName}
            autoFocus
          />
          <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Icon</Text>
          <View style={styles.iconRow}>
            {HABIT_ICONS.map((ic) => (
              <TouchableOpacity
                key={ic}
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: habitIcon === ic ? habitColor + "30" : colors.muted,
                    borderColor: habitIcon === ic ? habitColor : colors.border,
                    borderRadius: 10,
                  },
                ]}
                onPress={() => setHabitIcon(ic)}
              >
                <Feather name={ic as keyof typeof Feather.glyphMap} size={18} color={habitIcon === ic ? habitColor : colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Color</Text>
          <View style={styles.colorRow}>
            {HABIT_COLORS.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.colorDot, { backgroundColor: c, borderWidth: habitColor === c ? 3 : 0, borderColor: colors.foreground }]}
                onPress={() => setHabitColor(c)}
              />
            ))}
          </View>
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: habitColor, borderRadius: colors.radius }]}
            onPress={handleAddHabit}
          >
            <Text style={styles.saveBtnText}>Add Habit</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal visible={showAddGoal} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setShowAddGoal(false)} />
        <View style={[styles.sheet, { backgroundColor: colors.card, paddingBottom: insets.bottom + 24, borderTopLeftRadius: 24, borderTopRightRadius: 24 }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Add Goal</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 }]}
            placeholder="Goal title"
            placeholderTextColor={colors.mutedForeground}
            value={goalTitle}
            onChangeText={setGoalTitle}
            autoFocus
          />
          <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Type</Text>
          <View style={styles.chipRow}>
            {GOAL_TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.chip, { backgroundColor: goalType === t ? colors.primary : colors.muted, borderColor: goalType === t ? colors.primary : colors.border }]}
                onPress={() => setGoalType(t)}
              >
                <Text style={[styles.chipText, { color: goalType === t ? "#fff" : colors.mutedForeground }]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Priority</Text>
          <View style={styles.chipRow}>
            {GOAL_PRIORITIES.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.chip, { backgroundColor: goalPriority === p ? PRIORITY_COLORS[p] + "30" : colors.muted, borderColor: goalPriority === p ? PRIORITY_COLORS[p] : colors.border }]}
                onPress={() => setGoalPriority(p)}
              >
                <Text style={[styles.chipText, { color: goalPriority === p ? PRIORITY_COLORS[p] : colors.mutedForeground }]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 }]}
            placeholder="Deadline (YYYY-MM-DD)"
            placeholderTextColor={colors.mutedForeground}
            value={goalDeadline}
            onChangeText={setGoalDeadline}
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: PRIORITY_COLORS[goalPriority], borderRadius: colors.radius }]}
            onPress={handleAddGoal}
          >
            <Text style={styles.saveBtnText}>Add Goal</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal visible={showAddMock} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setShowAddMock(false)} />
        <View style={[styles.sheet, { backgroundColor: colors.card, paddingBottom: insets.bottom + 24, borderTopLeftRadius: 24, borderTopRightRadius: 24 }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Add Mock Test</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 }]}
            placeholder="Test name"
            placeholderTextColor={colors.mutedForeground}
            value={mockName}
            onChangeText={setMockName}
            autoFocus
          />
          <View style={styles.inputRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Score</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 }]}
                placeholder="72"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="numeric"
                value={mockScore}
                onChangeText={setMockScore}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Max</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 }]}
                placeholder="100"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="numeric"
                value={mockMax}
                onChangeText={setMockMax}
              />
            </View>
          </View>
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={handleAddMock}
          >
            <Text style={styles.saveBtnText}>Save Test</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  aiCard: { overflow: "hidden" },
  aiCardContent: { flexDirection: "row", alignItems: "center", gap: 14, padding: 20 },
  aiIconWrap: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  aiText: { flex: 1, gap: 4 },
  aiCardTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  aiCardDesc: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#ffffff99" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  addSmall: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  habitsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  habitCard: { width: "47%", padding: 14, borderWidth: 1, gap: 6, alignItems: "center" },
  habitCardAdd: { width: "47%", padding: 14, borderWidth: 1, borderStyle: "dashed", gap: 6, alignItems: "center", justifyContent: "center" },
  habitIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  habitCardName: { fontSize: 13, fontFamily: "Inter_500Medium", textAlign: "center" },
  habitStreak: { flexDirection: "row", alignItems: "center", gap: 3 },
  habitStreakNum: { fontSize: 13, fontFamily: "Inter_700Bold" },
  doneCheck: { position: "absolute", top: 8, right: 8, width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  goalList: { gap: 10 },
  goalCard: { padding: 14, borderWidth: 1, gap: 8 },
  goalTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
  goalTitle: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  goalPct: { fontSize: 14, fontFamily: "Inter_700Bold" },
  goalMeta: { flexDirection: "row" },
  goalMetaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  emptyState: { padding: 24, alignItems: "center", gap: 8, borderWidth: 1 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  mockCard: { padding: 14, borderWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  mockName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  mockDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  mockStats: { flexDirection: "row", alignItems: "center", gap: 10 },
  mockScoreText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  accuracyBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  accuracyText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  overlay: { flex: 1, backgroundColor: "#00000060" },
  sheet: { padding: 20, gap: 12 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 8 },
  sheetTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  input: { padding: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  inputLabel: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 6 },
  inputRow: { flexDirection: "row", gap: 12 },
  iconRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  colorRow: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  chipRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  saveBtn: { padding: 16, alignItems: "center", marginTop: 4 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
});
