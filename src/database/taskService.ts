// src/database/taskService.ts
import { SQLiteDatabase } from "expo-sqlite";
import { RecurrenceType, TaskType, TodayTask } from "./types";

export async function getTasksForToday(
  db: SQLiteDatabase,
): Promise<TodayTask[]> {
  const today = new Date().toISOString().split("T")[0]; // Zwraca np. '2026-04-30'

  await db.execAsync(`
    INSERT OR IGNORE INTO TaskHistory (taskId, date, status)
    SELECT id, '${today}', 'PENDING'
    FROM Tasks
    WHERE isActive = 1 
      AND (
        recurrence = 'ALWAYS' 
        OR (recurrence = 'DATE_RANGE' AND startDate <= '${today}' AND endDate >= '${today}')
      );
  `);

  // 2. Teraz po prostu pobieramy połączone dane (Definicja + Dzisiejszy status) i wysyłamy do FlatList
  const result = await db.getAllAsync<TodayTask>(
    `
    SELECT 
      t.*, 
      h.id as historyId, 
      h.status as currentStatus 
    FROM TaskHistory h
    JOIN Tasks t ON h.taskId = t.id
    WHERE h.date = ? AND t.isActive = 1
    ORDER BY t.createdAt DESC;
  `,
    [today],
  );

  return result;
}

// Funkcja do oznaczania zadania jako wykonane
export async function markTaskCompleted(db: SQLiteDatabase, historyId: number) {
  const now = new Date().toISOString();
  await db.runAsync(
    `
    UPDATE TaskHistory 
    SET status = 'COMPLETED', completedAt = ? 
    WHERE id = ?
  `,
    [now, historyId],
  );
}

export interface NewTaskInput {
  title: string;
  description?: string;
  type: TaskType; // 'MANUAL' lub 'AI_VERIFIED'
  aiPrompt?: string; // Wymagane dla AI_VERIFIED
  referenceImageUri?: string; // Opcjonalne dla AI_VERIFIED
  recurrence: RecurrenceType; // 'ALWAYS' lub 'DATE_RANGE'
  startDate?: string; // Wymagane dla DATE_RANGE (YYYY-MM-DD)
  endDate?: string; // Wymagane dla DATE_RANGE (YYYY-MM-DD)
  deadline?: string; // np. "22:00"
  allowSkip?: boolean; // Domyślnie false (Strict Mode)
}

export async function addTask(
  db: SQLiteDatabase,
  input: NewTaskInput,
): Promise<number> {
  if (input.type === "AI_VERIFIED" && !input.aiPrompt) {
    throw new Error(
      "Zadanie weryfikowane przez AI musi posiadać prompt (instrukcję).",
    );
  }
  if (
    input.recurrence === "DATE_RANGE" &&
    (!input.startDate || !input.endDate)
  ) {
    throw new Error(
      "Zadania okresowe muszą mieć zdefiniowaną datę początkową i końcową.",
    );
  }

  const allowSkipInt = input.allowSkip ? 1 : 0;

  const result = await db.runAsync(
    `INSERT INTO Tasks (
      title, 
      description, 
      type, 
      aiPrompt, 
      referenceImageUri, 
      recurrence, 
      startDate, 
      endDate, 
      deadline, 
      allowSkip
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.title,
      input.description || null,
      input.type,
      input.aiPrompt || null,
      input.referenceImageUri || null,
      input.recurrence,
      input.startDate || null,
      input.endDate || null,
      input.deadline || null,
      allowSkipInt,
    ],
  );
  return result.lastInsertRowId;
}

export async function deactivateTask(
  db: SQLiteDatabase,
  taskId: number,
): Promise<void> {
  await db.runAsync(
    `
    UPDATE Tasks 
    SET isActive = 0 
    WHERE id = ?
  `,
    [taskId],
  );

  const today = new Date().toISOString().split("T")[0];
  await db.runAsync(
    `
    DELETE FROM TaskHistory 
    WHERE taskId = ? 
      AND date >= ? 
      AND status = 'PENDING'
  `,
    [taskId, today],
  );
}
