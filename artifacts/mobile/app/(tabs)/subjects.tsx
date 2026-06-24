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

const PALETTE = [
  "#6366f1", "#8b5cf6", "#3b82f6", "#10b981",
  "#f59e0b", "#ef4444", "#ec4899", "#14b8a6",
];

const CONFIDENCE_LABELS = ["", "Beginner", "Familiar", "Good", "Strong", "Expert"];

export default function SubjectsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { subjects, addSubject, deleteSubject } = useStudy();

  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [selectedColor, setSelectedColor] = useState(PALETTE[0]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const totalTopics = subjects.reduce((sum, s) => sum + s.totalTopics, 0);
  const completedTopics = subjects.reduce((sum, s) => sum + s.completedTopics, 0);
  const overallProgress = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

  function handleAdd() {
    if (!newName.trim()) return;
    addSubject(newName.trim(), selectedColor);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNewName("");
    setSelectedColor(PALETTE[0]);
    setShowAdd(false);
  }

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
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>Subjects</Text>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowAdd(true)}
          >
            <Feather name="plus" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.overviewCard,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <View style={styles.overviewRow}>
            <View>
              <Text style={[styles.overviewLabel, { color: colors.mutedForeground }]}>
                Overall Progress
              </Text>
              <Text style={[styles.overviewValue, { color: colors.foreground }]}>
                {completedTopics}/{totalTopics} topics
              </Text>
            </View>
            <Text style={[styles.overviewPercent, { color: colors.primary }]}>
              {Math.round(overallProgress)}%
            </Text>
          </View>
          <ProgressBar progress={overallProgress} color={colors.primary} height={8} />
          <View style={styles.overviewStats}>
            <Text style={[styles.overviewStat, { color: colors.mutedForeground }]}>
              {subjects.length} subjects
            </Text>
            <Text style={[styles.overviewStat, { color: colors.mutedForeground }]}>
              {subjects.reduce((sum, s) => sum + s.revisionCount, 0)} revisions done
            </Text>
          </View>
        </View>

        {subjects.length === 0 && (
          <View
            style={[
              styles.emptyState,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Feather name="book-open" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No subjects yet</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Add subjects to track your preparation
            </Text>
          </View>
        )}

        {subjects.map((subject) => {
          const progress =
            subject.totalTopics > 0
              ? (subject.completedTopics / subject.totalTopics) * 100
              : 0;
          return (
            <TouchableOpacity
              key={subject.id}
              style={[
                styles.subjectCard,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius, borderLeftColor: subject.color, borderLeftWidth: 4 },
              ]}
              onPress={() => router.push(`/subject/${subject.id}`)}
            >
              <View style={styles.subjectTop}>
                <View style={[styles.subjectIcon, { backgroundColor: subject.color + "20" }]}>
                  <Feather name="book" size={18} color={subject.color} />
                </View>
                <View style={styles.subjectInfo}>
                  <Text style={[styles.subjectName, { color: colors.foreground }]}>
                    {subject.name}
                  </Text>
                  <Text style={[styles.subjectMeta, { color: colors.mutedForeground }]}>
                    {subject.completedTopics}/{subject.totalTopics} topics
                    {" · "}
                    {CONFIDENCE_LABELS[subject.confidenceLevel]}
                  </Text>
                </View>
                <View style={styles.subjectRight}>
                  <Text style={[styles.subjectPercent, { color: subject.color }]}>
                    {Math.round(progress)}%
                  </Text>
                  <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                </View>
              </View>
              <ProgressBar
                progress={progress}
                color={subject.color}
                height={5}
                style={{ marginTop: 10 }}
              />
              {subject.weakAreas.length > 0 && (
                <View style={styles.weakRow}>
                  <Feather name="alert-circle" size={12} color={colors.warning} />
                  <Text style={[styles.weakText, { color: colors.warning }]}>
                    Weak: {subject.weakAreas.slice(0, 2).join(", ")}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setShowAdd(false)} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              paddingBottom: insets.bottom + 24,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Add Subject</Text>

          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 },
            ]}
            placeholder="Subject name (e.g. Mathematics, History)"
            placeholderTextColor={colors.mutedForeground}
            value={newName}
            onChangeText={setNewName}
            autoFocus
          />

          <Text style={[styles.colorLabel, { color: colors.mutedForeground }]}>Color</Text>
          <View style={styles.paletteRow}>
            {PALETTE.map((c) => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.colorCircle,
                  {
                    backgroundColor: c,
                    borderWidth: selectedColor === c ? 3 : 0,
                    borderColor: colors.foreground,
                  },
                ]}
                onPress={() => setSelectedColor(c)}
              />
            ))}
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: selectedColor, borderRadius: colors.radius }]}
            onPress={handleAdd}
          >
            <Text style={styles.saveBtnText}>Add Subject</Text>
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
  overviewCard: { padding: 16, borderWidth: 1, gap: 10 },
  overviewRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  overviewLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 4 },
  overviewValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  overviewPercent: { fontSize: 28, fontFamily: "Inter_700Bold" },
  overviewStats: { flexDirection: "row", gap: 16 },
  overviewStat: { fontSize: 12, fontFamily: "Inter_400Regular" },
  emptyState: { padding: 40, alignItems: "center", gap: 10, borderWidth: 1 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptyDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  subjectCard: { padding: 16, borderWidth: 1 },
  subjectTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  subjectIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  subjectInfo: { flex: 1 },
  subjectName: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  subjectMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  subjectRight: { flexDirection: "row", alignItems: "center", gap: 4 },
  subjectPercent: { fontSize: 18, fontFamily: "Inter_700Bold" },
  weakRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  weakText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  overlay: { flex: 1, backgroundColor: "#00000060" },
  sheet: { padding: 20, gap: 12 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 8 },
  sheetTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  input: { padding: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  colorLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  paletteRow: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  colorCircle: { width: 36, height: 36, borderRadius: 18 },
  saveBtn: { padding: 16, alignItems: "center", marginTop: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
});
