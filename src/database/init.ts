// src/database/init.ts
import { SQLiteDatabase } from "expo-sqlite";

export async function initializeDatabase(db: SQLiteDatabase) {
  try {
    await db.execAsync("PRAGMA journal_mode = WAL;");

    // 1. Tabela GŁÓWNA: Zadania
    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS Tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,

        aiPrompt TEXT, 
        
        referenceImageUri TEXT, 
        
        type TEXT CHECK(type IN ('MANUAL', 'AI_VERIFIED')) NOT NULL,
        status TEXT DEFAULT 'PENDING',
        deadline TIME,
        allowSkip BOOLEAN DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      );
    `);

    // 2. Tabela: Dowody (Proofs)
    // Trzyma informacje o zdjęciach/screenshotach dla zadań AI_VERIFIED
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS TaskProofs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        taskId INTEGER NOT NULL,
        proofType TEXT CHECK(proofType IN ('SCREENSHOT', 'CAMERA')) NOT NULL,
        imageUri TEXT NOT NULL,
        exifTimestamp DATETIME,
        aiFeedback TEXT,
        verifiedAt DATETIME,
        FOREIGN KEY(taskId) REFERENCES Tasks(id) ON DELETE CASCADE
      );
    `);

    // 3. Tabela: Historia Blokad (Daily Logs)
    // Służy do śledzenia "active window" i tego czy blokada przeszła na kolejny dzień
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS BlockingLogs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date DATE UNIQUE NOT NULL,
        tasksCompleted INTEGER DEFAULT 0,
        totalTasks INTEGER NOT NULL,
        wasBlocked BOOLEAN DEFAULT 0,
        carriedOver BOOLEAN DEFAULT 0
      );
    `);

    // -------------------------------------------------------------
    // SEEDING (Opcjonalnie): Przykładowe dane tylko przy pierwszym starcie
    // -------------------------------------------------------------

    const tasksCount = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM Tasks",
    );

    if (tasksCount?.count === 0) {
      console.log("Brak danych, dodaję przykładowe zadania FocusLock...");

      await db.runAsync(
        `INSERT INTO Tasks (title, description, type, status, deadline, allowSkip) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          "Posprzątaj biurko",
          "Ułóż książki i wyrzuć śmieci",
          "MANUAL",
          "COMPLETED",
          "20:00",
          1,
        ],
      );

      const aiTaskResult = await db.runAsync(
        `INSERT INTO Tasks (title, description, type, status, deadline, allowSkip) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          "Zrób notatki z matematyki",
          "Rozwiąż całki na kartce",
          "AI_VERIFIED",
          "PENDING_VERIFICATION",
          "22:00",
          0,
        ],
      );
      await db.runAsync(
        `INSERT INTO TaskProofs (taskId, proofType, imageUri, exifTimestamp) 
         VALUES (?, ?, ?, ?)`,
        [
          aiTaskResult.lastInsertRowId,
          "CAMERA",
          "file:///data/user/0/com.focuslock/cache/Camera/math_notes_123.jpg",
          "2026-04-29T21:05:10",
        ],
      );

      await db.runAsync(
        `INSERT INTO Tasks (title, description, type, status, deadline, allowSkip) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          "Wynik testu z Duolingo",
          "Zrób jedną lekcję hiszpańskiego",
          "AI_VERIFIED",
          "PENDING",
          "23:59",
          0,
        ],
      );

      console.log("Przykładowe modele gotowe!");
    }
  } catch (error) {
    console.error("Błąd inicjalizacji bazy SQLite:", error);
  }
}
