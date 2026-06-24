export interface Topic {
  id: string;
  subjectId: string;
  name: string;
  status: "pending" | "in-progress" | "completed" | "revision";
  notes?: string;
  lastRevised?: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  totalTopics: number;
  completedTopics: number;
  confidenceLevel: number;
  revisionCount: number;
  weakAreas: string[];
  topics: Topic[];
}

export interface Task {
  id: string;
  title: string;
  type: "study" | "revision" | "practice" | "mock" | "other";
  subjectId?: string;
  subjectName?: string;
  duration: number;
  completed: boolean;
  date: string;
  startTime?: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  streak: number;
  completedDates: string[];
  color: string;
}

export interface Goal {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  deadline: string;
  progress: number;
  type: "daily" | "weekly" | "monthly" | "yearly";
  milestones: string[];
  completedMilestones: number;
}

export interface StudySession {
  id: string;
  subjectId?: string;
  subjectName?: string;
  topicName: string;
  duration: number;
  sessionType: "pomodoro" | "deep-work" | "revision" | "practice";
  date: string;
  notes?: string;
}

export interface DailyStats {
  date: string;
  studyMinutes: number;
  tasksCompleted: number;
  habitsCompleted: number;
  productivityScore: number;
}

export interface MockTest {
  id: string;
  name: string;
  score: number;
  maxScore: number;
  accuracy: number;
  date: string;
  timeTaken: number;
  subject?: string;
}
