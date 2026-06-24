import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useStudy } from "@/context/StudyContext";
import { useColors } from "@/hooks/useColors";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
}

function getTime() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function generateResponse(input: string, ctx: ReturnType<typeof useStudy>): string {
  const low = input.toLowerCase();
  const todayTasks = ctx.getTodayTasks();
  const completed = todayTasks.filter((t) => t.completed).length;
  const total = todayTasks.length;
  const todayStats = ctx.getTodayStats();
  const studyHrs = Math.round(todayStats.studyMinutes / 60 * 10) / 10;

  if (low.includes("schedule") || low.includes("plan") || low.includes("timetable")) {
    return `Based on your current progress, here's a recommended schedule for tomorrow:\n\n• 6:00 AM — Morning review (30 min)\n• 8:00 AM — Deep work on your weakest subject (90 min)\n• 10:30 AM — Short break + hydration\n• 11:00 AM — Practice questions (60 min)\n• 2:00 PM — Topic study (90 min)\n• 4:30 PM — Revision of today's material (45 min)\n• 7:00 PM — Light reading or current affairs\n• 9:30 PM — Plan next day and sleep by 11 PM\n\nConsistency is the key. Even 4 focused hours beats 8 scattered ones.`;
  }

  if (low.includes("tired") || low.includes("exhausted") || low.includes("burnout")) {
    return `It's okay to feel tired — it means you've been pushing hard. Here's what I recommend:\n\n1. Take a genuine 20-minute break — no screens\n2. Drink water and have a light snack\n3. Go for a 10-minute walk outside\n4. Come back and do just ONE focused session of 25 minutes\n\nBurnout is your brain asking for recovery, not quitting. A smart session today beats a burned-out week tomorrow. Rest is part of the plan.`;
  }

  if (low.includes("miss") || low.includes("behind") || low.includes("fall behind")) {
    return `Missing days happens to every serious student. Here's how to get back:\n\n• Don't try to "make up" everything at once — that's the trap\n• Pick the single most important topic you missed\n• Do one focused 50-minute session on it right now\n• Then update your weekly plan to redistribute missed content over 3-4 days\n\nYou haven't lost ground — you've just shifted the timeline slightly. The important thing is you're back.`;
  }

  if (low.includes("2 hour") || low.includes("short") || low.includes("only") || low.includes("less time")) {
    return `2 hours is more than enough for meaningful progress. Here's how to use it:\n\n• 0-25 min: Focus session on your priority topic (no phone)\n• 25-30 min: Short break\n• 30-80 min: Deep work or practice problems\n• 80-100 min: Quick revision of yesterday's material\n• 100-120 min: Plan tomorrow\n\nTwo quality hours beats six unfocused hours. You've got this.`;
  }

  if (low.includes("weak") || low.includes("struggle") || low.includes("difficult") || low.includes("hard")) {
    const weakSubjects = ctx.subjects.filter((s) => s.weakAreas.length > 0 || s.confidenceLevel <= 2);
    if (weakSubjects.length > 0) {
      return `I can see you have some challenging areas. For ${weakSubjects[0].name}, I'd recommend:\n\n1. Break the topic into smaller sub-topics\n2. Watch one explanation video before reading\n3. Solve 10 easy questions first to build confidence\n4. Then move to medium difficulty\n5. Revise after 24 hours and then after 1 week (spaced repetition)\n\nStruggling with a topic is normal — it's how your brain learns. Keep going.`;
    }
    return `Struggling with a topic? Here's the proven approach:\n\n1. Don't re-read — active recall is 3x more effective\n2. Close the book and write what you remember\n3. Check gaps and focus only on those\n4. Teach it to yourself out loud\n5. Test yourself with practice problems\n\nDifficulty is a sign your brain is growing. Embrace it.`;
  }

  if (low.includes("motivat") || low.includes("give up") || low.includes("quit")) {
    return `Every topper has had days exactly like yours. Here's the truth:\n\n"You don't need motivation to start. You need to start to find motivation."\n\nDo this right now:\n• Open your notes to the next topic\n• Set a timer for 5 minutes\n• Just start\n\nAfter 5 minutes, you'll want to keep going. That's how momentum works. Your future self is counting on you today.`;
  }

  if (low.includes("mock") || low.includes("test") || low.includes("exam")) {
    const bestScore = ctx.mockTests.length > 0 ? Math.max(...ctx.mockTests.map((m) => m.accuracy)) : null;
    return `${bestScore ? `Your best mock test accuracy is ${bestScore}% — that's solid progress. ` : ""}For mock tests, I recommend:\n\n• Take one full-length mock every 2 weeks at this stage\n• Review EVERY wrong answer — not just the subject, but why you chose the wrong option\n• Identify patterns: is it calculation errors, concept gaps, or time pressure?\n• Don't take more than 1 mock per week — analysis matters more than frequency\n\nThe mock isn't the goal. Learning from it is.`;
  }

  if (low.includes("today") || low.includes("progress") || low.includes("how am i")) {
    return `Here's your snapshot for today:\n\n• Study time: ${studyHrs}h so far\n• Tasks: ${completed}/${total} completed\n• Habits: ${ctx.habits.filter((h) => h.completedDates.includes(new Date().toISOString().split("T")[0])).length}/${ctx.habits.length} done\n\n${studyHrs >= 4 ? "Excellent day! You're well above average." : studyHrs >= 2 ? "Good progress. Push through one more session." : "Early yet — let's make the most of the remaining hours."}\n\nFocus on your highest-priority task next.`;
  }

  if (low.includes("revision") || low.includes("revise") || low.includes("spaced")) {
    return `Spaced repetition is the most powerful study technique backed by science. Here's my recommendation:\n\n• 1st revision: same day (within 24 hours)\n• 2nd revision: 3 days later\n• 3rd revision: 1 week later\n• 4th revision: 1 month later\n\nFor each revision, don't re-read — test yourself first. Only look at the material for what you couldn't recall. This cements memory 5x more effectively than passive reading.`;
  }

  const responses = [
    `That's a great question. Based on your study pattern, I'd suggest:\n\n1. Focus on your highest-priority subject first each day\n2. Use the Pomodoro technique (25 min sessions) for difficult topics\n3. End each day with a 10-minute review of what you studied\n\nIs there a specific subject or topic you'd like more targeted advice on?`,
    `Great that you're thinking about this! Consistency over intensity is the key principle for exam prep. A few targeted questions:\n\n• What's your exam date?\n• Which subject feels most challenging right now?\n• Are you sleeping at least 7 hours?\n\nOnce you share these, I can give you a more personalized plan.`,
    `Based on what I see in your data, you're making real progress. Here are three things that could 10x your results:\n\n1. Study your weakest subject in your peak energy hours (usually morning)\n2. Use active recall instead of re-reading\n3. Take one full day off per week — productive rest is part of the system\n\nWhat's your biggest challenge right now? Tell me more and I'll help you crack it.`,
  ];

  return responses[Math.floor(Math.random() * responses.length)];
}

