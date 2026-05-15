// src/database/taskService.ts
import { SQLiteDatabase } from "expo-sqlite";
import { appBlockerService } from "../native/appBlocker";
import {
  HistoryItem,
  HistoryStats,
  RecurrenceType,
  TaskStatus,
  TaskType,
  TodayTask,
} from "./types";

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

  // 2. pobieramy połączone dane (Definicja + Dzisiejszy status)
  const result = await db.getAllAsync<TodayTask>(
    `
  SELECT
    t.*,
    h.id as historyId,
    h.status as currentStatus,
    h.progressCount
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
  await syncBlockingState(db);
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
  hasProgress?: boolean; // czy włączyć tryb licznika
  progressTarget?: number;
}

export async function addTask(
  db: SQLiteDatabase,
  input: NewTaskInput,
): Promise<number> {
  if (input.type === "AI_VERIFIED" && !input.aiPrompt) {
    throw new Error("Zadanie weryfikowane przez AI musi posiadać prompt.");
  }
  if (
    input.recurrence === "DATE_RANGE" &&
    (!input.startDate || !input.endDate)
  ) {
    throw new Error("Zadania okresowe muszą mieć datę początkową i końcową.");
  }
  if (
    input.hasProgress &&
    (!input.progressTarget || input.progressTarget < 2)
  ) {
    throw new Error("Zadanie z progressem musi mieć progressTarget >= 2.");
  }

  const result = await db.runAsync(
    `INSERT INTO Tasks (
      title, description, type, aiPrompt, referenceImageUri,
      recurrence, startDate, endDate, deadline, allowSkip,
      hasProgress, progressTarget
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      input.allowSkip ? 1 : 0,
      input.hasProgress ? 1 : 0,
      input.progressTarget ?? 1,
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

export async function getRecentTaskHistory(
  db: SQLiteDatabase,
): Promise<HistoryItem[]> {
  const result = await db.getAllAsync<HistoryItem>(`
    SELECT
      h.id as historyId,
      t.title,
      t.type,
      h.date,
      h.status,
      h.completedAt,
      h.progressCount,
      t.progressTarget
    FROM TaskHistory h
    JOIN Tasks t ON h.taskId = t.id
    ORDER BY h.date DESC, h.completedAt DESC
    LIMIT 50;
  `);
  return result;
}

export async function getHistoryStats(
  db: SQLiteDatabase,
): Promise<HistoryStats> {
  const streakResult = await db.getAllAsync<{ date: string }>(`
  SELECT DISTINCT date(date) as date
  FROM TaskHistory
  WHERE status = 'COMPLETED'
  ORDER BY date DESC
`);

  let streak = 0;
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const hasCompletedToday =
    streakResult.length > 0 && streakResult[0].date === todayStr;
  const startOffset = hasCompletedToday ? 0 : 1;

  for (let i = 0; i < streakResult.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - (i + startOffset));
    const expectedStr = expected.toISOString().split("T")[0];

    if (streakResult[i].date === expectedStr) {
      streak++;
    } else {
      break;
    }
  }

  const stats = await db.getFirstAsync<{
    completed: number;
    pendingVerification: number;
    failed: number;
    total: number;
  }>(`
    SELECT
      COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END)             as completed,
      COUNT(CASE WHEN status = 'PENDING_VERIFICATION' THEN 1 END)  as pendingVerification,
      COUNT(CASE WHEN status = 'FAILED' THEN 1 END)                as failed,
      COUNT(CASE WHEN status != 'PENDING' THEN 1 END)              as total
    FROM TaskHistory
    WHERE date >= date('now', '-7 days')
  `);

  const completionRate7d =
    stats && stats.total > 0
      ? Math.round((stats.completed / stats.total) * 100)
      : 0;

  return {
    streak,
    isStreakSafe: hasCompletedToday,
    completionRate7d,
    completedTotal: stats?.completed ?? 0,
    verifiedCount: stats?.pendingVerification ?? 0,
    skippedCount: stats?.failed ?? 0,
    totalTasks: stats?.total ?? 0,
  };
}

export async function syncBlockingState(db: SQLiteDatabase): Promise<void> {
  const today = new Date().toISOString().split("T")[0];

  const total = await db.getFirstAsync<{ count: number }>(
    `
    SELECT COUNT(*) as count 
    FROM TaskHistory h
    JOIN Tasks t ON h.taskId = t.id
    WHERE h.date = ? AND t.isActive = 1
  `,
    [today],
  );

  if ((total?.count ?? 0) === 0) {
    await appBlockerService.setBlockingEnabled(false);
    return;
  }

  const pending = await db.getFirstAsync<{ count: number }>(
    `
    SELECT COUNT(*) as count 
    FROM TaskHistory h
    JOIN Tasks t ON h.taskId = t.id
    WHERE h.date = ? 
      AND t.isActive = 1
      AND h.status IN ('PENDING', 'PENDING_VERIFICATION')
  `,
    [today],
  );

  const hasPending = (pending?.count ?? 0) > 0;
  await appBlockerService.setBlockingEnabled(hasPending);
}

export const markTaskSkipped = async (
  db: SQLiteDatabase,
  historyId: number,
) => {
  await db.runAsync(`UPDATE TaskHistory SET status = 'SKIPPED' WHERE id = ?`, [
    historyId,
  ]);
};

export const markTaskVerificationPending = async (
  db: SQLiteDatabase,
  historyId: number,
) => {
  await db.runAsync(
    `UPDATE TaskHistory SET status = 'PENDING_VERIFICATION' WHERE id = ?`,
    [historyId],
  );
};

export const markTaskFailed = async (db: SQLiteDatabase, historyId: number) => {
  await db.runAsync(`UPDATE TaskHistory SET status = 'FAILED' WHERE id = ?`, [
    historyId,
  ]);
};

export async function incrementTaskProgress(
  db: SQLiteDatabase,
  historyId: number,
): Promise<{ progressCount: number; status: TaskStatus }> {
  const row = await db.getFirstAsync<{
    progressCount: number;
    progressTarget: number;
    status: TaskStatus;
  }>(
    `
    SELECT h.progressCount, t.progressTarget, h.status
    FROM TaskHistory h
    JOIN Tasks t ON h.taskId = t.id
    WHERE h.id = ?
    `,
    [historyId],
  );

  if (!row) throw new Error(`Historia o id ${historyId} nie istnieje.`);

  if (row.status === "COMPLETED") {
    return { progressCount: row.progressCount, status: row.status };
  }

  const newCount = row.progressCount + 1;
  const isFinished = newCount >= row.progressTarget;
  const newStatus: TaskStatus = isFinished ? "COMPLETED" : "PENDING";
  const completedAt = isFinished ? new Date().toISOString() : null;

  await db.runAsync(
    `UPDATE TaskHistory
     SET progressCount = ?,
         status = ?,
         completedAt = COALESCE(?, completedAt)
     WHERE id = ?`,
    [newCount, newStatus, completedAt, historyId],
  );

  if (isFinished) {
    await syncBlockingState(db);
  }

  return { progressCount: newCount, status: newStatus };
}
