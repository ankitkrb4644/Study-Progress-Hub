import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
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
import type { Topic } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  pending: "#6b7280",
  "in-progress": "#f59e0b",
  completed: "#10b981",
  revision: "#6366f1",
};

const STATUS_ORDER = ["pending", "in-progress", "completed", "revision"] as const;

const CONFIDENCE_LABELS = ["", "Beginner", "Familiar", "Good", "Strong", "Expert"];

export default function SubjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { subjects, addTopic, updateTopic, deleteTopic, updateSubject } = useStudy();

  const subject = subjects.find((s) => s.id === id);
  const [showAdd, setShowAdd] = useState(false);
  const [newTopicName, setNewTopicName] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  if (!subject) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>Subject not found</Text>
      </View>
    );
  }

  const progress =
    subject.totalTopics > 0
      ? (subject.completedTopics / subject.totalTopics) * 100
      : 0;

  function cycleStatus(topic: Topic) {
    const current = STATUS_ORDER.indexOf(topic.status as typeof STATUS_ORDER[number]);
    const next = STATUS_ORDER[(current + 1) % STATUS_ORDER.length];
    updateTopic(subject!.id, topic.id, { status: next });
    Haptics.selectionAsync();
  }

  function handleAddTopic() {
    if (!newTopicName.trim()) return;
    addTopic(subject!.id, newTopicName.trim());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNewTopicName("");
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
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <View style={[styles.subjectBadge, { backgroundColor: subject.color + "20" }]}>
            <View style={[styles.colorDot, { backgroundColor: subject.color }]} />
            <Text style={[styles.subjectName, { color: subject.color }]}>{subject.name}</Text>
          </View>
        </View>

        <View
          style={[
            styles.progressCard,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <View style={styles.progressTop}>
            <View>
              <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>Completion</Text>
              <Text style={[styles.progressValue, { color: colors.foreground }]}>
                {subject.completedTopics}/{subject.totalTopics} topics
              </Text>
            </View>
            <Text style={[styles.progressPct, { color: subject.color }]}>
              {Math.round(progress)}%
            </Text>
          </View>
          <ProgressBar progress={progress} color={subject.color} height={8} />

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Confidence</Text>
              <View style={styles.confidenceStars}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => updateSubject(subject.id, { confidenceLevel: i })}
                  >
                    <Feather
                      name="star"
                      size={16}
                      color={i <= subject.confidenceLevel ? subject.color : colors.border}
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={[styles.confidenceLabel, { color: subject.color }]}>
                {CONFIDENCE_LABELS[subject.confidenceLevel]}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Revisions</Text>
              <View style={styles.revisionRow}>
                <TouchableOpacity
                  onPress={() =>
                    updateSubject(subject.id, { revisionCount: Math.max(0, subject.revisionCount - 1) })
                  }
                  style={[styles.revBtn, { backgroundColor: colors.muted, borderRadius: 6 }]}
                >
                  <Feather name="minus" size={14} color={colors.foreground} />
                </TouchableOpacity>
                <Text style={[styles.revisionCount, { color: colors.foreground }]}>
                  {subject.revisionCount}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    updateSubject(subject.id, { revisionCount: subject.revisionCount + 1 })
                  }
                  style={[styles.revBtn, { backgroundColor: colors.muted, borderRadius: 6 }]}
                >
                  <Feather name="plus" size={14} color={colors.foreground} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {subject.weakAreas.length > 0 && (
            <View style={styles.weakRow}>
              <Feather name="alert-triangle" size={14} color={colors.warning} />
              <Text style={[styles.weakText, { color: colors.warning }]}>
                Weak areas: {subject.weakAreas.join(", ")}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.topicsHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Topics ({subject.topics.length})
          </Text>
          <TouchableOpacity
            onPress={() => setShowAdd(true)}
            style={[styles.addBtn, { backgroundColor: subject.color }]}
          >
            <Feather name="plus" size={16} color="#fff" />
            <Text style={styles.addBtnText}>Add Topic</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.legendRow}>
          {STATUS_ORDER.map((s) => (
            <View key={s} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: STATUS_COLORS[s] }]} />
              <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>
                {s === "in-progress" ? "In Progress" : s.charAt(0).toUpperCase() + s.slice(1)}
              </Text>
            </View>
          ))}
        </View>

        {subject.topics.length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Feather name="list" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No topics yet. Add your first topic to get started.
            </Text>
          </View>
        )}

        {subject.topics.map((topic) => (
          <TouchableOpacity
            key={topic.id}
            style={[
              styles.topicCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
                borderLeftColor: STATUS_COLORS[topic.status],
                borderLeftWidth: 3,
              },
            ]}
            onPress={() => cycleStatus(topic)}
          >
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: STATUS_COLORS[topic.status] + "20" },
              ]}
            >
              <Feather
                name={
                  topic.status === "completed"
                    ? "check-circle"
                    : topic.status === "in-progress"
                    ? "loader"
                    : topic.status === "revision"
                    ? "refresh-cw"
                    : "circle"
                }
                size={16}
                color={STATUS_COLORS[topic.status]}
              />
            </View>
            <View style={styles.topicInfo}>
              <Text style={[styles.topicName, { color: colors.foreground }]}>{topic.name}</Text>
              <Text style={[styles.topicStatus, { color: STATUS_COLORS[topic.status] }]}>
                {topic.status === "in-progress" ? "In Progress" : topic.status.charAt(0).toUpperCase() + topic.status.slice(1)}
                {" · tap to change"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                deleteTopic(subject.id, topic.id);
              }}
              style={styles.delBtn}
            >
              <Feather name="trash-2" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setShowAdd(false)} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, paddingBottom: insets.bottom + 24, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Add Topic</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderRadius: 10 }]}
            placeholder="Topic name (e.g. Integration, World War II)"
            placeholderTextColor={colors.mutedForeground}
            value={newTopicName}
            onChangeText={setNewTopicName}
            autoFocus
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: subject.color, borderRadius: colors.radius }]}
            onPress={handleAddTopic}
          >
            <Text style={styles.saveBtnText}>Add Topic</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  backBtn: { padding: 4 },
  subjectBadge: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  subjectName: { fontSize: 16, fontFamily: "Inter_700Bold" },
  progressCard: { padding: 16, borderWidth: 1, gap: 12 },
  progressTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  progressLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 4 },
  progressValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  progressPct: { fontSize: 32, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  infoRow: { flexDirection: "row", gap: 20 },
  infoItem: { flex: 1, gap: 6 },
  infoLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  confidenceStars: { flexDirection: "row", gap: 4 },
  confidenceLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  revisionRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  revBtn: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
  revisionCount: { fontSize: 20, fontFamily: "Inter_700Bold" },
  weakRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  weakText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  topicsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  addBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  legendRow: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 6, height: 6, borderRadius: 3 },
  legendLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  emptyState: { padding: 32, alignItems: "center", gap: 10, borderWidth: 1 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  topicCard: { flexDirection: "row", alignItems: "center", padding: 14, borderWidth: 1, gap: 12 },
  statusBadge: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  topicInfo: { flex: 1 },
  topicName: { fontSize: 15, fontFamily: "Inter_500Medium" },
  topicStatus: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  delBtn: { padding: 6 },
  overlay: { flex: 1, backgroundColor: "#00000060" },
  sheet: { padding: 20, gap: 14 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 8 },
  sheetTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  input: { padding: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  saveBtn: { padding: 16, alignItems: "center" },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
});