function genId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const QUICK_PROMPTS = [
  "How's my progress today?",
  "I only have 2 hours today",
  "I'm feeling tired",
  "Plan my schedule",
  "Weak areas help",
];

export default function AiCoachScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const ctx = useStudy();
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      role: "assistant",
      text: "Hello! I'm your AI Study Coach. I'm here to help you plan, track, and optimize your preparation.\n\nTell me how you're doing today, or ask me anything — schedule help, motivation, weak areas, mock test strategy. I've got you.",
      time: getTime(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  function sendMessage(text?: string) {
    const msg = (text || input).trim();
    if (!msg) return;
    Haptics.selectionAsync();

    const userMsg: Message = { id: genId(), role: "user", text: msg, time: getTime() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateResponse(msg, ctx);
      const aiMsg: Message = { id: genId(), role: "assistant", text: reply, time: getTime() };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }, 800 + Math.random() * 600);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: topPad + 8,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
            <Feather name="cpu" size={16} color="#fff" />
          </View>
          <View>
            <Text style={[styles.topBarTitle, { color: colors.foreground }]}>AI Coach</Text>
            <Text style={[styles.topBarSub, { color: colors.success }]}>Online</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 120,
          gap: 12,
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageRow,
              item.role === "user" ? styles.userRow : styles.aiRow,
            ]}
          >
            {item.role === "assistant" && (
              <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
                <Feather name="cpu" size={13} color="#fff" />
              </View>
            )}
            <View
              style={[
                styles.bubble,
                item.role === "user"
                  ? { backgroundColor: colors.primary, maxWidth: "80%" }
                  : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, maxWidth: "85%" },
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  { color: item.role === "user" ? "#fff" : colors.foreground },
                ]}
              >
                {item.text}
              </Text>
              <Text
                style={[
                  styles.bubbleTime,
                  { color: item.role === "user" ? "#ffffff80" : colors.mutedForeground },
                ]}
              >
                {item.time}
              </Text>
            </View>
          </View>
        )}
        ListFooterComponent={
          isTyping ? (
            <View style={[styles.messageRow, styles.aiRow]}>
              <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
                <Feather name="cpu" size={13} color="#fff" />
              </View>
              <View
                style={[
                  styles.bubble,
                  { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                ]}
              >
                <View style={styles.typingDots}>
                  <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
                  <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
                  <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
                </View>
              </View>
            </View>
          ) : null
        }
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: false })
        }
      />

      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={0}
        style={[
          styles.inputArea,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 8),
          },
        ]}
      >
        <View style={styles.quickPromptsRow}>
          {QUICK_PROMPTS.map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.quickChip,
                { backgroundColor: colors.muted, borderColor: colors.border },
              ]}
              onPress={() => sendMessage(p)}
            >
              <Text style={[styles.quickChipText, { color: colors.mutedForeground }]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputRow}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.muted,
                color: colors.foreground,
                borderRadius: 20,
              },
            ]}
            placeholder="Ask your AI coach..."
            placeholderTextColor={colors.mutedForeground}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={() => sendMessage()}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              {
                backgroundColor: input.trim() ? colors.primary : colors.muted,
              },
            ]}
            onPress={() => sendMessage()}
            disabled={!input.trim()}
          >
            <Feather name="send" size={18} color={input.trim() ? "#fff" : colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  topBarCenter: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, justifyContent: "center" },
  aiAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  topBarTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  topBarSub: { fontSize: 11, fontFamily: "Inter_400Regular" },
  messageRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  userRow: { justifyContent: "flex-end" },
  aiRow: { justifyContent: "flex-start" },
  bubble: {
    borderRadius: 16,
    padding: 12,
    gap: 4,
    flexShrink: 1,
  },
  bubbleText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21 },
  bubbleTime: { fontSize: 10, fontFamily: "Inter_400Regular", alignSelf: "flex-end" },
  typingDots: { flexDirection: "row", gap: 4, paddingVertical: 4, paddingHorizontal: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  inputArea: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 12,
    gap: 8,
  },
  quickPromptsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickChipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  inputRow: { flexDirection: "row", alignItems: "flex-end", gap: 10 },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    maxHeight: 100,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
});
