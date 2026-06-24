import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type TimerMode = "25" | "50" | "90";
export type TimerState = "idle" | "running" | "paused" | "completed";

interface TimerContextType {
  mode: TimerMode;
  timeLeft: number;
  timerState: TimerState;
  completedPomodoros: number;
  setMode: (mode: TimerMode) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  totalSeconds: number;
}

const TimerContext = createContext<TimerContextType | null>(null);

const MODE_SECONDS: Record<TimerMode, number> = {
  "25": 25 * 60,
  "50": 50 * 60,
  "90": 90 * 60,
};

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<TimerMode>("25");
  const [timeLeft, setTimeLeft] = useState<number>(MODE_SECONDS["25"]);
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSeconds = MODE_SECONDS[mode];

  useEffect(() => {
    if (timerState === "running") {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setTimerState("completed");
            setCompletedPomodoros((c) => c + 1);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [timerState]);

  const setMode = useCallback((m: TimerMode) => {
    setModeState(m);
    setTimeLeft(MODE_SECONDS[m]);
    setTimerState("idle");
  }, []);

  const startTimer = useCallback(() => {
    if (timerState === "completed") {
      setTimeLeft(MODE_SECONDS[mode]);
    }
    setTimerState("running");
  }, [timerState, mode]);

  const pauseTimer = useCallback(() => {
    setTimerState("paused");
  }, []);

  const resetTimer = useCallback(() => {
    setTimerState("idle");
    setTimeLeft(MODE_SECONDS[mode]);
  }, [mode]);

  return (
    <TimerContext.Provider
      value={{
        mode,
        timeLeft,
        timerState,
        completedPomodoros,
        setMode,
        startTimer,
        pauseTimer,
        resetTimer,
        totalSeconds,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error("useTimer must be used within TimerProvider");
  return ctx;
}
