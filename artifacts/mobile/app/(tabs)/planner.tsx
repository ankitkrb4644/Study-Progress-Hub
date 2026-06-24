import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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

import { useStudy } from "@/context/StudyContext";
import { useColors } from "@/hooks/useColors";
import type { Task } from "@/types";

const TASK_TYPES = ["study", "revision", "practice", "mock", "other"] as const;
const TYPE_COLORS: Record<string, string> = {
  study: "#3b82f6",
  revision: "#10b981",
  practice: "#f59e0b",
  mock: "#8b5cf6",
  other: "#6b7280",
};
const TYPE_ICONS: Record<string, string> = {
  study: "book-open",
  revision: "refresh-cw",
  practice: "edit-3",
  mock: "clipboard",
  other: "circle",
};

function dateToStr(d: Date) {
  return d.toISOString().split("T")[0];
}

function formatDisplayDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export default function PlannerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { tasks, addTask, toggleTask, deleteTask } = useStudy();

  const [selectedDate, setSelectedDate] = useState(dateToStr(new Date()));
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<Task["type"]>("study");
  const [newDuration, setNewDuration] = useState("60");
  const [newSubject, setNewSubject] = useState("");
  const [newTime, setNewTime] = useState("09:00");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  function changeDate(delta: number) {
    const d = new Date(selectedDate + "T00:00:00");
    d.setDate(d.getDate() + delta);
    setSelectedDate(dateToStr(d));
  }

  const dayTasks = tasks.filter((t) => t.date === selectedDate);
  const grouped = TASK_TYPES.reduce(
    (acc, type) => {
      acc[type] = dayTasks.filter((t) => t.type === type);
      return acc;
    },
    {} as Record<string, Task[]>
  );

  function handleAddTask() {
    if (!newTitle.trim()) return;
    addTask({
      title: newTitle.trim(),
      type: newType,
      subjectName: newSubject.trim() || undefined,
      duration: parseInt(newDuration) || 60,
      completed: false,
      date: selectedDate,
      startTime: newTime,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNewTitle("");
    setNewType("study");
    setNewDuration("60");
    setNewSubject("");
    setNewTime("09:00");
    setShowAdd(false);
  }

  const completedCount = dayTasks.filter((t) => t.completed).length;
  const totalMinutes = dayTasks.reduce((sum, t) => sum + t.duration, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 12,
          paddingBottom: botPad + 100,
          paddingHorizontal: 16,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>Planner</Text>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowAdd(true)}
          >
            <Feather name="plus" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.dateNav,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <TouchableOpacity onPress={() => changeDate(-1)} style={styles.dateArrow}>
            <Feather name="chevron-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.dateCenter}>
            <Text style={[styles.dateBig, { color: colors.foreground }]}>
              {formatDisplayDate(selectedDate)}
            </Text>
            <Text style={[styles.dateSub, { color: colors.mutedForeground }]}>
              {completedCount}/{dayTasks.length} tasks · {Math.round(totalMinutes / 60 * 10) / 10}h planned
            </Text>
          </View>
          <TouchableOpacity onPress={() => changeDate(1)} style={styles.dateArrow}>
            <Feather name="chevron-right" size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        {dayTasks.length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Feather name="calendar" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No tasks</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Add tasks to plan your study day
            </Text>
          </View>
        )}

        {TASK_TYPES.map((type) => {
          const typeTasks = grouped[type];
          if (typeTasks.length === 0) return null;
          return (
            <View key={type}>
              <View style={styles.typeHeader}>
                <View
                  style={[styles.typeDot, { backgroundColor: TYPE_COLORS[type] }]}
                />
                <Text style={[styles.typeLabel, { color: colors.foreground }]}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
                <Text style={[styles.typeCount, { color: colors.mutedForeground }]}>
                  {typeTasks.filter((t) => t.completed).length}/{typeTasks.length}
                </Text>
              </View>
              <View style={styles.taskList}>
                {typeTasks.map((task) => (
                  <View
                    key={task.id}
                    style={[
                      styles.taskCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: task.completed
                          ? TYPE_COLORS[task.type] + "40"
                          : colors.border,
                        borderRadius: colors.radius,
                        borderLeftColor: TYPE_COLORS[task.type],
                        borderLeftWidth: 3,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      style={[
                        styles.checkBtn,
                        {
                          borderColor: task.completed ? TYPE_COLORS[task.type] : colors.border,
                          backgroundColor: task.completed ? TYPE_COLORS[task.type] : "transparent",
                        },
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        toggleTask(task.id);
                      }}
                    >
                      {task.completed && <Feather name="check" size={12} color="#fff" />}
                    </TouchableOpacity>
                    <View style={styles.taskBody}>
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
                        {task.startTime && `${task.startTime} · `}{task.duration}m
                        {task.subjectName ? ` · ${task.subjectName}` : ""}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync();
                        deleteTask(task.id);
                      }}
                      style={styles.deleteBtn}
                    >
                      <Feather name="trash-2" size={15} color={colors.mutedForeground} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="slide">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowAdd(false)}
        />
        <View
          style={[
            styles.modalSheet,
            {
              backgroundColor: colors.card,
              paddingBottom: insets.bottom + 24,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
            },
          ]}
        >
          <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add Task</Text>

          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 },
            ]}
            placeholder="Task title"
            placeholderTextColor={colors.mutedForeground}
            value={newTitle}
            onChangeText={setNewTitle}
          />

          <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {TASK_TYPES.map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setNewType(t)}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: newType === t ? TYPE_COLORS[t] + "20" : colors.muted,
                      borderColor: newType === t ? TYPE_COLORS[t] : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      { color: newType === t ? TYPE_COLORS[t] : colors.mutedForeground },
                    ]}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <View style={styles.inputRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Duration (min)</Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 },
                ]}
                placeholder="60"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="numeric"
                value={newDuration}
                onChangeText={setNewDuration}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Start time</Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 },
                ]}
                placeholder="09:00"
                placeholderTextColor={colors.mutedForeground}
                value={newTime}
                onChangeText={setNewTime}
              />
            </View>
          </View>

          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 },
            ]}
            placeholder="Subject (optional)"
            placeholderTextColor={colors.mutedForeground}
            value={newSubject}
            onChangeText={setNewSubject}
          />

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={handleAddTask}
          >
            <Text style={styles.saveBtnText}>Add Task</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pageTitle: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  dateNav: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
  },
  dateArrow: { padding: 6 },
  dateCenter: { flex: 1, alignItems: "center", gap: 4 },
  dateBig: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  dateSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  emptyState: {
    padding: 40,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
  },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptyDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  typeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  typeDot: { width: 8, height: 8, borderRadius: 4 },
  typeLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  typeCount: { fontSize: 13, fontFamily: "Inter_500Medium" },
  taskList: { gap: 8, marginBottom: 8 },
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    gap: 12,
  },
  checkBtn: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  taskBody: { flex: 1 },
  taskTitle: { fontSize: 14, fontFamily: "Inter_500Medium" },
  taskMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  deleteBtn: { padding: 4 },
  modalOverlay: { flex: 1, backgroundColor: "#00000060" },
  modalSheet: {
    padding: 20,
    gap: 12,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 8,
  },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 4 },
  input: {
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  inputLabel: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 6 },
  inputRow: { flexDirection: "row", gap: 12 },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  typeChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  saveBtn: { padding: 16, alignItems: "center", marginTop: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
});
