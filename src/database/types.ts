// src/types/database.ts

export type TaskType = "MANUAL" | "AI_VERIFIED";
export type TaskStatus =
  | "PENDING"
  | "PENDING_VERIFICATION"
  | "COMPLETED"
  | "FAILED";
export type ProofType = "SCREENSHOT" | "CAMERA";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  type: TaskType;
  status: TaskStatus;
  deadline: string | null;
  allowSkip: boolean; // 1 lub 0 w SQLite
  createdAt: string;
}

export interface TaskProof {
  id: number;
  taskId: number;
  proofType: ProofType;
  imageUri: string;
  exifTimestamp: string | null;
  aiFeedback: string | null;
  verifiedAt: string | null;
}
