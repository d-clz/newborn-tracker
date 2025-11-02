// src/types/logging.ts

// Feeding Log
export interface FeedingLog {
    id: number;
    babyId: number;
    type: 'breast' | 'bottle' | 'solid';
    side?: 'left' | 'right' | 'both'; // For breastfeeding
    amount?: number; // ml or oz
    unit?: 'ml' | 'oz';
    duration?: number; // minutes
    notes?: string;
    loggedAt: string;
    createdAt: string;
}

export interface CreateFeedingLog {
    babyId: number;
    type: 'breast' | 'bottle' | 'solid';
    side?: 'left' | 'right' | 'both';
    amount?: number;
    unit?: 'ml' | 'oz';
    duration?: number;
    notes?: string;
    loggedAt: string;
}

// Sleep Log
export interface SleepLog {
    id: number;
    babyId: number;
    startTime: string;
    endTime?: string;
    duration?: number; // minutes, calculated
    quality: 'peaceful' | 'restless' | 'fussy' | 'normal';
    wakeStatus: 'happy' | 'cranky' | 'neutral';
    difficultyFallingAsleep: 'easy' | 'moderate' | 'hard';
    location?: 'crib' | 'bed' | 'stroller' | 'carrier' | 'other';
    notes?: string;
    loggedAt: string;
    createdAt: string;
}

export interface CreateSleepLog {
    babyId: number;
    startTime: string;
    endTime?: string;
    quality: 'peaceful' | 'restless' | 'fussy' | 'normal';
    wakeStatus?: 'happy' | 'cranky' | 'neutral';
    difficultyFallingAsleep?: 'easy' | 'moderate' | 'hard';
    location?: 'crib' | 'bed' | 'stroller' | 'carrier' | 'other';
    notes?: string;
    loggedAt: string;
}

// Diaper Log
export interface DiaperLog {
    id: number;
    babyId: number;
    type: 'wet' | 'dirty' | 'both' | 'dry';
    color?: 'yellow' | 'green' | 'brown' | 'black' | 'other';
    consistency?: 'soft' | 'firm' | 'watery' | 'normal';
    rash?: boolean;
    notes?: string;
    loggedAt: string;
    createdAt: string;
}

export interface CreateDiaperLog {
    babyId: number;
    type: 'wet' | 'dirty' | 'both' | 'dry';
    color?: 'yellow' | 'green' | 'brown' | 'black' | 'other';
    consistency?: 'soft' | 'firm' | 'watery' | 'normal';
    rash?: boolean;
    notes?: string;
    loggedAt: string;
}

// Bulk Create
export interface BulkCreateLogs {
    feeding?: CreateFeedingLog[];
    sleep?: CreateSleepLog[];
    diaper?: CreateDiaperLog[];
}

// Statistics
export interface DailyStats {
    date: string;
    babyId: number;
    feeding: {
        count: number;
        totalAmount?: number;
        totalDuration?: number;
        types: Record<string, number>;
    };
    sleep: {
        count: number;
        totalDuration: number;
        longestSleep: number;
        averageQuality: string;
    };
    diaper: {
        count: number;
        types: Record<string, number>;
    };
}