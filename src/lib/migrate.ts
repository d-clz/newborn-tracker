// src/lib/migrate.ts
import db from './database';

export function runMigrations() {
    try {
        // Check if current_weight column exists
        const tableInfo = db.prepare("PRAGMA table_info(babies)").all() as any[];
        const hasCurrentWeight = tableInfo.some(col => col.name === 'current_weight');

        if (!hasCurrentWeight) {
            console.log('Running migration: Adding weight columns to babies table...');

            db.exec(`
        ALTER TABLE babies ADD COLUMN current_weight REAL;
        ALTER TABLE babies ADD COLUMN weight_unit TEXT DEFAULT 'kg';
        ALTER TABLE feeding_logs ADD COLUMN unit TEXT;
      `);

        }
    } catch (error) {
        console.error('Migration error:', error);
    }
}