// src/components/logging/DailyClockVisualization.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Milk, Moon, Droplet, TrendingUp, TrendingDown, Baby as BabyIcon } from 'lucide-react';
import type { BabyLogs } from '@/services/babyAnalytics';
import { getFeedingGuidelines, getSleepGuidelines } from '@/services/babyTargets';
import { Baby } from '@/types/baby';

interface ActivityPoint {
    time: string;
    hour: number;
    minute: number;
    type: 'feeding' | 'sleep' | 'diaper';
    label: string;
    isGood: boolean;
    reason?: string;
    duration?: number;
    endHour?: number;
    endMinute?: number;
    logData?: any;
}

interface DailyClockVisualizationProps {
    baby: Baby;
    logs: BabyLogs;
    selectedDate: string;
}

export default function DailyClockVisualization({ baby, logs, selectedDate }: DailyClockVisualizationProps) {
    const [selectedActivity, setSelectedActivity] = useState<ActivityPoint | null>(null);

    const feedingGuidelines = getFeedingGuidelines(baby);
    const sleepGuidelines = getSleepGuidelines(baby);

    const babyAgeInDays = Math.floor(
        (new Date(selectedDate).getTime() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
    );

    const getActivities = (): ActivityPoint[] => {
        const activities: ActivityPoint[] = [];

        // Add feeding logs with estimated duration
        logs.feeding
            .filter((log: any) => log.loggedAt.slice(0, 10) === selectedDate)
            .forEach((log: any) => {
                const time = log.loggedAt.slice(11, 16);
                const hour = parseInt(log.loggedAt.slice(11, 13));
                const minute = parseInt(log.loggedAt.slice(14, 16));

                const duration = log.duration || 20;
                const endTotalMinutes = (hour * 60 + minute + duration) % 1440;
                const endHour = Math.floor(endTotalMinutes / 60);
                const endMinute = endTotalMinutes % 60;

                const isNightTime = hour >= 22 || hour < 6;
                let isGood = true;
                let reason: string | undefined;

                if (isNightTime && babyAgeInDays >= 180) {
                    const nightFeedings = logs.feeding.filter((f: any) => {
                        if (f.loggedAt.slice(0, 10) !== selectedDate) return false;
                        const h = parseInt(f.loggedAt.slice(11, 13));
                        return h >= 22 || h < 6;
                    });

                    if (nightFeedings.length >= 3 && hour >= 3) {
                        isGood = false;
                        reason = `${nightFeedings.length} night feedings detected. At ${Math.floor(babyAgeInDays / 30)} months, baby may be ready for longer sleep stretches.`;
                    }
                }

                activities.push({
                    time,
                    hour,
                    minute,
                    type: 'feeding',
                    label: log.amount ? `${log.amount}ml` : 'Feed',
                    isGood,
                    reason,
                    duration,
                    endHour,
                    endMinute,
                    logData: log
                });
            });

        // Add sleep logs with end time
        logs.sleep
            .filter((log: any) => log.startTime.slice(0, 10) === selectedDate)
            .forEach((log: any) => {
                const time = log.startTime.slice(11, 16);
                const hour = parseInt(log.startTime.slice(11, 13));
                const minute = parseInt(log.startTime.slice(14, 16));
                const duration = log.duration || 0;
                const durationHours = duration / 60;

                const endTotalMinutes = (hour * 60 + minute + duration) % 1440;
                const endHour = Math.floor(endTotalMinutes / 60);
                const endMinute = endTotalMinutes % 60;

                const isNightSleep = hour >= 19 || hour < 6;
                let isGood = true;
                let reason: string | undefined;

                if (isNightSleep) {
                    if (duration < 120) {
                        isGood = false;
                        reason = `Short night sleep (${durationHours.toFixed(1)}h). Check comfort, temperature, or if baby is hungry.`;
                    }
                } else {
                    const napMin = babyAgeInDays < 30 ? 20 : 30;
                    const napMax = babyAgeInDays < 180 ? 120 : 180;

                    if (duration < napMin) {
                        isGood = false;
                        reason = `Very short nap (${durationHours.toFixed(1)}h). Baby may need help settling or could be overtired.`;
                    } else if (duration > napMax) {
                        isGood = false;
                        reason = `Long daytime nap (${durationHours.toFixed(1)}h) may affect nighttime sleep. Consider gentle wake-up.`;
                    }
                }

                activities.push({
                    time,
                    hour,
                    minute,
                    type: 'sleep',
                    label: `${durationHours.toFixed(1)}h`,
                    isGood,
                    reason,
                    duration,
                    endHour,
                    endMinute,
                    logData: log
                });
            });

        // Add diaper logs
        logs.diaper
            .filter((log: any) => log.loggedAt.slice(0, 10) === selectedDate)
            .forEach((log: any) => {
                const time = log.loggedAt.slice(11, 16);
                const hour = parseInt(log.loggedAt.slice(11, 13));
                const minute = parseInt(log.loggedAt.slice(14, 16));

                activities.push({
                    time,
                    hour,
                    minute,
                    type: 'diaper',
                    label: 'Diaper',
                    isGood: true,
                    logData: log
                });
            });

        return activities.sort((a, b) => {
            if (a.hour !== b.hour) return a.hour - b.hour;
            return a.minute - b.minute;
        });
    };

    const activities = getActivities();

    // Set default selected activity to first activity that needs improvement
    useEffect(() => {
        if (!selectedActivity && activities.length > 0) {
            const needsImprovement = activities.find(a => !a.isGood);
            setSelectedActivity(needsImprovement || activities[0]);
        }
    }, [activities, selectedActivity]);

    const getClockAngle = (hour: number, minute: number): number => {
        const totalMinutes = (hour * 60) + minute;
        const angle = (totalMinutes / (24 * 60)) * 360 - 90;
        return angle;
    };

    const getPosition = (hour: number, minute: number, radius: number) => {
        const angle = getClockAngle(hour, minute);
        const rad = (angle * Math.PI) / 180;
        return {
            x: 200 + radius * Math.cos(rad),
            y: 200 + radius * Math.sin(rad)
        };
    };

    const getColor = (type: string): string => {
        switch (type) {
            case 'feeding': return '#3B82F6';
            case 'sleep': return '#8B5CF6';
            case 'diaper': return '#F59E0B';
            default: return '#6B7280';
        }
    };

    // Get radius for each activity type (3 concentric circles)
    const getRadius = (type: string): number => {
        switch (type) {
            case 'diaper': return 180;     // Outer ring
            case 'feeding': return 160;    // Middle ring
            case 'sleep': return 140;      // Inner ring
            default: return 160;
        }
    };

    // Draw activity arcs
    const drawActivityArcs = () => {
        return activities
            .filter(activity => activity.type !== 'diaper' && activity.duration && activity.duration > 0)
            .map((activity, index) => {
                const radius = getRadius(activity.type);
                const startAngle = getClockAngle(activity.hour, activity.minute);
                const endAngle = activity.endHour !== undefined && activity.endMinute !== undefined
                    ? getClockAngle(activity.endHour, activity.endMinute)
                    : startAngle;

                const color = getColor(activity.type);

                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;

                const startX = 200 + radius * Math.cos(startRad);
                const startY = 200 + radius * Math.sin(startRad);
                const endX = 200 + radius * Math.cos(endRad);
                const endY = 200 + radius * Math.sin(endRad);

                let arcSweep = endAngle - startAngle;
                if (arcSweep < 0) arcSweep += 360;
                const largeArc = arcSweep > 180 ? 1 : 0;

                const isSelected = selectedActivity === activity;

                return (
                    <path
                        key={`arc-${index}`}
                        d={`M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY}`}
                        fill="none"
                        stroke={color}
                        strokeWidth="12"
                        strokeLinecap="round"
                        opacity={isSelected ? "1" : "0.6"}
                        className="cursor-pointer hover:opacity-100 transition-opacity"
                        onClick={() => setSelectedActivity(activity)}
                    />
                );
            });
    };

    // Draw diaper points
    const drawDiaperPoints = () => {
        return activities
            .filter(activity => activity.type === 'diaper')
            .map((activity, index) => {
                const radius = getRadius(activity.type);
                const { x, y } = getPosition(activity.hour, activity.minute, radius);
                const color = getColor(activity.type);
                const isSelected = selectedActivity === activity;

                return (
                    <circle
                        key={`diaper-${index}`}
                        cx={x}
                        cy={y}
                        r={isSelected ? "10" : "8"}
                        fill={color}
                        stroke="white"
                        strokeWidth="2"
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setSelectedActivity(activity)}
                    />
                );
            });
    };

    return (
        <>
            {/* Clock Card */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-gray-800">24-Hour Activity Clock</h3>
                    <div className="text-sm text-gray-600">
                        {new Date(selectedDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric'
                        })}
                    </div>
                </div>

                {/* Clock and Details Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Clock Visualization */}
                    <div className="lg:col-span-2">
                        <div className="flex justify-center items-center mb-6">
                            <svg width="400" height="400" viewBox="0 0 400 400" className="max-w-full">
                                {/* Background circles for each activity type */}
                                <circle cx="200" cy="200" r="180" fill="none" stroke="#FED7AA" strokeWidth="1" opacity="0.3" />
                                <circle cx="200" cy="200" r="160" fill="none" stroke="#BFDBFE" strokeWidth="1" opacity="0.3" />
                                <circle cx="200" cy="200" r="140" fill="none" stroke="#DDD6FE" strokeWidth="1" opacity="0.3" />

                                {/* Hour markers - only 12/6 AM/PM */}
                                {[0, 6, 12, 18].map((i) => {
                                    const angle = (i * 15) - 90;
                                    const rad = (angle * Math.PI) / 180;

                                    return (
                                        <g key={i}>
                                            <text
                                                x={200 + 190 * Math.cos(rad)}
                                                y={200 + 190 * Math.sin(rad) + 5}
                                                textAnchor="middle"
                                                className="text-sm fill-gray-400 font-semibold"
                                            >
                                                {i === 0 ? '12a' : i === 12 ? '12p' : i < 12 ? `${i}a` : `${i-12}p`}
                                            </text>
                                        </g>
                                    );
                                })}

                                {/* Activity arcs (3 concentric rings) */}
                                {drawActivityArcs()}

                                {/* Diaper points */}
                                {drawDiaperPoints()}
                            </svg>
                        </div>

                        {/* Legend below clock */}
                        <div className="flex items-center justify-center gap-8">
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                                    <BabyIcon className="w-5 h-5 text-orange-500" />
                                </div>
                                <span className="text-base text-gray-700 font-semibold">Diaper</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                    <Milk className="w-5 h-5 text-blue-500" />
                                </div>
                                <span className="text-base text-gray-700 font-semibold">Feed</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                                    <Moon className="w-5 h-5 text-purple-500" />
                                </div>
                                <span className="text-base text-gray-700 font-semibold">Sleep</span>
                            </div>
                        </div>
                    </div>

                    {/* Activity Detail Panel */}
                    <div className="lg:col-span-1">
                        {selectedActivity ? (
                            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border-2 border-indigo-200 h-full">
                                <div className="flex items-center gap-3 mb-4">
                                    {selectedActivity.type === 'feeding' && <Milk className="w-6 h-6 text-blue-500" />}
                                    {selectedActivity.type === 'sleep' && <Moon className="w-6 h-6 text-purple-500" />}
                                    {selectedActivity.type === 'diaper' && <Droplet className="w-6 h-6 text-orange-500" />}
                                    <div className="flex-1">
                                        <h4 className="text-lg font-bold text-gray-800 capitalize">{selectedActivity.type}</h4>
                                        <div className="text-sm text-gray-600">{selectedActivity.time}</div>
                                    </div>
                                </div>

                                {selectedActivity.endHour !== undefined && selectedActivity.endMinute !== undefined && (
                                    <div className="mb-4 pb-4 border-b border-indigo-200">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Duration:</span>
                                            <span className="font-semibold text-gray-800">
                                                {selectedActivity.type === 'sleep'
                                                    ? `${(selectedActivity.duration! / 60).toFixed(1)}h`
                                                    : `${selectedActivity.duration} min`}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm mt-2">
                                            <span className="text-gray-600">End time:</span>
                                            <span className="font-semibold text-gray-800">
                                                {String(selectedActivity.endHour).padStart(2, '0')}:{String(selectedActivity.endMinute).padStart(2, '0')}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {selectedActivity.type === 'feeding' && selectedActivity.logData && (
                                    <div className="space-y-3 mb-4">
                                        {selectedActivity.logData.amount && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Amount:</span>
                                                <span className="font-semibold text-gray-800">{selectedActivity.logData.amount}ml</span>
                                            </div>
                                        )}
                                        {selectedActivity.logData.type && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Type:</span>
                                                <span className="font-semibold text-gray-800 capitalize">{selectedActivity.logData.type}</span>
                                            </div>
                                        )}
                                        {selectedActivity.logData.notes && (
                                            <div className="pt-2">
                                                <span className="text-gray-600 text-sm block mb-1">Notes:</span>
                                                <p className="text-sm text-gray-800 bg-white rounded p-2">{selectedActivity.logData.notes}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {selectedActivity.type === 'sleep' && selectedActivity.logData && (
                                    <div className="space-y-3 mb-4">
                                        {selectedActivity.logData.quality && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Quality:</span>
                                                <span className="font-semibold text-gray-800 capitalize">{selectedActivity.logData.quality}</span>
                                            </div>
                                        )}
                                        {selectedActivity.logData.notes && (
                                            <div className="pt-2">
                                                <span className="text-gray-600 text-sm block mb-1">Notes:</span>
                                                <p className="text-sm text-gray-800 bg-white rounded p-2">{selectedActivity.logData.notes}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {selectedActivity.type === 'diaper' && selectedActivity.logData && (
                                    <div className="space-y-3 mb-4">
                                        {selectedActivity.logData.type && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Type:</span>
                                                <span className="font-semibold text-gray-800 capitalize">{selectedActivity.logData.type}</span>
                                            </div>
                                        )}
                                        {selectedActivity.logData.notes && (
                                            <div className="pt-2">
                                                <span className="text-gray-600 text-sm block mb-1">Notes:</span>
                                                <p className="text-sm text-gray-800 bg-white rounded p-2">{selectedActivity.logData.notes}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {selectedActivity.reason && (
                                    <div className="mt-4 pt-4 border-t border-indigo-200">
                                        <div className="flex items-start gap-2 p-3 bg-amber-100 rounded-lg">
                                            <TrendingDown className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <div className="text-xs font-semibold text-amber-800 mb-1">Suggestion</div>
                                                <p className="text-sm text-amber-800">{selectedActivity.reason}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200 flex items-center justify-center h-full min-h-[300px]">
                                <div className="text-center text-gray-500">
                                    <p className="text-sm">No activities yet</p>
                                    <p className="text-xs mt-2">Start logging to see details</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Activity Insights Card */}
            <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                <h4 className="text-lg font-bold text-gray-800 mb-4">Activity Insights</h4>

                <div className="space-y-3">
                    {activities.filter(a => a.isGood).length > 0 && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <div className="flex items-start gap-2">
                                <TrendingUp className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <div className="text-sm font-medium text-green-800 mb-1">Great job tracking!</div>
                                    <div className="text-xs text-green-700">
                                        {activities.filter(a => a.isGood).length} activities recorded - you're doing amazing!
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activities.filter(a => !a.isGood && a.reason).map((activity, index) => (
                        <div
                            key={index}
                            className="bg-amber-50 border border-amber-200 rounded-lg p-3 cursor-pointer hover:bg-amber-100 transition"
                            onClick={() => setSelectedActivity(activity)}
                        >
                            <div className="flex items-start gap-2">
                                <TrendingDown className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <div className="text-sm font-medium text-amber-800">
                                        {activity.time} - {activity.type === 'feeding' ? 'Feeding' : 'Sleep'}
                                    </div>
                                    <div className="text-xs text-amber-700 mt-1">{activity.reason}</div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {activities.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            <p className="text-sm">No activities recorded for this day</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}