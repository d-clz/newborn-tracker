// src/components/babies/BabyOverview.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Baby } from '@/types/baby';
import { Milk, Moon, Baby as BabyIcon, TrendingUp, TrendingDown, AlertCircle, CheckCircle, Zap } from 'lucide-react';
import {
    calculateWeeklyStats,
    generateWeeklyInsights,
    detectGrowthSpurt,
    type WeeklyStats,
    type BabyLogs
} from '@/services/babyAnalytics';

interface BabyOverviewProps {
    baby: Baby;
    logs: BabyLogs;
}

export default function BabyOverview({ baby, logs }: BabyOverviewProps) {
    const [statistics, setStatistics] = useState<WeeklyStats | null>(null);

    useEffect(() => {
        const stats = calculateWeeklyStats(logs);
        setStatistics(stats);
    }, [logs]);

    const getComparisonIcon = (actual: number, min: number, max: number) => {
        if (actual < min) return <TrendingDown className="w-5 h-5 text-orange-500" />;
        if (actual > max) return <TrendingUp className="w-5 h-5 text-blue-500" />;
        return <CheckCircle className="w-5 h-5 text-green-500" />;
    };

    const getComparisonText = (actual: number, min: number, max: number, unit: string) => {
        if (actual < min) return `Below recommended (${min}-${max} ${unit})`;
        if (actual > max) return `Above recommended (${min}-${max} ${unit})`;
        return `Within recommended range (${min}-${max} ${unit})`;
    };

    const suggestions = statistics ? generateWeeklyInsights(baby, statistics) : [];
    const growthSpurt = detectGrowthSpurt(logs);

    if (!statistics) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Growth Spurt Detection */}
            {growthSpurt.isLikely && growthSpurt.confidence !== 'low' && (
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
                    <div className="flex items-start gap-4">
                        <div className="bg-purple-100 p-3 rounded-lg">
                            <Zap className="w-6 h-6 text-purple-600" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg font-bold text-purple-900">Growth Spurt Detected!</h3>
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    growthSpurt.confidence === 'high' ? 'bg-purple-200 text-purple-800' :
                                        'bg-purple-100 text-purple-700'
                                }`}>
                                    {growthSpurt.confidence} confidence
                                </span>
                            </div>
                            <p className="text-sm text-purple-800 mb-3">
                                Your baby may be experiencing a growth spurt. This is completely normal and typically lasts 2-3 days.
                            </p>
                            <div className="space-y-1">
                                <p className="text-xs font-semibold text-purple-700 uppercase">Indicators:</p>
                                {growthSpurt.indicators.map((indicator, index) => (
                                    <div key={index} className="flex items-start gap-2 text-sm text-purple-700">
                                        <span className="text-purple-400">•</span>
                                        <span>{indicator}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Feeding Summary */}
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-blue-100 p-3 rounded-lg">
                            <Milk className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">Feeding</h3>
                            <p className="text-sm text-gray-500">Last 7 days</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div>
                            <span className="text-sm text-gray-600">Avg per day</span>
                            <div className="text-2xl font-bold text-gray-800">
                                {statistics.avgFeedingsPerDay.toFixed(1)}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                Total: {statistics.totalFeedings} feedings
                            </div>
                        </div>

                        {statistics.avgFeedingAmount > 0 && (
                            <div className="pt-3 border-t border-gray-100">
                                <span className="text-sm text-gray-600">Avg amount</span>
                                <div className="text-lg font-semibold text-gray-800">
                                    {statistics.avgFeedingAmount.toFixed(0)} ml
                                </div>
                            </div>
                        )}

                        {statistics.avgFeedingDuration > 0 && (
                            <div className="pt-3 border-t border-gray-100">
                                <span className="text-sm text-gray-600">Avg duration</span>
                                <div className="text-lg font-semibold text-gray-800">
                                    {statistics.avgFeedingDuration.toFixed(0)} min
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sleep Summary */}
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-indigo-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-indigo-100 p-3 rounded-lg">
                            <Moon className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">Sleep</h3>
                            <p className="text-sm text-gray-500">Last 7 days</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div>
                            <span className="text-sm text-gray-600">Avg per day</span>
                            <div className="text-2xl font-bold text-gray-800">
                                {statistics.avgSleepHoursPerDay.toFixed(1)}h
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                Total: {statistics.totalSleepHours.toFixed(1)}h
                            </div>
                        </div>

                        <div className="pt-3 border-t border-gray-100">
                            <span className="text-sm text-gray-600">Longest stretch</span>
                            <div className="text-lg font-semibold text-gray-800">
                                {statistics.longestSleepStretch.toFixed(1)}h
                            </div>
                        </div>
                    </div>
                </div>

                {/* Diaper Summary */}
                <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-orange-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-orange-100 p-3 rounded-lg">
                            <BabyIcon className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">Diaper</h3>
                            <p className="text-sm text-gray-500">Last 7 days</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div>
                            <span className="text-sm text-gray-600">Avg per day</span>
                            <div className="text-2xl font-bold text-gray-800">
                                {statistics.avgDiapersPerDay.toFixed(1)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Insights & Suggestions */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Insights & Suggestions</h3>
                <div className="space-y-3">
                    {suggestions.map((suggestion, index) => (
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

            {/* Disclaimer */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                        <strong>Note:</strong> These insights are based on general guidelines and your baby's recent activity. Every baby is unique. Always consult your pediatrician for personalized medical advice.
                    </div>
                </div>
            </div>
        </div>
    );
}