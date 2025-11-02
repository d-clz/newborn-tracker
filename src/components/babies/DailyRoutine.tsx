// src/components/babies/DailyRoutine.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Baby } from '@/types/baby';
import { Milk, Moon, Baby as BabyIcon, AlertCircle, CheckCircle, Calendar } from 'lucide-react';
import {
    calculateDailyStats,
    generateSleepRecommendations,
    generateFeedingRecommendations,
    type DailyStats,
    type BabyLogs
} from '@/services/babyAnalytics';
import RoutineTimeline from './RoutineTimeline';

interface DailyRoutineProps {
    baby: Baby;
    logs: BabyLogs;
}

export default function DailyRoutine({ baby, logs }: DailyRoutineProps) {
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));
    const [dailyStats, setDailyStats] = useState<DailyStats | null>(null);

    useEffect(() => {
        const stats = calculateDailyStats(logs, selectedDate);
        setDailyStats(stats);
    }, [logs, selectedDate]);

    const getRoutineQuality = (): { score: number; level: string; color: string } => {
        if (!dailyStats) return { score: 0, level: 'Unknown', color: 'gray' };

        let score = 0;
        let maxScore = 0;

        // Check feeding frequency (30 points)
        maxScore += 30;
        const feedingMin = 6;
        const feedingMax = 8;
        if (dailyStats.feedingCount >= feedingMin && dailyStats.feedingCount <= feedingMax) {
            score += 30;
        } else if (dailyStats.feedingCount >= feedingMin - 1 && dailyStats.feedingCount <= feedingMax + 1) {
            score += 20;
        } else {
            score += 10;
        }

        // Check sleep duration (40 points)
        maxScore += 40;
        const sleepHours = dailyStats.totalSleepMinutes / 60;
        const sleepMin = 14;
        const sleepMax = 17;
        if (sleepHours >= sleepMin && sleepHours <= sleepMax) {
            score += 40;
        } else if (sleepHours >= sleepMin - 1 && sleepHours <= sleepMax + 1) {
            score += 25;
        } else {
            score += 10;
        }

        // Check diaper output (20 points)
        maxScore += 20;
        if (dailyStats.diaperCount >= 6) {
            score += 20;
        } else if (dailyStats.diaperCount >= 4) {
            score += 15;
        } else {
            score += 5;
        }

        // Check routine consistency (10 points)
        maxScore += 10;
        if (dailyStats.feedingIntervals.length > 0) {
            const avgInterval = dailyStats.feedingIntervals.reduce((a, b) => a + b, 0) / dailyStats.feedingIntervals.length;
            const variance = dailyStats.feedingIntervals.reduce((sum, interval) =>
                sum + Math.pow(interval - avgInterval, 2), 0) / dailyStats.feedingIntervals.length;
            const stdDev = Math.sqrt(variance);

            if (stdDev < 30) score += 10;
            else if (stdDev < 60) score += 7;
            else score += 3;
        }

        const percentage = Math.round((score / maxScore) * 100);

        if (percentage >= 85) return { score: percentage, level: 'Excellent', color: 'green' };
        if (percentage >= 70) return { score: percentage, level: 'Good', color: 'blue' };
        if (percentage >= 50) return { score: percentage, level: 'Fair', color: 'yellow' };
        return { score: percentage, level: 'Needs Improvement', color: 'orange' };
    };

    const routineQuality = getRoutineQuality();

    const sleepSuggestions = dailyStats
        ? generateSleepRecommendations(baby, logs, selectedDate, dailyStats)
        : [];

    const feedingSuggestions = dailyStats
        ? generateFeedingRecommendations(baby, logs, selectedDate, dailyStats)
        : [];

    return (
        <div className="space-y-6">
            {/* Date Selector */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Calendar className="w-6 h-6 text-indigo-600" />
                        <h3 className="text-lg font-bold text-gray-800">Select Date</h3>
                    </div>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        max={new Date().toISOString().slice(0, 10)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
            </div>

            {/* Routine Timeline - NEW COMPONENT */}
            <RoutineTimeline baby={baby} logs={logs} selectedDate={selectedDate} />

            {/* Routine Quality Score */}
            {dailyStats && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Daily Routine Quality</h3>
                    <div className="flex items-center gap-6">
                        <div className="flex-shrink-0">
                            <div className={`w-32 h-32 rounded-full flex items-center justify-center bg-${routineQuality.color}-100`}>
                                <div className="text-center">
                                    <div className={`text-3xl font-bold text-${routineQuality.color}-700`}>
                                        {routineQuality.score}%
                                    </div>
                                    <div className={`text-sm font-medium text-${routineQuality.color}-600`}>
                                        {routineQuality.level}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 grid grid-cols-3 gap-4">
                            <div className="text-center p-4 bg-gray-50 rounded-lg">
                                <Milk className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                                <div className="text-2xl font-bold text-gray-800">{dailyStats.feedingCount}</div>
                                <div className="text-xs text-gray-600">Feedings</div>
                            </div>
                            <div className="text-center p-4 bg-gray-50 rounded-lg">
                                <Moon className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
                                <div className="text-2xl font-bold text-gray-800">
                                    {(dailyStats.totalSleepMinutes / 60).toFixed(1)}h
                                </div>
                                <div className="text-xs text-gray-600">Total Sleep</div>
                            </div>
                            <div className="text-center p-4 bg-gray-50 rounded-lg">
                                <BabyIcon className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                                <div className="text-2xl font-bold text-gray-800">{dailyStats.diaperCount}</div>
                                <div className="text-xs text-gray-600">Diapers</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Visual Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sleep/Wake Time Pie Chart */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Sleep vs Wake Time</h3>
                    {dailyStats && dailyStats.totalSleepMinutes > 0 ? (
                        <div className="flex flex-col items-center">
                            <div className="relative w-48 h-48">
                                <svg viewBox="0 0 100 100" className="transform -rotate-90">
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="40"
                                        fill="none"
                                        stroke="#FED7AA"
                                        strokeWidth="20"
                                    />
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="40"
                                        fill="none"
                                        stroke="#818CF8"
                                        strokeWidth="20"
                                        strokeDasharray={`${(dailyStats.totalSleepMinutes / 1440) * 251.2} 251.2`}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-gray-800">
                                            {((dailyStats.totalSleepMinutes / 1440) * 100).toFixed(0)}%
                                        </div>
                                        <div className="text-xs text-gray-500">Asleep</div>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 space-y-2 w-full">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 bg-indigo-400 rounded"></div>
                                        <span className="text-sm text-gray-700">Sleep</span>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-800">
                                        {(dailyStats.totalSleepMinutes / 60).toFixed(1)}h
                                        ({((dailyStats.totalSleepMinutes / 1440) * 100).toFixed(0)}%)
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 bg-orange-300 rounded"></div>
                                        <span className="text-sm text-gray-700">Wake</span>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-800">
                                        {((1440 - dailyStats.totalSleepMinutes) / 60).toFixed(1)}h
                                        ({(((1440 - dailyStats.totalSleepMinutes) / 1440) * 100).toFixed(0)}%)
                                    </span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-48 text-gray-500">
                            No sleep data for this day
                        </div>
                    )}
                </div>

                {/* Feeding Breakdown Bar Chart */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Feeding Breakdown</h3>
                    {dailyStats && dailyStats.feedingCount > 0 ? (
                        <div className="space-y-4">
                            {(() => {
                                const dayFeedings = logs.feeding.filter((log: any) => log.loggedAt.slice(0, 10) === selectedDate);
                                const totalAmount = dayFeedings.reduce((sum: number, log: any) => sum + (log.amount || 0), 0);
                                const avgAmount = dayFeedings.filter((log: any) => log.amount).length > 0
                                    ? totalAmount / dayFeedings.filter((log: any) => log.amount).length
                                    : 0;
                                const totalDuration = dayFeedings.reduce((sum: number, log: any) => sum + (log.duration || 0), 0);
                                const avgDuration = dayFeedings.filter((log: any) => log.duration).length > 0
                                    ? totalDuration / dayFeedings.filter((log: any) => log.duration).length
                                    : 0;

                                const morning = dayFeedings.filter((log: any) => {
                                    const hour = parseInt(log.loggedAt.slice(11, 13));
                                    return hour >= 6 && hour < 12;
                                }).length;
                                const afternoon = dayFeedings.filter((log: any) => {
                                    const hour = parseInt(log.loggedAt.slice(11, 13));
                                    return hour >= 12 && hour < 18;
                                }).length;
                                const evening = dayFeedings.filter((log: any) => {
                                    const hour = parseInt(log.loggedAt.slice(11, 13));
                                    return hour >= 18 && hour < 24;
                                }).length;
                                const night = dayFeedings.filter((log: any) => {
                                    const hour = parseInt(log.loggedAt.slice(11, 13));
                                    return hour >= 0 && hour < 6;
                                }).length;

                                const maxCount = Math.max(morning, afternoon, evening, night, 1);

                                return (
                                    <>
                                        <div className="space-y-3">
                                            <div>
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm text-gray-600">Morning (6AM-12PM)</span>
                                                    <span className="text-sm font-semibold text-gray-800">{morning}</span>
                                                </div>
                                                <div className="h-6 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-yellow-400"
                                                        style={{ width: `${(morning / maxCount) * 100}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm text-gray-600">Afternoon (12PM-6PM)</span>
                                                    <span className="text-sm font-semibold text-gray-800">{afternoon}</span>
                                                </div>
                                                <div className="h-6 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-orange-400"
                                                        style={{ width: `${(afternoon / maxCount) * 100}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm text-gray-600">Evening (6PM-12AM)</span>
                                                    <span className="text-sm font-semibold text-gray-800">{evening}</span>
                                                </div>
                                                <div className="h-6 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-indigo-400"
                                                        style={{ width: `${(evening / maxCount) * 100}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm text-gray-600">Night (12AM-6AM)</span>
                                                    <span className="text-sm font-semibold text-gray-800">{night}</span>
                                                </div>
                                                <div className="h-6 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-blue-500"
                                                        style={{ width: `${(night / maxCount) * 100}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-gray-200 grid grid-cols-2 gap-4">
                                            {avgAmount > 0 && (
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-gray-800">{avgAmount.toFixed(0)}</div>
                                                    <div className="text-xs text-gray-500">Avg ml/feeding</div>
                                                </div>
                                            )}
                                            {avgDuration > 0 && (
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-gray-800">{avgDuration.toFixed(0)}</div>
                                                    <div className="text-xs text-gray-500">Avg min/feeding</div>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-48 text-gray-500">
                            No feeding data for this day
                        </div>
                    )}
                </div>
            </div>

            {/* Optimization & Recommendations */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Daily Optimization & Recommendations</h3>

                {/* Sleep Section */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <Moon className="w-5 h-5 text-indigo-600" />
                        <h4 className="text-lg font-semibold text-gray-800">Sleep</h4>
                    </div>
                    <div className="space-y-3">
                        {sleepSuggestions.map((suggestion, index) => (
                            <div
                                key={index}
                                className={`flex items-start gap-3 p-4 rounded-lg ${
                                    suggestion.type === 'success' ? 'bg-green-50 border border-green-200' :
                                        suggestion.type === 'warning' ? 'bg-orange-50 border border-orange-200' :
                                            'bg-blue-50 border border-blue-200'
                                }`}
                            >
                                {suggestion.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
                                {suggestion.type === 'warning' && <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />}
                                {suggestion.type === 'info' && <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />}
                                <p className={`text-sm ${
                                    suggestion.type === 'success' ? 'text-green-800' :
                                        suggestion.type === 'warning' ? 'text-orange-800' :
                                            'text-blue-800'
                                }`}>
                                    {suggestion.message}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Feeding Section */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <Milk className="w-5 h-5 text-blue-600" />
                        <h4 className="text-lg font-semibold text-gray-800">Feeding</h4>
                    </div>
                    <div className="space-y-3">
                        {feedingSuggestions.map((suggestion, index) => (
                            <div
                                key={index}
                                className={`flex items-start gap-3 p-4 rounded-lg ${
                                    suggestion.type === 'success' ? 'bg-green-50 border border-green-200' :
                                        suggestion.type === 'warning' ? 'bg-orange-50 border border-orange-200' :
                                            'bg-blue-50 border border-blue-200'
                                }`}
                            >
                                {suggestion.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
                                {suggestion.type === 'warning' && <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />}
                                {suggestion.type === 'info' && <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />}
                                <p className={`text-sm ${
                                    suggestion.type === 'success' ? 'text-green-800' :
                                        suggestion.type === 'warning' ? 'text-orange-800' :
                                            'text-blue-800'
                                }`}>
                                    {suggestion.message}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                        <strong>Note:</strong> This analysis is based on general pediatric guidelines. Every baby is unique and may have different needs. Always consult your pediatrician for personalized advice.
                    </div>
                </div>
            </div>
        </div>
    );
}