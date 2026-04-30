export type TaskType = "MANUAL" | "AI_VERIFIED";
export type TaskStatus =
  | "PENDING"
  | "PENDING_VERIFICATION"
  | "COMPLETED"
  | "FAILED";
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
}

// 2. Historia wykonania na dany dzień
export interface TaskHistory {
  id: number;
  taskId: number;
  date: string;
  status: TaskStatus;
  completedAt: string | null;
}

// 3. Pełen model potrzebny do UI (Połączenie definicji i dzisiejszego statusu)
export interface TodayTask extends Task {
  historyId: number;
  currentStatus: TaskStatus;
}
