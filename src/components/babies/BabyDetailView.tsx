// src/components/babies/BabyDetailView.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, Milk, Moon, Baby as BabyIcon, Plus } from 'lucide-react';
import { useBaby } from '@/contexts/BabyContext';
import { useLogging } from '@/contexts/LoggingContext';
import DailyLogForm from '@/components/logging/DailyLogForm';
import LogTimeline from '@/components/logging/LogTimeline';
import DailyClockVisualization from '@/components/logging/DailyClockVisualization';
import BabyOverview from "@/components/babies/BabyOverview";
import DailyRoutine from "@/components/babies/DailyRoutine";

interface BabyDetailViewProps {
    babyId: number;
}

export default function BabyDetailView({ babyId }: BabyDetailViewProps) {
    const router = useRouter();
    const { babies } = useBaby();
    const { fetchLogs, logs, isLoading } = useLogging();
    const [activeTab, setActiveTab] = useState<'overview' | 'routine' | 'logs' | 'growth'>('logs');
    const [showLogForm, setShowLogForm] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));

    const baby = babies.find(b => b.id === babyId);

    useEffect(() => {
        if (baby) {
            // Fetch logs for the past 7 days
            const getLocalDate = () => {
                const now = new Date();
                const year = now.getFullYear();
                const month = String(now.getMonth() + 1).padStart(2, '0');
                const day = String(now.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            };

            const endDate = getLocalDate();
            const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            const startDate = `${sevenDaysAgo.getFullYear()}-${String(sevenDaysAgo.getMonth() + 1).padStart(2, '0')}-${String(sevenDaysAgo.getDate()).padStart(2, '0')}`;
            fetchLogs(baby.id, 'all', startDate, endDate);
        }
    }, [baby]);

    if (!baby) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Baby not found</h2>
                    <button
                        onClick={() => router.push('/home')}
                        className="text-indigo-600 hover:text-indigo-700"
                    >
                        Go back to dashboard
                    </button>
                </div>
            </div>
        );
    }

    const calculateAge = () => {
        const birth = new Date(baby.birthDate);
        const now = new Date();
        const ageInDays = Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));

        if (ageInDays < 30) {
            return `${ageInDays} days old`;
        } else if (ageInDays < 120) {
            const weeks = Math.floor(ageInDays / 7);
            return `${weeks} week${weeks > 1 ? 's' : ''} old`;
        } else if (ageInDays < 365) {
            const months = Math.floor(ageInDays / 30);
            return `${months} month${months > 1 ? 's' : ''} old`;
        } else {
            const years = Math.floor(ageInDays / 365);
            return `${years} year${years > 1 ? 's' : ''} old`;
        }
    };

    const totalLogs = logs.feeding.length + logs.sleep.length + logs.diaper.length;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center gap-4 mb-4">
                        <button
                            onClick={() => router.push('/home')}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold text-gray-800">{baby.name}</h1>
                            <p className="text-gray-600 mt-1">{calculateAge()}</p>
                        </div>
                        <button
                            onClick={() => setShowLogForm(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition font-medium"
                        >
                            <Plus className="w-5 h-5" />
                            Add Log
                        </button>
                    </div>

                    {/* Stats Summary */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-blue-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-1">
                                <Milk className="w-4 h-4 text-blue-600" />
                                <span className="text-sm text-blue-900 font-medium">Feeding</span>
                            </div>
                            <div className="text-2xl font-bold text-blue-900">{logs.feeding.length}</div>
                            <div className="text-xs text-blue-700">logs recorded</div>
                        </div>

                        <div className="bg-indigo-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-1">
                                <Moon className="w-4 h-4 text-indigo-600" />
                                <span className="text-sm text-indigo-900 font-medium">Sleep</span>
                            </div>
                            <div className="text-2xl font-bold text-indigo-900">{logs.sleep.length}</div>
                            <div className="text-xs text-indigo-700">logs recorded</div>
                        </div>

                        <div className="bg-orange-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-1">
                                <BabyIcon className="w-4 h-4 text-orange-600" />
                                <span className="text-sm text-orange-900 font-medium">Diaper</span>
                            </div>
                            <div className="text-2xl font-bold text-orange-900">{logs.diaper.length}</div>
                            <div className="text-xs text-orange-700">logs recorded</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex gap-8">
                        <button
                            onClick={() => setActiveTab('logs')}
                            className={`py-4 px-2 font-medium border-b-2 transition ${
                                activeTab === 'logs'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Activity Logs
                        </button>
                        <button
                            onClick={() => setActiveTab('routine')}
                            className={`py-4 px-2 font-medium border-b-2 transition ${
                                activeTab === 'routine'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Daily Routine
                        </button>
                        <button
                            onClick={() => setActiveTab('overview')}
                            className={`py-4 px-2 font-medium border-b-2 transition ${
                                activeTab === 'overview'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Overview
                        </button>
                        <button
                            onClick={() => setActiveTab('growth')}
                            className={`py-4 px-2 font-medium border-b-2 transition ${
                                activeTab === 'growth'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Growth & Stats
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {activeTab === 'logs' && (
                    <div className="space-y-6">
                        {/* Date Selector */}
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-800">Daily Activities</h2>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                max={new Date().toISOString().slice(0, 10)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                            />
                        </div>

                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                            </div>
                        ) : totalLogs === 0 ? (
                            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">No logs yet</h3>
                                <p className="text-gray-600 mb-6">
                                    Start tracking {baby.name}'s daily activities
                                </p>
                                <button
                                    onClick={() => setShowLogForm(true)}
                                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
                                >
                                    <Plus className="w-5 h-5" />
                                    Add First Log
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* Clock Visualization */}
                                <DailyClockVisualization logs={logs} selectedDate={selectedDate} baby={baby} />

                                {/* Activity Timeline */}
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800 mb-4">Timeline</h3>
                                    <LogTimeline
                                        feeding={logs.feeding}
                                        sleep={logs.sleep}
                                        diaper={logs.diaper}
                                        selectedDate={selectedDate}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                )}

                {activeTab === 'overview' && (
                    <BabyOverview baby={baby} logs={logs} />
                )}

                {activeTab === 'routine' && (
                    <DailyRoutine baby={baby} logs={logs} />
                )}

                {activeTab === 'growth' && (
                    <div className="bg-white rounded-xl shadow-sm p-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Coming Soon</h2>
                        <p className="text-gray-600">Growth charts and trends will appear here.</p>
                    </div>
                )}
            </div>

            {/* Daily Log Form Modal */}
            {showLogForm && (
                <DailyLogForm
                    baby={baby}
                    onClose={() => setShowLogForm(false)}
                />
            )}
        </div>
    );
}