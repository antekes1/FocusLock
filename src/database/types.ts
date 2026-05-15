export type TaskType = "MANUAL" | "AI_VERIFIED";
export type TaskStatus =
  | "PENDING"
  | "PENDING_VERIFICATION"
  | "COMPLETED"
  | "FAILED"
  | "SKIPPED";
export type RecurrenceType = "ALWAYS" | "DATE_RANGE";
export type ProofType = "SCREENSHOT" | "CAMERA";

// 1. Definicja Zadania
export interface Task {
  id: number;
  title: string;
  description: string | null;
  aiPrompt: string | null;
  referenceImageUri: string | null;
  type: TaskType;
  recurrence: RecurrenceType;
  startDate: string | null;
  endDate: string | null;
  deadline: string | null;
  allowSkip: boolean;
  isActive: boolean;

  hasProgress: boolean;
  progressTarget: number;
}

// 2. Historia wykonania na dany dzień
export interface TaskHistory {
  id: number;
  taskId: number;
  date: string;
  status: TaskStatus;
  completedAt: string | null;
  progressCount: number;
}

// 3. Pełen model potrzebny do UI (Połączenie definicji i dzisiejszego statusu)
export interface TodayTask extends Task {
  historyId: number;
  currentStatus: TaskStatus;
  progressCount: number;
}

export interface HistoryItem {
  historyId: number; // pochodzi z TaskHistory.id (alias 'h.id')
  title: Task["title"]; // bierze typ 'string' bezpośrednio z interfejsu Task
  type: Task["type"]; // 'MANUAL' | 'AI_VERIFIED'
  date: TaskHistory["date"]; // 'string' (YYYY-MM-DD)
  status: TaskHistory["status"]; // używa naszego zdefiniowanego typu TaskStatus!
  completedAt: TaskHistory["completedAt"]; // 'string' | null
  progressCount: number;
  progressTarget: number;
}

export interface HistoryStats {
  streak: number;
  completionRate7d: number;
  completedTotal: number;
  verifiedCount: number;
  skippedCount: number;
  totalTasks: number;
  isStreakSafe: boolean;
}
