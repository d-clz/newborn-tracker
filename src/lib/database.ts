// src/lib/database.ts
import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'newborn-tracker.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database tables
export function initDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Babies table
  db.exec(`
    CREATE TABLE IF NOT EXISTS babies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      birth_date DATE NOT NULL,
      gender TEXT,
      photo_url TEXT,
      notes TEXT,
      current_weight REAL,
      weight_unit TEXT DEFAULT 'kg',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Baby shares table - for sharing babies across users
  db.exec(`
    CREATE TABLE IF NOT EXISTS baby_shares (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      baby_id INTEGER NOT NULL,
      shared_with_user_id INTEGER NOT NULL,
      shared_by_user_id INTEGER NOT NULL,
      permission TEXT NOT NULL DEFAULT 'view',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (baby_id) REFERENCES babies(id) ON DELETE CASCADE,
      FOREIGN KEY (shared_with_user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (shared_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(baby_id, shared_with_user_id)
    )
  `);

  // Feeding logs
  db.exec(`
    CREATE TABLE IF NOT EXISTS feeding_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      baby_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      side TEXT,
      amount REAL,
      unit TEXT,
      duration INTEGER,
      notes TEXT,
      logged_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (baby_id) REFERENCES babies(id) ON DELETE CASCADE
    )
  `);

  // Create index for faster queries
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_feeding_baby_logged 
    ON feeding_logs(baby_id, logged_at DESC)
  `);

  // Diaper logs
  db.exec(`
    CREATE TABLE IF NOT EXISTS diaper_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      baby_id INTEGER NOT NULL,
      type TEXT NOT NULL, -- 'wet', 'dirty', 'both', 'dry'
      notes TEXT,
      logged_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (baby_id) REFERENCES babies(id) ON DELETE CASCADE
    )
  `);

  // Sleep logs
  db.exec(`
    CREATE TABLE IF NOT EXISTS sleep_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      baby_id INTEGER NOT NULL,
      start_time DATETIME NOT NULL,
      end_time DATETIME,
      duration INTEGER, -- minutes, calculated
      quality TEXT, -- 'good', 'fair', 'poor'
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (baby_id) REFERENCES babies(id) ON DELETE CASCADE
    )
  `);

  // Health records
  db.exec(`
    CREATE TABLE IF NOT EXISTS health_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      baby_id INTEGER NOT NULL,
      type TEXT NOT NULL, -- 'temperature', 'weight', 'height', 'medication', 'vaccination', 'doctor_visit'
      value REAL, -- numeric value for measurements
      unit TEXT, -- 'kg', 'lb', 'cm', 'in', 'F', 'C'
      notes TEXT,
      recorded_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (baby_id) REFERENCES babies(id) ON DELETE CASCADE
    )
  `);

  console.log('Database initialized successfully');
}

// Run migrations for schema updates
function runMigrations() {
  try {
    // Check if current_weight column exists
    const tableInfo = db.prepare("PRAGMA table_info(babies)").all() as any[];
    const hasCurrentWeight = tableInfo.some((col: any) => col.name === 'current_weight');

    if (!hasCurrentWeight) {
      console.log('Running migration: Adding weight columns to babies table...');

      db.exec(`
        ALTER TABLE babies ADD COLUMN current_weight REAL;
      `);
      db.exec(`
        ALTER TABLE babies ADD COLUMN weight_unit TEXT DEFAULT 'kg';
      `);

      console.log('Migration completed: Weight columns added');
    }
  } catch (error) {
    console.error('Migration error:', error);
  }
}

// Initialize on import
initDatabase();
runMigrations();

export default db;