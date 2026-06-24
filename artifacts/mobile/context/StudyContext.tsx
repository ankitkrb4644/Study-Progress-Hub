import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import type {
  DailyStats,
  Goal,
  Habit,
  MockTest,
  StudySession,
  Subject,
  Task,
  Topic,
} from "@/types";

function genId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

const SUBJECT_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#14b8a6",
];

const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: "s1",
    name: "Mathematics",
    color: "#6366f1",
    totalTopics: 12,
    completedTopics: 7,
    confidenceLevel: 3,
    revisionCount: 2,
    weakAreas: ["Integration", "Probability"],
    topics: [
      { id: "t1", subjectId: "s1", name: "Limits & Continuity", status: "completed" },
      { id: "t2", subjectId: "s1", name: "Differentiation", status: "completed" },
      { id: "t3", subjectId: "s1", name: "Integration", status: "in-progress" },
      { id: "t4", subjectId: "s1", name: "Differential Equations", status: "pending" },
      { id: "t5", subjectId: "s1", name: "Probability", status: "pending" },
    ],
  },
  {
    id: "s2",
    name: "Physics",
    color: "#3b82f6",
    totalTopics: 10,
    completedTopics: 4,
    confidenceLevel: 2,
    revisionCount: 1,
    weakAreas: ["Electromagnetism", "Optics"],
    topics: [
      { id: "t6", subjectId: "s2", name: "Mechanics", status: "completed" },
      { id: "t7", subjectId: "s2", name: "Thermodynamics", status: "completed" },
      { id: "t8", subjectId: "s2", name: "Electromagnetism", status: "in-progress" },
      { id: "t9", subjectId: "s2", name: "Optics", status: "pending" },
    ],
  },
  {
    id: "s3",
    name: "General Awareness",
    color: "#10b981",
    totalTopics: 8,
    completedTopics: 6,
    confidenceLevel: 4,
    revisionCount: 3,
    weakAreas: [],
    topics: [
      { id: "t10", subjectId: "s3", name: "Current Affairs", status: "in-progress" },
      { id: "t11", subjectId: "s3", name: "History", status: "completed" },
      { id: "t12", subjectId: "s3", name: "Geography", status: "completed" },
    ],
  },
];

const DEFAULT_HABITS: Habit[] = [
  { id: "h1", name: "Morning Study", icon: "sun", streak: 7, completedDates: [todayStr()], color: "#f59e0b" },
  { id: "h2", name: "Exercise", icon: "activity", streak: 3, completedDates: [], color: "#10b981" },
  { id: "h3", name: "Reading", icon: "book", streak: 5, completedDates: [todayStr()], color: "#6366f1" },
  { id: "h4", name: "No Social Media", icon: "shield", streak: 2, completedDates: [], color: "#ef4444" },
];

const DEFAULT_GOALS: Goal[] = [
  {
    id: "g1",
    title: "Complete Math Syllabus",
    priority: "high",
    deadline: "2025-03-01",
    progress: 58,
    type: "monthly",
    milestones: ["Calculus done", "Algebra done", "Statistics done"],
    completedMilestones: 1,
  },
  {
    id: "g2",
    title: "Attempt 5 Full Mock Tests",
    priority: "medium",
    deadline: "2025-02-15",
    progress: 40,
    type: "monthly",
    milestones: ["Mock 1", "Mock 2", "Mock 3", "Mock 4", "Mock 5"],
    completedMilestones: 2,
  },
];

const DEFAULT_TASKS: Task[] = [
  { id: "tk1", title: "Integration Chapter", type: "study", subjectName: "Mathematics", duration: 90, completed: false, date: todayStr(), startTime: "09:00" },
  { id: "tk2", title: "Electromagnetism Revision", type: "revision", subjectName: "Physics", duration: 60, completed: true, date: todayStr(), startTime: "11:00" },
  { id: "tk3", title: "Practice Problems Set 5", type: "practice", duration: 45, completed: false, date: todayStr(), startTime: "14:00" },
  { id: "tk4", title: "Current Affairs Reading", type: "study", subjectName: "General Awareness", duration: 30, completed: true, date: todayStr(), startTime: "07:00" },
];

const DEFAULT_SESSIONS: StudySession[] = [
  { id: "ss1", subjectName: "Mathematics", topicName: "Differentiation", duration: 90, sessionType: "pomodoro", date: todayStr() },
  { id: "ss2", subjectName: "Physics", topicName: "Thermodynamics", duration: 50, sessionType: "deep-work", date: todayStr() },
];

const DEFAULT_MOCK_TESTS: MockTest[] = [
  { id: "mt1", name: "Full Mock Test 1", score: 72, maxScore: 100, accuracy: 74, date: "2025-01-10", timeTaken: 180, subject: "All" },
  { id: "mt2", name: "Mathematics Mock", score: 85, maxScore: 100, accuracy: 88, date: "2025-01-15", timeTaken: 90, subject: "Mathematics" },
];

