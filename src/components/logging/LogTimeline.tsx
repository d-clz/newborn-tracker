// src/components/logging/LogTimeline.tsx
'use client';

import React from 'react';
import { Milk, Moon, Baby, Trash2 } from 'lucide-react';
import { FeedingLog, SleepLog, DiaperLog } from '@/types/logging';
import { useLogging } from '@/contexts/LoggingContext';

interface LogTimelineProps {
    feeding: FeedingLog[];
    sleep: SleepLog[];
    diaper: DiaperLog[];
    selectedDate: string;
}

// Add this function at the top of LogTimeline.tsx, after imports
function formatTime(datetime: string): string {
    const hour = parseInt(datetime.slice(11, 13));
    const minute = datetime.slice(14, 16);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minute} ${period}`;
}

export default function LogTimeline({ feeding, sleep, diaper, selectedDate }: LogTimelineProps) {
    const { deleteLog } = useLogging();

    // Combine and sort all logs by time
    const allLogs = [
        ...feeding.map(log => ({ ...log, type: 'feeding' as const, sortTime: log.loggedAt })),
        ...sleep.map(log => ({ ...log, type: 'sleep' as const, sortTime: log.startTime })), // Use startTime instead
        ...diaper.map(log => ({ ...log, type: 'diaper' as const, sortTime: log.loggedAt }))
    ].filter(log => {
        const logDate = log.sortTime.slice(0, 10); // Use sortTime for filtering
        return logDate === selectedDate;
    }).sort((a, b) => b.sortTime.localeCompare(a.sortTime)); // Sort by sortTime

    const handleDelete = async (type: 'feeding' | 'sleep' | 'diaper', id: number) => {
        if (confirm('Are you sure you want to delete this log?')) {
            await deleteLog(type, id);
        }
    };

    if (allLogs.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <p className="text-gray-600">No logs for {new Date(selectedDate).toLocaleDateString()}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {allLogs.map((log) => (
                <div
                    key={`${log.type}-${log.id}`}
                    className={`bg-white rounded-xl shadow-sm p-6 border-l-4 ${
                        log.type === 'feeding' ? 'border-blue-500' :
                            log.type === 'sleep' ? 'border-indigo-500' :
                                'border-orange-500'
                    }`}
                >
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                            <div className={`p-3 rounded-lg ${
                                log.type === 'feeding' ? 'bg-blue-100' :
                                    log.type === 'sleep' ? 'bg-indigo-100' :
                                        'bg-orange-100'
                            }`}>
                                {log.type === 'feeding' && <Milk className="w-5 h-5 text-blue-600" />}
                                {log.type === 'sleep' && <Moon className="w-5 h-5 text-indigo-600" />}
                                {log.type === 'diaper' && <Baby className="w-5 h-5 text-orange-600" />}
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-semibold text-gray-800 capitalize">{log.type}</h3>
                                    <span className="text-sm text-gray-500">
                                        {log.type === 'sleep'
                                            ? formatTime((log as any).startTime)
                                            : formatTime(log.loggedAt)
                                        }
                                    </span>
                                </div>

                                {log.type === 'feeding' && (
                                    <div className="space-y-1 text-sm text-gray-600">
                                        <p>Type: <span className="font-medium capitalize">{log.type}</span></p>
                                        {log.side && <p>Side: <span className="font-medium capitalize">{log.side}</span></p>}
                                        {log.amount && <p>Amount: <span className="font-medium">{log.amount} {log.unit}</span></p>}
                                        {log.duration && <p>Duration: <span className="font-medium">{log.duration} minutes</span></p>}
                                        {log.notes && <p className="text-gray-500 italic mt-2">{log.notes}</p>}
                                    </div>
                                )}

                                {log.type === 'sleep' && (
                                    <div className="space-y-1 text-sm text-gray-600">
                                        <p>Start: <span className="font-medium">{formatTime(log.startTime)}</span></p>
                                        {log.endTime && (
                                            <p>End: <span className="font-medium">{formatTime(log.endTime)}</span></p>
                                        )}
                                        {log.duration && <p>Duration: <span className="font-medium">{Math.floor(log.duration / 60)}h {log.duration % 60}m</span></p>}
                                        <p>Quality: <span className="font-medium capitalize">{log.quality}</span></p>
                                        {log.wakeStatus && <p>Wake Status: <span className="font-medium capitalize">{log.wakeStatus}</span></p>}
                                        {log.difficultyFallingAsleep && <p>Difficulty: <span className="font-medium capitalize">{log.difficultyFallingAsleep}</span></p>}
                                        {log.location && <p>Location: <span className="font-medium capitalize">{log.location}</span></p>}
                                        {log.notes && <p className="text-gray-500 italic mt-2">{log.notes}</p>}

                                    </div>
                                )}

                                {log.type === 'diaper' && (
                                    <div className="space-y-1 text-sm text-gray-600">
                                        <p>Type: <span className="font-medium capitalize">{log.type}</span></p>
                                        {log.color && <p>Color: <span className="font-medium capitalize">{log.color}</span></p>}
                                        {log.consistency && <p>Consistency: <span className="font-medium capitalize">{log.consistency}</span></p>}
                                        {log.rash && <p className="text-red-600 font-medium">⚠️ Diaper Rash</p>}
                                        {log.notes && <p className="text-gray-500 italic mt-2">{log.notes}</p>}
                                    </div>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={() => handleDelete(log.type, log.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}