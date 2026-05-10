// src/database/init.ts
import { SQLiteDatabase } from "expo-sqlite";

export async function initializeDatabase(db: SQLiteDatabase) {
  try {
    await db.execAsync("PRAGMA journal_mode = WAL;");
    await db.execAsync("PRAGMA foreign_keys = ON;");

    // --- CZYSZCZENIE BAZY (Do usunięcia w produkcji) ---
    // await db.execAsync("DROP TABLE IF EXISTS TaskProofs;");
    // await db.execAsync("DROP TABLE IF EXISTS TaskHistory;");
    // await db.execAsync("DROP TABLE IF EXISTS BlockingLogs;");
    // await db.execAsync("DROP TABLE IF EXISTS Tasks;");
    // await db.execAsync(`DROP TABLE IF EXISTS TaskHistory;`);
    // ---------------------------------------------------

    // 1. Tabela GŁÓWNA: Definicje Zadań (Szablony)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        aiPrompt TEXT,
        referenceImageUri TEXT,
        type TEXT CHECK(type IN ('MANUAL', 'AI_VERIFIED')) NOT NULL,
        
        -- NOWE POLA: Harmonogram zadania
        recurrence TEXT CHECK(recurrence IN ('ALWAYS', 'DATE_RANGE')) DEFAULT 'ALWAYS',
        startDate DATE, -- Wypełnione jeśli recurrence = 'DATE_RANGE' (YYYY-MM-DD)
        endDate DATE,   -- Wypełnione jeśli recurrence = 'DATE_RANGE' (YYYY-MM-DD)
        
        deadline TIME,
        allowSkip BOOLEAN DEFAULT 0,
        isActive BOOLEAN DEFAULT 1,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. NOWA Tabela: Historia Zadań na dany dzień
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS TaskHistory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        taskId INTEGER NOT NULL,
        date DATE NOT NULL, -- Data wykonania (np. '2026-04-30')
        status TEXT CHECK(status IN ('PENDING', 'PENDING_VERIFICATION', 'COMPLETED', 'FAILED', 'SKIPPED')) DEFAULT 'PENDING',
        completedAt DATETIME,
        FOREIGN KEY(taskId) REFERENCES Tasks(id) ON DELETE CASCADE,
        UNIQUE(taskId, date) -- Zapobiega dublowaniu tego samego zadania w jednym dniu!
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS TaskProofs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        taskHistoryId INTEGER NOT NULL,
        proofType TEXT CHECK(proofType IN ('SCREENSHOT', 'CAMERA')) NOT NULL,
        imageUri TEXT NOT NULL,
        exifTimestamp DATETIME,
        aiFeedback TEXT,
        verifiedAt DATETIME,
        FOREIGN KEY(taskHistoryId) REFERENCES TaskHistory(id) ON DELETE CASCADE
      );
    `);

    // 4. Seeding testowy
    const tasksCount = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM Tasks",
    );

    if (tasksCount?.count === 0) {
      const today = new Date().toISOString().split("T")[0]; // np. '2026-04-30'
      const date = new Date();
      date.setDate(date.getDate() - 1);

      const yesterday = date.toLocaleDateString("en-CA");

      // Dodajemy zadanie STAŁE
      // const task1 = await db.runAsync(
      //   `INSERT INTO Tasks (title, type, recurrence, allowSkip) VALUES (?, ?, ?, ?)`,
      //   ["Posprzątaj biurko", "MANUAL", "ALWAYS", 1],
      // );

      // Dodajemy zadanie OKRESOWE (np. przygotowania do matury w maju)
      // const task2 = await db.runAsync(
      //   `INSERT INTO Tasks (title, type, recurrence, startDate, endDate, deadline) VALUES (?, ?, ?, ?, ?, ?)`,
      //   [
      //     "Test maturalny z matematyki",
      //     "AI_VERIFIED",
      //     "DATE_RANGE",
      //     "2026-04-01",
      //     "2026-05-30",
      //     "22:00",
      //   ],
      // );

      // const completedAt =
      //   date.toLocaleDateString("en-CA") +
      //   "T" +
      //   date.toLocaleTimeString("pl-PL", { hour12: false });

      // // Zapisujemy, że użytkownik dzisiaj już wykonał zadanie ze sprzątaniem
      // await db.runAsync(
      //   `INSERT INTO TaskHistory (taskId, date, status, completedAt) VALUES (?, ?, ?, ?)`,
      //   [task1.lastInsertRowId, yesterday, "COMPLETED", completedAt],
      // );

      // Zapisujemy, że na dzisiaj matematyka oczekuje na weryfikację
      // const history2 = await db.runAsync(
      //   `INSERT INTO TaskHistory (taskId, date, status) VALUES (?, ?, ?)`,
      //   [task2.lastInsertRowId, today, "PENDING_VERIFICATION"],
      // );

      // Dodajemy zdjęcie do dzisiejszej historii matematyki
      // await db.runAsync(
      //   `INSERT INTO TaskProofs (taskHistoryId, proofType, imageUri) VALUES (?, ?, ?)`,
      //   [history2.lastInsertRowId, "CAMERA", "file:///fake/path.jpg"],
      // );
    }
  } catch (error) {
    console.error("Błąd inicjalizacji bazy:", error);
  }
}