function buildDefaultStats(): DailyStats[] {
  const stats: DailyStats[] = [];
  const today = new Date();
  for (let i = 89; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const studyMinutes = isWeekend ? Math.random() * 120 : Math.random() * 240 + 60;
    const score = Math.round(50 + Math.random() * 45);
    stats.push({
      date: dateStr,
      studyMinutes: Math.round(studyMinutes),
      tasksCompleted: Math.round(Math.random() * 5),
      habitsCompleted: Math.round(Math.random() * 4),
      productivityScore: score,
    });
  }
  return stats;
}

interface StudyContextType {
  subjects: Subject[];
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  sessions: StudySession[];
  dailyStats: DailyStats[];
  mockTests: MockTest[];
  addSubject: (name: string, color?: string) => void;
  updateSubject: (id: string, updates: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  addTopic: (subjectId: string, name: string) => void;
  updateTopic: (subjectId: string, topicId: string, updates: Partial<Topic>) => void;
  deleteTopic: (subjectId: string, topicId: string) => void;
  addTask: (task: Omit<Task, "id">) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addHabit: (name: string, icon: string, color: string) => void;
  toggleHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  addGoal: (goal: Omit<Goal, "id">) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addSession: (session: Omit<StudySession, "id">) => void;
  addMockTest: (test: Omit<MockTest, "id">) => void;
  getTodayStats: () => DailyStats;
  getTodayTasks: () => Task[];
  getWeeklyStats: () => DailyStats[];
}

const StudyContext = createContext<StudyContextType | null>(null);

const STORAGE_KEYS = {
  subjects: "@studyos:subjects",
  tasks: "@studyos:tasks",
  habits: "@studyos:habits",
  goals: "@studyos:goals",
  sessions: "@studyos:sessions",
  stats: "@studyos:stats",
  mockTests: "@studyos:mockTests",
};

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [s, tk, h, g, ss, st, mt] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.subjects),
          AsyncStorage.getItem(STORAGE_KEYS.tasks),
          AsyncStorage.getItem(STORAGE_KEYS.habits),
          AsyncStorage.getItem(STORAGE_KEYS.goals),
          AsyncStorage.getItem(STORAGE_KEYS.sessions),
          AsyncStorage.getItem(STORAGE_KEYS.stats),
          AsyncStorage.getItem(STORAGE_KEYS.mockTests),
        ]);
        setSubjects(s ? JSON.parse(s) : DEFAULT_SUBJECTS);
        setTasks(tk ? JSON.parse(tk) : DEFAULT_TASKS);
        setHabits(h ? JSON.parse(h) : DEFAULT_HABITS);
        setGoals(g ? JSON.parse(g) : DEFAULT_GOALS);
        setSessions(ss ? JSON.parse(ss) : DEFAULT_SESSIONS);
        setDailyStats(st ? JSON.parse(st) : buildDefaultStats());
        setMockTests(mt ? JSON.parse(mt) : DEFAULT_MOCK_TESTS);
      } catch {
        setSubjects(DEFAULT_SUBJECTS);
        setTasks(DEFAULT_TASKS);
        setHabits(DEFAULT_HABITS);
        setGoals(DEFAULT_GOALS);
        setSessions(DEFAULT_SESSIONS);
        setDailyStats(buildDefaultStats());
        setMockTests(DEFAULT_MOCK_TESTS);
      }
      setLoaded(true);
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.subjects, JSON.stringify(subjects));
  }, [subjects, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  }, [tasks, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(habits));
  }, [habits, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
  }, [goals, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sessions));
  }, [sessions, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(dailyStats));
  }, [dailyStats, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.mockTests, JSON.stringify(mockTests));
  }, [mockTests, loaded]);

  const addSubject = useCallback((name: string, color?: string) => {
    const newSubject: Subject = {
      id: genId(),
      name,
      color: color || SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)],
      totalTopics: 0,
      completedTopics: 0,
      confidenceLevel: 3,
      revisionCount: 0,
      weakAreas: [],
      topics: [],
    };
    setSubjects((prev) => [...prev, newSubject]);
  }, []);

  const updateSubject = useCallback((id: string, updates: Partial<Subject>) => {
    setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const deleteSubject = useCallback((id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addTopic = useCallback((subjectId: string, name: string) => {
    const newTopic: Topic = {
      id: genId(),
      subjectId,
      name,
      status: "pending",
    };
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? { ...s, topics: [...s.topics, newTopic], totalTopics: s.totalTopics + 1 }
          : s
      )
    );
  }, []);

  const updateTopic = useCallback(
    (subjectId: string, topicId: string, updates: Partial<Topic>) => {
      setSubjects((prev) =>
        prev.map((s) => {
          if (s.id !== subjectId) return s;
          const updatedTopics = s.topics.map((t) =>
            t.id === topicId ? { ...t, ...updates } : t
          );
          const completed = updatedTopics.filter((t) => t.status === "completed").length;
          return { ...s, topics: updatedTopics, completedTopics: completed };
        })
      );
    },
    []
  );

  const deleteTopic = useCallback((subjectId: string, topicId: string) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subjectId) return s;
        const updated = s.topics.filter((t) => t.id !== topicId);
        const completed = updated.filter((t) => t.status === "completed").length;
        return {
          ...s,
          topics: updated,
          totalTopics: updated.length,
          completedTopics: completed,
        };
      })
    );
  }, []);

  const addTask = useCallback((task: Omit<Task, "id">) => {
    setTasks((prev) => [...prev, { ...task, id: genId() }]);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    setDailyStats((prev) => {
      const today = todayStr();
      const existing = prev.find((d) => d.date === today);
      if (!existing) return prev;
      return prev.map((d) =>
        d.date === today ? { ...d, tasksCompleted: d.tasksCompleted + 1 } : d
      );
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addHabit = useCallback((name: string, icon: string, color: string) => {
    setHabits((prev) => [
      ...prev,
      { id: genId(), name, icon, streak: 0, completedDates: [], color },
    ]);
  }, []);

  const toggleHabit = useCallback((id: string) => {
    const today = todayStr();
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const alreadyDone = h.completedDates.includes(today);
        if (alreadyDone) {
          return {
            ...h,
            completedDates: h.completedDates.filter((d) => d !== today),
            streak: Math.max(0, h.streak - 1),
          };
        }
        return {
          ...h,
          completedDates: [...h.completedDates, today],
          streak: h.streak + 1,
        };
      })
    );
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const addGoal = useCallback((goal: Omit<Goal, "id">) => {
    setGoals((prev) => [...prev, { ...goal, id: genId() }]);
  }, []);

  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)));
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const addSession = useCallback((session: Omit<StudySession, "id">) => {
    const newSession = { ...session, id: genId() };
    setSessions((prev) => [newSession, ...prev]);
    setDailyStats((prev) => {
      const today = todayStr();
      const existing = prev.find((d) => d.date === today);
      if (existing) {
        return prev.map((d) =>
          d.date === today
            ? { ...d, studyMinutes: d.studyMinutes + session.duration }
            : d
        );
      }
      return [
        ...prev,
        {
          date: today,
          studyMinutes: session.duration,
          tasksCompleted: 0,
          habitsCompleted: 0,
          productivityScore: 70,
        },
      ];
    });
  }, []);

  const addMockTest = useCallback((test: Omit<MockTest, "id">) => {
    setMockTests((prev) => [{ ...test, id: genId() }, ...prev]);
  }, []);

  const getTodayStats = useCallback((): DailyStats => {
    const today = todayStr();
    const todayHabits = habits.filter((h) => h.completedDates.includes(today)).length;
    const todayTasks = tasks.filter((t) => t.date === today && t.completed).length;
    const existing = dailyStats.find((d) => d.date === today);
    if (existing) {
      return { ...existing, habitsCompleted: todayHabits, tasksCompleted: todayTasks };
    }
    return {
      date: today,
      studyMinutes: 0,
      tasksCompleted: todayTasks,
      habitsCompleted: todayHabits,
      productivityScore: 0,
    };
  }, [dailyStats, habits, tasks]);

  const getTodayTasks = useCallback(() => {
    return tasks.filter((t) => t.date === todayStr());
  }, [tasks]);

  const getWeeklyStats = useCallback((): DailyStats[] => {
    const result: DailyStats[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const found = dailyStats.find((s) => s.date === dateStr);
      result.push(
        found || {
          date: dateStr,
          studyMinutes: 0,
          tasksCompleted: 0,
          habitsCompleted: 0,
          productivityScore: 0,
        }
      );
    }
    return result;
  }, [dailyStats]);

  return (
    <StudyContext.Provider
      value={{
        subjects,
        tasks,
        habits,
        goals,
        sessions,
        dailyStats,
        mockTests,
        addSubject,
        updateSubject,
        deleteSubject,
        addTopic,
        updateTopic,
        deleteTopic,
        addTask,
        toggleTask,
        deleteTask,
        addHabit,
        toggleHabit,
        deleteHabit,
        addGoal,
        updateGoal,
        deleteGoal,
        addSession,
        addMockTest,
        getTodayStats,
        getTodayTasks,
        getWeeklyStats,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy must be used within StudyProvider");
  return ctx;
}
