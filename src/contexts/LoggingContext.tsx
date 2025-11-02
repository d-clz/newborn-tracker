// src/contexts/LoggingContext.tsx
'use client';

import React, { createContext, useContext, useState } from 'react';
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

interface LoggingContextType {
    logs: {
        feeding: FeedingLog[];
        sleep: SleepLog[];
        diaper: DiaperLog[];
    };
    isLoading: boolean;
    fetchLogs: (babyId: number, type: 'feeding' | 'sleep' | 'diaper' | 'all', startDate?: string, endDate?: string) => Promise<void>;
    createFeedingLog: (data: CreateFeedingLog) => Promise<boolean>;
    createSleepLog: (data: CreateSleepLog) => Promise<boolean>;
    createDiaperLog: (data: CreateDiaperLog) => Promise<boolean>;
    bulkCreateLogs: (data: BulkCreateLogs) => Promise<boolean>;
    deleteLog: (type: 'feeding' | 'sleep' | 'diaper', id: number) => Promise<boolean>;
}

const LoggingContext = createContext<LoggingContextType | null>(null);

export const useLogging = () => {
    const context = useContext(LoggingContext);
    if (!context) {
        throw new Error('useLogging must be used within LoggingProvider');
    }
    return context;
};

export const LoggingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [logs, setLogs] = useState<{
        feeding: FeedingLog[];
        sleep: SleepLog[];
        diaper: DiaperLog[];
    }>({
        feeding: [],
        sleep: [],
        diaper: []
    });
    const [isLoading, setIsLoading] = useState(false);

    const fetchLogs = async (
        babyId: number,
        type: 'feeding' | 'sleep' | 'diaper' | 'all' = 'all',
        startDate?: string,
        endDate?: string
    ) => {
        try {
            setIsLoading(true);
            const params = new URLSearchParams({ babyId: babyId.toString(), type });
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const response = await fetch(`/api/v1/logs?${params}`);
            const data: ApiResponse<any> = await response.json();

            if (data.success && data.data) {
                setLogs({
                    feeding: data.data.feeding || logs.feeding,
                    sleep: data.data.sleep || logs.sleep,
                    diaper: data.data.diaper || logs.diaper
                });
            }
        } catch (error) {
            console.error('Failed to fetch logs:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const createFeedingLog = async (data: CreateFeedingLog): Promise<boolean> => {
        try {
            const response = await fetch('/api/v1/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'feeding',
                    babyId: data.babyId,
                    side: data.side,
                    amount: data.amount,
                    unit: data.unit,
                    duration: data.duration,
                    notes: data.notes,
                    loggedAt: data.loggedAt
                }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                await fetchLogs(data.babyId, 'feeding');
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to create feeding log:', error);
            return false;
        }
    };

    const createSleepLog = async (data: CreateSleepLog): Promise<boolean> => {
        try {
            const response = await fetch('/api/v1/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'sleep',
                    babyId: data.babyId,
                    startTime: data.startTime,
                    endTime: data.endTime,
                    quality: data.quality,
                    wakeStatus: data.wakeStatus,
                    difficultyFallingAsleep: data.difficultyFallingAsleep,
                    location: data.location,
                    notes: data.notes,
                    loggedAt: data.loggedAt
                }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                await fetchLogs(data.babyId, 'sleep');
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to create sleep log:', error);
            return false;
        }
    };

    const createDiaperLog = async (data: CreateDiaperLog): Promise<boolean> => {
        try {
            const response = await fetch('/api/v1/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'diaper',
                    babyId: data.babyId,
                    color: data.color,
                    consistency: data.consistency,
                    rash: data.rash,
                    notes: data.notes,
                    loggedAt: data.loggedAt
                }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                await fetchLogs(data.babyId, 'diaper');
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to create diaper log:', error);
            return false;
        }
    };

    const bulkCreateLogs = async (data: BulkCreateLogs): Promise<boolean> => {
        try {
            const response = await fetch('/api/v1/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bulk: true, ...data }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                const babyId = data.feeding?.[0]?.babyId || data.sleep?.[0]?.babyId || data.diaper?.[0]?.babyId;
                if (babyId) {
                    await fetchLogs(babyId, 'all');
                }
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to create bulk logs:', error);
            return false;
        }
    };

    const deleteLog = async (type: 'feeding' | 'sleep' | 'diaper', id: number): Promise<boolean> => {
        try {
            const response = await fetch(`/api/v1/logs?type=${type}&id=${id}`, {
                method: 'DELETE',
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                setLogs(prev => ({
                    ...prev,
                    [type]: prev[type].filter((log: any) => log.id !== id)
                }));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to delete log:', error);
            return false;
        }
    };

    return (
        <LoggingContext.Provider
            value={{
                logs,
                isLoading,
                fetchLogs,
                createFeedingLog,
                createSleepLog,
                createDiaperLog,
                bulkCreateLogs,
                deleteLog,
            }}
        >
            {children}
        </LoggingContext.Provider>
    );
};