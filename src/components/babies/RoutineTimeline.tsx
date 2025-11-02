// src/components/babies/RoutineTimeline.tsx
'use client';

import React from 'react';
import { Baby } from '@/types/baby';
import type { BabyLogs } from '@/services/babyAnalytics';
import { getRoutineGuidelinesByAge, generateRoutineByAge } from "@/services/babyTargets";

interface ActualActivity {
    time: string;
    type: 'feed' | 'sleep';
    label: string;
}

interface RoutineTimelineProps {
    baby: Baby;
    logs: BabyLogs;
    selectedDate: string;
}

export default function RoutineTimeline({ baby, logs, selectedDate }: RoutineTimelineProps) {
    const ageInDays = Math.floor(
        (Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
    );

    const guidelines = getRoutineGuidelinesByAge(ageInDays);
    const suggestedRoutine = generateRoutineByAge(ageInDays);

    const getActualActivities = (): ActualActivity[] => {
        const activities: ActualActivity[] = [];

        logs.feeding
            .filter((log: any) => log.loggedAt.slice(0, 10) === selectedDate)
            .forEach((log: any) => {
                activities.push({
                    time: log.loggedAt.slice(11, 16),
                    type: 'feed',
                    label: 'Feed'
                });
            });

        logs.sleep
            .filter((log: any) => log.startTime.slice(0, 10) === selectedDate)
            .forEach((log: any) => {
                activities.push({
                    time: log.startTime.slice(11, 16),
                    type: 'sleep',
                    label: `Sleep ${(log.duration / 60).toFixed(1)}h`
                });
            });

        return activities.sort((a, b) => a.time.localeCompare(b.time));
    };

    const actualActivities = getActualActivities();

    return (
        <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                    Suggested Daily Routine ({guidelines.ageGroup})
                </h3>
                <p className="text-sm text-gray-600">
                    Based on {guidelines.idealSchedule.feedingPattern} pattern with {guidelines.wakeWindows.min}-{guidelines.wakeWindows.max} min wake windows
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <span className="w-3 h-3 bg-indigo-500 rounded-full"></span>
                        Suggested Routine
                    </h4>
                    <div className="space-y-3">
                        {suggestedRoutine.map((item, index) => (
                            <div key={index} className="flex items-start gap-3">
                                <div className="flex-shrink-0 w-20 text-xs font-medium text-gray-600 pt-1">
                                    {item.time}
                                </div>
                                <div className="flex-1">
                                    <div className={`rounded-lg p-3 ${
                                        item.activity === 'feed' || item.activity === 'wake' ? 'bg-blue-50 border border-blue-200' :
                                            item.activity === 'play' ? 'bg-green-50 border border-green-200' :
                                                item.activity === 'sleep' ? 'bg-purple-50 border border-purple-200' :
                                                    'bg-indigo-50 border border-indigo-200'
                                    }`}>
                                        <div className="text-sm font-medium text-gray-800 capitalize mb-1">
                                            {item.activity}
                                            {item.duration && (
                                                <span className="ml-2 text-xs text-gray-600">
                                                    ({item.duration}min)
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-gray-600">
                                            {item.description}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <span className="w-3 h-3 bg-emerald-500 rounded-full"></span>
                        Actual Activity ({selectedDate})
                    </h4>
                    {actualActivities.length > 0 ? (
                        <div className="space-y-3">
                            {actualActivities.map((item, index) => (
                                <div key={index} className="flex items-start gap-3">
                                    <div className="flex-shrink-0 w-20 text-xs font-medium text-gray-600 pt-1">
                                        {item.time}
                                    </div>
                                    <div className="flex-1">
                                        <div className={`rounded-lg p-3 ${
                                            item.type === 'feed' ? 'bg-blue-100 border border-blue-300' :
                                                'bg-purple-100 border border-purple-300'
                                        }`}>
                                            <div className="text-sm font-medium text-gray-800">
                                                {item.label}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            <p className="text-sm">No activities logged yet</p>
                            <p className="text-xs mt-2">Start tracking to see your routine</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Routine Tips for {guidelines.ageGroup}</h4>
                <ul className="space-y-2">
                    {guidelines.notes.map((note, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                            <span className="text-indigo-500 mt-1">•</span>
                            <span>{note}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}