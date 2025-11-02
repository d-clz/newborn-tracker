// src/components/babies/BabyCard.tsx
'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
    Baby as BabyIcon,
    Edit,
    Trash2,
    Share2,
    X,
    BookOpen,
    Clock,
    Droplet,
    Moon,
    Milk
} from 'lucide-react';
import { Baby } from '@/types/baby';
import { FeedingLog, SleepLog, DiaperLog } from '@/types/logging';
import { useBaby } from '@/contexts/BabyContext';
import { useAuth } from '@/contexts/AuthContext';
import { predictNextFeeding, detectGrowthSpurt } from '@/services/babyAnalytics';
import { calculateDailyTargets, calculateCurrentProgress } from '@/services/babyTargets';

interface BabyCardProps {
    baby: Baby;
    logs: {
        feeding: FeedingLog[];
        sleep: SleepLog[];
        diaper: DiaperLog[];
    };
    onEdit: (baby: Baby) => void;
    onViewReferences: (baby: Baby) => void;
}

export default function BabyCard({ baby, logs, onEdit, onViewReferences }: BabyCardProps) {
    const router = useRouter();
    const { deleteBaby, shareBaby } = useBaby();
    const { currentUser } = useAuth();

    const [showShareModal, setShowShareModal] = useState(false);
    const [shareEmail, setShareEmail] = useState('');
    const [sharePermission, setSharePermission] = useState<'view' | 'edit'>('view');
    const [shareError, setShareError] = useState('');

    const isOwner = currentUser ? baby.userId === currentUser.id : false;

    const age = useMemo(() => {
        const ageInDays = Math.floor((Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24));

        if (ageInDays < 30) return `${ageInDays} day${ageInDays !== 1 ? 's' : ''}`;
        if (ageInDays < 120) return `${Math.floor(ageInDays / 7)} week${Math.floor(ageInDays / 7) !== 1 ? 's' : ''}`;
        if (ageInDays < 365) return `${Math.floor(ageInDays / 30)} month${Math.floor(ageInDays / 30) !== 1 ? 's' : ''}`;
        return `${Math.floor(ageInDays / 365)} year${Math.floor(ageInDays / 365) !== 1 ? 's' : ''}`;
    }, [baby.birthDate]);

    const predictions = useMemo(() => ({
        nextFeeding: logs.feeding.length > 0 ? predictNextFeeding(logs.feeding) : null,
        growthSpurt: logs.feeding.length > 0 ? detectGrowthSpurt(logs) : null,
    }), [logs]);

    // Calculate personalized daily targets based on age, weight, and historical data
    const dailyTargets = useMemo(() =>
            calculateDailyTargets(baby, logs),
        [baby, logs]
    );

    // Calculate current progress from today's logs
    const currentProgress = useMemo(() =>
            calculateCurrentProgress(logs),
        [logs]
    );

    const handleShare = async () => {
        setShareError('');
        if (!shareEmail) {
            setShareError('Please enter an email');
            return;
        }

        const success = await shareBaby(baby.id, { email: shareEmail, permission: sharePermission });
        if (success) {
            setShowShareModal(false);
            setShareEmail('');
            alert('Baby profile shared successfully!');
        } else {
            setShareError('Failed to share. User may not exist or already has access.');
        }
    };

    const handleDelete = async () => {
        if (confirm(`Are you sure you want to delete ${baby.name}'s profile?`)) {
            await deleteBaby(baby.id);
        }
    };

    const getProgressColor = (current: number, target: number) => {
        const percentage = (current / target) * 100;
        if (percentage >= 100) return 'text-green-600';
        if (percentage >= 75) return 'text-blue-600';
        if (percentage >= 50) return 'text-yellow-600';
        return 'text-gray-400';
    };

    const ProgressBar = ({ current, target, color }: { current: number; target: number; color: string }) => {
        const percentage = Math.min((current / target) * 100, 100);
        return (
            <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                    className={`h-2 rounded-full transition-all ${
                        percentage >= 100 ? 'bg-green-500' :
                            percentage >= 75 ? 'bg-blue-500' :
                                percentage >= 50 ? 'bg-yellow-500' : 'bg-gray-400'
                    }`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        );
    };

    return (
        <>
            <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden">
                {/* Header */}
                <div className="p-5">
                    <div className="flex items-start justify-between">
                        <div
                            onClick={() => router.push(`/babies/${baby.id}`)}
                            className="flex items-center gap-3 cursor-pointer flex-1"
                        >
                            <div className="bg-pink-100 p-2.5 rounded-full">
                                <BabyIcon className="w-5 h-5 text-pink-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">{baby.name}</h3>
                                <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                                    <span>{age}</span>
                                    {baby.gender && <span className="capitalize">• {baby.gender}</span>}
                                    {!isOwner && <span className="text-blue-600">• Shared</span>}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-1">
                            <button
                                onClick={() => onEdit(baby)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition"
                                title="Edit"
                            >
                                <Edit className="w-4 h-4" />
                            </button>
                            {isOwner && (
                                <>
                                    <button
                                        onClick={() => setShowShareModal(true)}
                                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                        title="Share"
                                    >
                                        <Share2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2-Column Layout */}
                <div className="grid grid-cols-2">
                    {/* Left Column - Progress */}
                    <div className="p-5 space-y-4 border-r border-gray-100">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Today's Progress</h4>

                        {/* Feeding Progress */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                    <Milk className="w-3.5 h-3.5 text-gray-400" />
                                    <span className="text-sm text-gray-600">Feeding Volume</span>
                                </div>
                                <span className={`text-sm font-bold ${getProgressColor(currentProgress.feedingVolume, dailyTargets.feedingVolume)}`}>
                  {currentProgress.feedingVolume}/{dailyTargets.feedingVolume}ml
                </span>
                            </div>
                            <ProgressBar
                                current={currentProgress.feedingVolume}
                                target={dailyTargets.feedingVolume}
                                color="blue"
                            />
                        </div>

                        {/* Sleep Progress */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                    <Moon className="w-3.5 h-3.5 text-gray-400" />
                                    <span className="text-sm text-gray-600">Sleep</span>
                                    {currentProgress.longestSleepStretch > 0 && (
                                        <span className="text-sm text-gray-400">
                      Longest: {(currentProgress.longestSleepStretch / 60).toFixed(1)}h
                    </span>
                                    )}
                                </div>
                                <span className={`text-sm font-bold ${getProgressColor(currentProgress.totalSleepMinutes, dailyTargets.sleep)}`}>
                  {(currentProgress.totalSleepMinutes / 60).toFixed(1)}/{(dailyTargets.sleep / 60).toFixed(0)}h
                </span>
                            </div>
                            <ProgressBar
                                current={currentProgress.totalSleepMinutes}
                                target={dailyTargets.sleep}
                                color="purple"
                            />
                        </div>

                        {/* Diaper Progress */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                    <Droplet className="w-3.5 h-3.5 text-gray-400" />
                                    <span className="text-sm text-gray-600">Diapers</span>
                                </div>
                                <span className={`text-sm font-bold ${getProgressColor(currentProgress.diaperCount, dailyTargets.diaper)}`}>
                  {currentProgress.diaperCount}/{dailyTargets.diaper}
                </span>
                            </div>
                            <ProgressBar
                                current={currentProgress.diaperCount}
                                target={dailyTargets.diaper}
                                color="green"
                            />
                        </div>
                    </div>

                    {/* Right Column - Predictions */}
                    <div className="p-5 flex flex-col h-full">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Predictions</h4>

                        <div className="flex-1 space-y-3 mb-3">
                            {predictions.nextFeeding ? (
                                <div className="bg-blue-50 rounded-lg p-3">
                                    <div className="flex items-start gap-2">
                                        <Clock className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium text-blue-600 mb-1">Next Feeding</p>
                                            <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold text-blue-900">
                          {predictions.nextFeeding.time.toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                          })}
                        </span>
                                                <span className={`px-2 py-0.5 text-xs font-semibold rounded ${
                                                    predictions.nextFeeding.confidence === 'high' ? 'bg-blue-200 text-blue-800' :
                                                        predictions.nextFeeding.confidence === 'medium' ? 'bg-blue-100 text-blue-700' :
                                                            'bg-blue-50 text-blue-600'
                                                }`}>
                          {predictions.nextFeeding.confidence}
                        </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-gray-50 rounded-lg p-3 text-center">
                                    <p className="text-xs text-gray-500">Not enough data yet</p>
                                </div>
                            )}

                            {predictions.growthSpurt?.isLikely && predictions.growthSpurt.confidence !== 'low' && (
                                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse flex-shrink-0"></div>
                                        <div className="flex-1">
                                            <p className="text-xs font-medium text-purple-600">Growth Spurt Detected</p>
                                            <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-semibold rounded ${
                                                predictions.growthSpurt.confidence === 'high'
                                                    ? 'bg-purple-200 text-purple-800'
                                                    : 'bg-purple-100 text-purple-700'
                                            }`}>
                        {predictions.growthSpurt.confidence}
                      </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => onViewReferences(baby)}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-white text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition text-sm mt-auto"
                        >
                            <BookOpen className="w-3.5 h-3.5" />
                            Care Guidelines
                        </button>
                    </div>
                </div>


            </div>

            {/* Share Modal */}
            {showShareModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Share {baby.name}'s Profile</h3>
                            <button
                                onClick={() => setShowShareModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {shareError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
                                {shareError}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    User Email
                                </label>
                                <input
                                    type="email"
                                    value={shareEmail}
                                    onChange={(e) => setShareEmail(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    placeholder="user@example.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Permission
                                </label>
                                <select
                                    value={sharePermission}
                                    onChange={(e) => setSharePermission(e.target.value as 'view' | 'edit')}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                >
                                    <option value="view">View Only</option>
                                    <option value="edit">Can Edit</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={handleShare}
                                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
                                >
                                    Share
                                </button>
                                <button
                                    onClick={() => setShowShareModal(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}