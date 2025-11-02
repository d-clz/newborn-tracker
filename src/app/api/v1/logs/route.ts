// src/app/api/v1/logs/route.ts
import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/database';
import { getSessionUserId } from '@/lib/auth';
import { ApiResponse } from '@/types/api';
import {
    FeedingLog,
    SleepLog,
    DiaperLog,
    CreateFeedingLog,
    CreateSleepLog,
    CreateDiaperLog,
    BulkCreateLogs
} from '@/types/logging';

// GET /api/v1/logs?babyId=X&type=feeding&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
export async function GET(request: NextRequest) {
    try {
        const userId = await getSessionUserId();
        if (!userId) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authenticated'
            }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const babyId = searchParams.get('babyId');
        const type = searchParams.get('type') as 'feeding' | 'sleep' | 'diaper' | 'all';
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        if (!babyId) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Baby ID is required'
            }, { status: 400 });
        }

        // Check access
        const hasAccess = await checkBabyAccess(userId, parseInt(babyId));
        if (!hasAccess) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authorized'
            }, { status: 403 });
        }

        const logs: any = {};

        if (type === 'feeding' || type === 'all') {
            logs.feeding = await getFeedingLogs(parseInt(babyId), startDate); // remove end date filter to get latest log for predict
        }

        if (type === 'sleep' || type === 'all') {
            logs.sleep = await getSleepLogs(parseInt(babyId), startDate, endDate);
        }

        if (type === 'diaper' || type === 'all') {
            logs.diaper = await getDiaperLogs(parseInt(babyId), startDate, endDate);
        }

        return NextResponse.json<ApiResponse>({
            success: true,
            data: logs
        });

    } catch (error) {
        console.error('Get logs error:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error'
        }, { status: 500 });
    }
}

// POST /api/v1/logs - Create single or bulk logs
export async function POST(request: NextRequest) {
    try {
        const userId = await getSessionUserId();
        if (!userId) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authenticated'
            }, { status: 401 });
        }

        const body = await request.json();
        const { type, bulk } = body;

        if (bulk) {
            // Bulk create
            return await handleBulkCreate(userId, body as BulkCreateLogs);
        } else {
            // Single create
            return await handleSingleCreate(userId, type, body);
        }

    } catch (error) {
        console.error('Create log error:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error'
        }, { status: 500 });
    }
}

// DELETE /api/v1/logs?type=feeding&id=X
export async function DELETE(request: NextRequest) {
    try {
        const userId = await getSessionUserId();
        if (!userId) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authenticated'
            }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type') as 'feeding' | 'sleep' | 'diaper';
        const id = searchParams.get('id');

        if (!type || !id) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Type and ID are required'
            }, { status: 400 });
        }

        const table = `${type}_logs`;

        // Check ownership
        const log = db.prepare(`SELECT baby_id FROM ${table} WHERE id = ?`).get(id) as any;
        if (!log) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Log not found'
            }, { status: 404 });
        }

        const hasAccess = await checkBabyAccess(userId, log.baby_id);
        if (!hasAccess) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authorized'
            }, { status: 403 });
        }

        db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);

        return NextResponse.json<ApiResponse>({
            success: true,
            message: 'Log deleted successfully'
        });

    } catch (error) {
        console.error('Delete log error:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error'
        }, { status: 500 });
    }
}

// Helper functions
async function checkBabyAccess(userId: number, babyId: number): Promise<boolean> {
    const access = db.prepare(`
    SELECT id FROM babies WHERE id = ? AND user_id = ?
    UNION
    SELECT b.id FROM babies b
    INNER JOIN baby_shares bs ON b.id = bs.baby_id
    WHERE b.id = ? AND bs.shared_with_user_id = ? AND bs.permission = 'edit'
  `).get(babyId, userId, babyId, userId);

    return !!access;
}

function getFeedingLogs(babyId: number, startDate?: string | null, endDate?: string | null): FeedingLog[] {
    let query = `
    SELECT 
      id, baby_id as babyId, type, side, amount, unit, duration, notes,
      logged_at as loggedAt, created_at as createdAt
    FROM feeding_logs
    WHERE baby_id = ?
  `;
    const params: any[] = [babyId];

    if (startDate) {
        query += ` AND DATE(logged_at) >= ?`;
        params.push(startDate);
    }
    if (endDate) {
        query += ` AND DATE(logged_at) <= ?`;
        params.push(endDate);
    }

    query += ` ORDER BY logged_at DESC`;

    return db.prepare(query).all(...params) as FeedingLog[];
}

function getSleepLogs(babyId: number, startDate?: string | null, endDate?: string | null): SleepLog[] {
    let query = `
    SELECT 
      id, baby_id as babyId, start_time as startTime, end_time as endTime,
      duration, quality, wake_status as wakeStatus,
      location, notes, logged_at as loggedAt, created_at as createdAt
    FROM sleep_logs
    WHERE baby_id = ?
  `;
    const params: any[] = [babyId];

    if (startDate) {
        query += ` AND DATE(start_time) >= ?`;
        params.push(startDate);
    }
    if (endDate) {
        query += ` AND DATE(start_time) <= ?`;
        params.push(endDate);
    }

    query += ` ORDER BY start_time DESC`;

    return db.prepare(query).all(...params) as SleepLog[];
}

