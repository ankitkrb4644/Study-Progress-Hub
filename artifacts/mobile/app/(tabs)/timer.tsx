import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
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
import { useTimer, type TimerMode } from "@/context/TimerContext";
import { useColors } from "@/hooks/useColors";

const MODES: { label: string; value: TimerMode; desc: string }[] = [
  { label: "25 min", value: "25", desc: "Pomodoro" },
  { label: "50 min", value: "50", desc: "Deep Work" },
  { label: "90 min", value: "90", desc: "Flow State" },
];

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function TimerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const timer = useTimer();
  const { sessions, addSession, subjects } = useStudy();

  const [showSave, setShowSave] = useState(false);
  const [sessionTopic, setSessionTopic] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const modeSeconds = { "25": 1500, "50": 3000, "90": 5400 }[timer.mode];
  const progress = modeSeconds > 0 ? 1 - timer.timeLeft / modeSeconds : 0;
  const circumference = 2 * Math.PI * 110;
  const strokeDashoffset = circumference * (1 - progress);

  useEffect(() => {
    if (timer.timerState === "completed") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowSave(true);
    }
  }, [timer.timerState]);

  function handleSaveSession() {
    const modeMin = parseInt(timer.mode);
    addSession({
      subjectId: selectedSubject || undefined,
      subjectName: subjects.find((s) => s.id === selectedSubject)?.name,
      topicName: sessionTopic || "General Study",
      duration: modeMin,
      sessionType: timer.mode === "25" ? "pomodoro" : timer.mode === "50" ? "deep-work" : "deep-work",
      date: new Date().toISOString().split("T")[0],
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSessionTopic("");
    setSelectedSubject("");
    setShowSave(false);
    timer.resetTimer();
  }

  const recentSessions = sessions.slice(0, 5);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 12,
          paddingBottom: botPad + 100,
          paddingHorizontal: 20,
          gap: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Focus Timer</Text>

        <View style={styles.modeRow}>
          {MODES.map((m) => (
            <TouchableOpacity
              key={m.value}
              style={[
                styles.modeBtn,
                {
                  backgroundColor:
                    timer.mode === m.value ? colors.primary : colors.card,
                  borderColor:
                    timer.mode === m.value ? colors.primary : colors.border,
                  borderRadius: colors.radius,
                },
              ]}
              onPress={() => timer.setMode(m.value)}
            >
              <Text
                style={[
                  styles.modeLabel,
                  {
                    color:
                      timer.mode === m.value ? "#fff" : colors.foreground,
                  },
                ]}
              >
                {m.label}
              </Text>
              <Text
                style={[
                  styles.modeDesc,
                  {
                    color:
                      timer.mode === m.value ? "#ffffff99" : colors.mutedForeground,
                  },
                ]}
              >
                {m.desc}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.timerWrapper}>
          <LinearGradient
            colors={[colors.primary + "10", colors.accent + "05"]}
            style={[styles.timerGlow, { borderRadius: 200 }]}
          />
          <View
            style={[
              styles.timerCircle,
              { borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.timerInner,
                {
                  borderColor:
                    timer.timerState === "running" ? colors.primary : colors.muted,
                  borderTopColor:
                    timer.timerState === "running" ? colors.accent : colors.muted,
                },
              ]}
            />
            <View style={styles.timerContent}>
              <Text style={[styles.timerDisplay, { color: colors.foreground }]}>
                {formatTime(timer.timeLeft)}
              </Text>
              <Text style={[styles.timerStatus, { color: colors.mutedForeground }]}>
                {timer.timerState === "idle"
                  ? "Ready"
                  : timer.timerState === "running"
                  ? "Focusing..."
                  : timer.timerState === "paused"
                  ? "Paused"
                  : "Session complete!"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.controlRow}>
          <TouchableOpacity
            style={[styles.secondaryBtn, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
            onPress={timer.resetTimer}
          >
            <Feather name="rotate-ccw" size={20} color={colors.foreground} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.primary, borderRadius: 40 }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              if (timer.timerState === "running") {
                timer.pauseTimer();
              } else {
                timer.startTimer();
              }
            }}
          >
            <Feather
              name={timer.timerState === "running" ? "pause" : "play"}
              size={28}
              color="#fff"
            />
          </TouchableOpacity>

          <View
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Text style={[styles.pomodoroCount, { color: colors.foreground }]}>
              {timer.completedPomodoros}
            </Text>
            <Text style={[styles.pomodoroLabel, { color: colors.mutedForeground }]}>done</Text>
          </View>
        </View>

        <View
          style={[
            styles.sectionCard,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Recent Sessions
          </Text>
          {recentSessions.length === 0 && (
            <View style={styles.emptyRow}>
              <Feather name="clock" size={20} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No sessions yet — start a timer!
              </Text>
            </View>
          )}
          {recentSessions.map((s) => (
            <View
              key={s.id}
              style={[styles.sessionRow, { borderTopColor: colors.border }]}
            >
              <View
                style={[
                  styles.sessionIcon,
                  { backgroundColor: colors.primary + "20" },
                ]}
              >
                <Feather name="clock" size={14} color={colors.primary} />
              </View>
              <View style={styles.sessionInfo}>
                <Text style={[styles.sessionTopic, { color: colors.foreground }]}>
                  {s.topicName}
                </Text>
                <Text style={[styles.sessionMeta, { color: colors.mutedForeground }]}>
                  {s.duration} min
                  {s.subjectName ? ` · ${s.subjectName}` : ""}
                  {" · "}
                  {s.date}
                </Text>
              </View>
              <View
                style={[
                  styles.sessionBadge,
                  { backgroundColor: colors.success + "20" },
                ]}
              >
                <Text style={[styles.sessionBadgeText, { color: colors.success }]}>
                  {s.sessionType}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={showSave} transparent animationType="fade">
        <Pressable style={styles.overlay} onPress={() => setShowSave(false)} />
        <View
          style={[
            styles.saveSheet,
            {
              backgroundColor: colors.card,
              paddingBottom: insets.bottom + 24,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={[styles.completeBadge, { backgroundColor: colors.success + "20" }]}>
            <Feather name="check-circle" size={32} color={colors.success} />
          </View>
          <Text style={[styles.completeTitle, { color: colors.foreground }]}>
            Session Complete!
          </Text>
          <Text style={[styles.completeSub, { color: colors.mutedForeground }]}>
            {timer.mode} minutes of focused work
          </Text>

          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.muted, color: colors.foreground, borderRadius: colors.radius - 4 },
            ]}
            placeholder="What did you study? (optional)"
            placeholderTextColor={colors.mutedForeground}
            value={sessionTopic}
            onChangeText={setSessionTopic}
          />

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={handleSaveSession}
          >
            <Text style={styles.saveBtnText}>Save Session</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setShowSave(false); timer.resetTimer(); }}>
            <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  modeRow: { flexDirection: "row", gap: 10 },
  modeBtn: { flex: 1, padding: 12, alignItems: "center", borderWidth: 1, gap: 2 },
  modeLabel: { fontSize: 14, fontFamily: "Inter_700Bold" },
  modeDesc: { fontSize: 11, fontFamily: "Inter_400Regular" },
  timerWrapper: { alignItems: "center", justifyContent: "center", paddingVertical: 20 },
  timerGlow: {
    position: "absolute",
    width: 280,
    height: 280,
  },
  timerCircle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  timerInner: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 4,
  },
  timerContent: { alignItems: "center", gap: 4 },
  timerDisplay: { fontSize: 56, fontFamily: "Inter_700Bold", letterSpacing: -2 },
  timerStatus: { fontSize: 14, fontFamily: "Inter_400Regular" },
  controlRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 24 },
  secondaryBtn: {
    width: 56,
    height: 56,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  primaryBtn: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  pomodoroCount: { fontSize: 20, fontFamily: "Inter_700Bold" },
  pomodoroLabel: { fontSize: 10, fontFamily: "Inter_400Regular" },
  sectionCard: { padding: 16, borderWidth: 1, gap: 12 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  sessionRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  sessionIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  sessionInfo: { flex: 1 },
  sessionTopic: { fontSize: 14, fontFamily: "Inter_500Medium" },
  sessionMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  sessionBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  sessionBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  overlay: { flex: 1, backgroundColor: "#00000070" },
  saveSheet: { padding: 24, gap: 16, alignItems: "stretch" },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 8 },
  completeBadge: { alignSelf: "center", padding: 16, borderRadius: 50 },
  completeTitle: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center" },
  completeSub: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
  input: { padding: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  saveBtn: { padding: 16, alignItems: "center" },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  skipText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingTop: 4 },
});