function getDiaperLogs(babyId: number, startDate?: string | null, endDate?: string | null): DiaperLog[] {
    let query = `
    SELECT 
      id, baby_id as babyId,
      logged_at as loggedAt, created_at as createdAt
    FROM diaper_logs
    WHERE baby_id = ?
  `;
    const params: any[] = [babyId];

    if (startDate) {
        query += ` AND DATE(logged_at) >= ?`;
        params.push(startDate);
    }
    if (endDate) {
        query += ` AND DATE(logged_at) <= ?`;
        params.push(endDate);
    }

    query += ` ORDER BY logged_at DESC`;

    return db.prepare(query).all(...params) as DiaperLog[];
}

async function handleSingleCreate(userId: number, type: string, data: any) {
    const hasAccess = await checkBabyAccess(userId, data.babyId);
    if (!hasAccess) {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Not authorized'
        }, { status: 403 });
    }

    let result;

    if (type === 'feeding') {
        result = createFeedingLog(data as CreateFeedingLog);
    } else if (type === 'sleep') {
        result = createSleepLog(data as CreateSleepLog);
    } else if (type === 'diaper') {
        result = createDiaperLog(data as CreateDiaperLog);
    } else {
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Invalid log type'
        }, { status: 400 });
    }

    return NextResponse.json<ApiResponse>({
        success: true,
        data: result,
        message: 'Log created successfully'
    }, { status: 201 });
}

async function handleBulkCreate(userId: number, data: BulkCreateLogs) {
    const results: any = {};

    if (data.feeding && data.feeding.length > 0) {
        // Check access for first item (assume same baby for bulk)
        const hasAccess = await checkBabyAccess(userId, data.feeding[0].babyId);
        if (!hasAccess) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authorized'
            }, { status: 403 });
        }

        results.feeding = data.feeding.map(log => createFeedingLog(log));
    }

    if (data.sleep && data.sleep.length > 0) {
        const hasAccess = await checkBabyAccess(userId, data.sleep[0].babyId);
        if (!hasAccess) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authorized'
            }, { status: 403 });
        }

        results.sleep = data.sleep.map(log => createSleepLog(log));
    }

    if (data.diaper && data.diaper.length > 0) {
        const hasAccess = await checkBabyAccess(userId, data.diaper[0].babyId);
        if (!hasAccess) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Not authorized'
            }, { status: 403 });
        }

        results.diaper = data.diaper.map(log => createDiaperLog(log));
    }

    return NextResponse.json<ApiResponse>({
        success: true,
        data: results,
        message: 'Bulk logs created successfully'
    }, { status: 201 });
}

function createFeedingLog(data: CreateFeedingLog): FeedingLog {
    const result = db.prepare(`
    INSERT INTO feeding_logs (baby_id, type, side, amount, unit, duration, notes, logged_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
        data.babyId,
        data.type,
        data.side || null,
        data.amount || null,
        data.unit || null,
        data.duration || null,
        data.notes || null,
        data.loggedAt
    );

    return db.prepare(`
    SELECT 
      id, baby_id as babyId, type, side, amount, unit, duration, notes,
      logged_at as loggedAt, created_at as createdAt
    FROM feeding_logs WHERE id = ?
  `).get(result.lastInsertRowid) as FeedingLog;
}

function createSleepLog(data: CreateSleepLog): SleepLog {
    let duration = null;

    if (data.endTime) {
        let diff = new Date(data.endTime).getTime() - new Date(data.startTime).getTime();

        // If duration is negative, end time is next day - add 24 hours
        if (diff < 0) {
            diff += 24 * 60 * 60 * 1000; // Add 24 hours in milliseconds
        }

        duration = Math.floor(diff / 60000); // Convert to minutes
    }

    const result = db.prepare(`
    INSERT INTO sleep_logs (
      baby_id, start_time, end_time, duration, quality, wake_status,
      difficulty_falling_asleep, location, notes, logged_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
        data.babyId,
        data.startTime,
        data.endTime || null,
        duration,
        data.quality,
        data.wakeStatus || null,
        data.difficultyFallingAsleep || null,
        data.location || null,
        data.notes || null,
        data.loggedAt
    );

    return db.prepare(`
    SELECT 
      id, baby_id as babyId, start_time as startTime, end_time as endTime,
      duration, quality, wake_status as wakeStatus,
      difficulty_falling_asleep as difficultyFallingAsleep,
      location, notes, logged_at as loggedAt, created_at as createdAt
    FROM sleep_logs WHERE id = ?
  `).get(result.lastInsertRowid) as SleepLog;
}

function createDiaperLog(data: CreateDiaperLog): DiaperLog {
    const result = db.prepare(`
    INSERT INTO diaper_logs (baby_id, type, color, consistency, rash, notes, logged_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
        data.babyId,
        data.type,
        data.color || null,
        data.consistency || null,
        data.rash ? 1 : 0,
        data.notes || null,
        data.loggedAt
    );

    return db.prepare(`
    SELECT 
      id, baby_id as babyId, type, color, consistency, rash, notes,
      logged_at as loggedAt, created_at as createdAt
    FROM diaper_logs WHERE id = ?
  `).get(result.lastInsertRowid) as DiaperLog;
}