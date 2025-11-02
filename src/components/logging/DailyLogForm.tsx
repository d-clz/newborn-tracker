// src/components/logging/DailyLogForm.tsx
'use client';

import React, { useState } from 'react';
import { X, Plus, Trash2, Milk, Moon, Baby as BabyIcon } from 'lucide-react';
import { Baby } from '@/types/baby';
import { CreateFeedingLog, CreateSleepLog, CreateDiaperLog } from '@/types/logging';
import { useLogging } from '@/contexts/LoggingContext';

interface DailyLogFormProps {
    baby: Baby;
    onClose: () => void;
}

type FeedingEntry = Omit<CreateFeedingLog, 'babyId'> & { tempId: string };
type SleepEntry = Omit<CreateSleepLog, 'babyId'> & { tempId: string };
type DiaperEntry = Omit<CreateDiaperLog, 'babyId'> & { tempId: string };

export default function DailyLogForm({ baby, onClose }: DailyLogFormProps) {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
    const [activeTab, setActiveTab] = useState<'feeding' | 'sleep' | 'diaper'>('feeding');

    const [feedingLogs, setFeedingLogs] = useState<FeedingEntry[]>([]);
    const [sleepLogs, setSleepLogs] = useState<SleepEntry[]>([]);
    const [diaperLogs, setDiaperLogs] = useState<DiaperEntry[]>([]);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const { bulkCreateLogs } = useLogging();

    // Add new entries
    const addFeeding = () => {
        const now = new Date();
        const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        setFeedingLogs([...feedingLogs, {
            tempId: Date.now().toString(),
            type: 'breast',
            loggedAt: `${selectedDate}T${time}:00`
        }]);
    };

    const addSleep = () => {
        const now = new Date();
        const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const startTime = `${selectedDate}T${time}:00`;
        setSleepLogs([...sleepLogs, {
            tempId: Date.now().toString(),
            startTime,
            quality: 'normal',
            loggedAt: startTime
        }]);
    };

    const addDiaper = () => {
        const now = new Date();
        const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        setDiaperLogs([...diaperLogs, {
            tempId: Date.now().toString(),
            type: 'wet',
            loggedAt: `${selectedDate}T${time}:00`
        }]);
    };

    // Update entries
    const updateFeeding = (tempId: string, updates: Partial<FeedingEntry>) => {
        setFeedingLogs(feedingLogs.map(log =>
            log.tempId === tempId ? { ...log, ...updates } : log
        ));
    };

    const updateSleep = (tempId: string, updates: Partial<SleepEntry>) => {
        setSleepLogs(sleepLogs.map(log =>
            log.tempId === tempId ? { ...log, ...updates } : log
        ));
    };

    const updateDiaper = (tempId: string, updates: Partial<DiaperEntry>) => {
        setDiaperLogs(diaperLogs.map(log =>
            log.tempId === tempId ? { ...log, ...updates } : log
        ));
    };

    // Delete entries
    const deleteFeeding = (tempId: string) => {
        setFeedingLogs(feedingLogs.filter(log => log.tempId !== tempId));
    };

    const deleteSleep = (tempId: string) => {
        setSleepLogs(sleepLogs.filter(log => log.tempId !== tempId));
    };

    const deleteDiaper = (tempId: string) => {
        setDiaperLogs(diaperLogs.filter(log => log.tempId !== tempId));
    };

    const handleSubmit = async () => {
        setError('');
        setIsLoading(true);

        const data = {
            feeding: feedingLogs.length > 0 ? feedingLogs.map(({ tempId, ...log }) => ({
                ...log,
                babyId: baby.id
            })) : undefined,
            sleep: sleepLogs.length > 0 ? sleepLogs.map(({ tempId, ...log }) => ({
                ...log,
                babyId: baby.id
            })) : undefined,
            diaper: diaperLogs.length > 0 ? diaperLogs.map(({ tempId, ...log }) => ({
                ...log,
                babyId: baby.id
            })) : undefined
        };

        const success = await bulkCreateLogs(data);
        setIsLoading(false);

        if (success) {
            onClose();
        } else {
            setError('Failed to save logs');
        }
    };

    const totalLogs = feedingLogs.length + sleepLogs.length + diaperLogs.length;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Daily Log Entry</h2>
                        <p className="text-gray-600 mt-1">{baby.name} - {new Date(selectedDate).toLocaleDateString()}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Date Selector */}
                <div className="px-6 pt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date
                    </label>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        max={new Date().toISOString().slice(0, 10)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>

                {/* Tabs */}
                <div className="flex gap-2 px-6 pt-4 border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('feeding')}
                        className={`flex items-center gap-2 px-4 py-2 font-medium rounded-t-lg transition ${
                            activeTab === 'feeding'
                                ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <Milk className="w-4 h-4" />
                        Feeding ({feedingLogs.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('sleep')}
                        className={`flex items-center gap-2 px-4 py-2 font-medium rounded-t-lg transition ${
                            activeTab === 'sleep'
                                ? 'bg-white text-indigo-600 border-b-2 border-indigo-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <Moon className="w-4 h-4" />
                        Sleep ({sleepLogs.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('diaper')}
                        className={`flex items-center gap-2 px-4 py-2 font-medium rounded-t-lg transition ${
                            activeTab === 'diaper'
                                ? 'bg-white text-orange-600 border-b-2 border-orange-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <BabyIcon className="w-4 h-4" />
                        Diaper ({diaperLogs.length})
                    </button>
                </div>

                {error && (
                    <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'feeding' && (
                        <div className="space-y-4">
                            {feedingLogs.map((log) => (
                                <FeedingEntry
                                    key={log.tempId}
                                    log={log}
                                    onUpdate={(updates) => updateFeeding(log.tempId, updates)}
                                    onDelete={() => deleteFeeding(log.tempId)}
                                />
                            ))}
                            <button
                                onClick={addFeeding}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 transition"
                            >
                                <Plus className="w-5 h-5" />
                                Add Feeding
                            </button>
                        </div>
                    )}

                    {activeTab === 'sleep' && (
                        <div className="space-y-4">
                            {sleepLogs.map((log) => (
                                <SleepEntry
                                    key={log.tempId}
                                    log={log}
                                    onUpdate={(updates) => updateSleep(log.tempId, updates)}
                                    onDelete={() => deleteSleep(log.tempId)}
                                />
                            ))}
                            <button
                                onClick={addSleep}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-500 hover:text-indigo-600 transition"
                            >
                                <Plus className="w-5 h-5" />
                                Add Sleep
                            </button>
                        </div>
                    )}

                    {activeTab === 'diaper' && (
                        <div className="space-y-4">
                            {diaperLogs.map((log) => (
                                <DiaperEntry
                                    key={log.tempId}
                                    log={log}
                                    onUpdate={(updates) => updateDiaper(log.tempId, updates)}
                                    onDelete={() => deleteDiaper(log.tempId)}
                                />
                            ))}
                            <button
                                onClick={addDiaper}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-orange-500 hover:text-orange-600 transition"
                            >
                                <Plus className="w-5 h-5" />
                                Add Diaper Change
                            </button>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-4 p-6 border-t border-gray-200 bg-gray-50">
                    <div className="text-sm text-gray-600">
                        Total: {totalLogs} log{totalLogs !== 1 ? 's' : ''}
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading || totalLogs === 0}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
                        >
                            {isLoading ? 'Saving...' : `Save ${totalLogs} Log${totalLogs !== 1 ? 's' : ''}`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Feeding Entry Component
function FeedingEntry({
                          log,
                          onUpdate,
                          onDelete
                      }: {
    log: FeedingEntry;
    onUpdate: (updates: Partial<FeedingEntry>) => void;
    onDelete: () => void;
}) {
    return (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <Milk className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-800">Feeding</span>
                </div>
                <button
                    onClick={onDelete}
                    className="p-1 text-red-600 hover:bg-red-100 rounded transition"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Time</label>
                    <input
                        type="time"
                        value={log.loggedAt.slice(11, 16)}
                        onChange={(e) => onUpdate({ loggedAt: `${log.loggedAt.slice(0, 11)}${e.target.value}` })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
                    <select
                        value={log.type}
                        onChange={(e) => onUpdate({ type: e.target.value as any })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="breast">Breast</option>
                        <option value="bottle">Bottle</option>
                        <option value="solid">Solid</option>
                    </select>
                </div>

                {log.type === 'breast' && (
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Side</label>
                        <select
                            value={log.side || 'left'}
                            onChange={(e) => onUpdate({ side: e.target.value as any })}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="left">Left</option>
                            <option value="right">Right</option>
                            <option value="both">Both</option>
                        </select>
                    </div>
                )}

                {log.type !== 'breast' && (
                    <>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Amount</label>
                            <input
                                type="number"
                                step="0.1"
                                value={log.amount || ''}
                                onChange={(e) => onUpdate({ amount: e.target.value ? parseFloat(e.target.value) : undefined })}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="0"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Unit</label>
                            <select
                                value={log.unit || 'ml'}
                                onChange={(e) => onUpdate({ unit: e.target.value as any })}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                <option value="ml">ml</option>
                                <option value="oz">oz</option>
                            </select>
                        </div>
                    </>
                )}

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Duration (min)</label>
                    <input
                        type="number"
                        value={log.duration || ''}
                        onChange={(e) => onUpdate({ duration: e.target.value ? parseInt(e.target.value) : undefined })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="0"
                    />
                </div>
            </div>

            <div className="mt-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
                <input
                    type="text"
                    value={log.notes || ''}
                    onChange={(e) => onUpdate({ notes: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Any observations..."
                />
            </div>
        </div>
    );
}

// Sleep Entry Component
function SleepEntry({
                        log,
                        onUpdate,
                        onDelete
                    }: {
    log: SleepEntry;
    onUpdate: (updates: Partial<SleepEntry>) => void;
    onDelete: () => void;
}) {
    return (
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <Moon className="w-5 h-5 text-indigo-600" />
                    <span className="font-medium text-gray-800">Sleep</span>
                </div>
                <button
                    onClick={onDelete}
                    className="p-1 text-red-600 hover:bg-red-100 rounded transition"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Start Time</label>
                    <input
                        type="time"
                        value={log.startTime.slice(11, 16)}
                        onChange={(e) => onUpdate({ startTime: `${log.startTime.slice(0, 11)}${e.target.value}` })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">End Time</label>
                    <input
                        type="time"
                        value={log.endTime?.slice(11, 16) || ''}
                        onChange={(e) => onUpdate({ endTime: e.target.value ? `${log.startTime.slice(0, 11)}${e.target.value}` : undefined })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Quality</label>
                    <select
                        value={log.quality}
                        onChange={(e) => onUpdate({ quality: e.target.value as any })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="peaceful">Peaceful</option>
                        <option value="normal">Normal</option>
                        <option value="restless">Restless</option>
                        <option value="fussy">Fussy</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Wake Status</label>
                    <select
                        value={log.wakeStatus || 'neutral'}
                        onChange={(e) => onUpdate({ wakeStatus: e.target.value as any })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="happy">Happy</option>
                        <option value="neutral">Neutral</option>
                        <option value="cranky">Cranky</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Difficulty Falling Asleep</label>
                    <select
                        value={log.difficultyFallingAsleep || 'easy'}
                        onChange={(e) => onUpdate({ difficultyFallingAsleep: e.target.value as any })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="easy">Easy</option>
                        <option value="moderate">Moderate</option>
                        <option value="hard">Hard</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Location</label>
                    <select
                        value={log.location || 'crib'}
                        onChange={(e) => onUpdate({ location: e.target.value as any })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="crib">Crib</option>
                        <option value="bed">Bed</option>
                        <option value="stroller">Stroller</option>
                        <option value="carrier">Carrier</option>
                        <option value="other">Other</option>
                    </select>
                </div>
            </div>

            <div className="mt-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
                <input
                    type="text"
                    value={log.notes || ''}
                    onChange={(e) => onUpdate({ notes: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Any observations..."
                />
            </div>
        </div>
    );
}

// Diaper Entry Component
function DiaperEntry({
                         log,
                         onUpdate,
                         onDelete
                     }: {
    log: DiaperEntry;
    onUpdate: (updates: Partial<DiaperEntry>) => void;
    onDelete: () => void;
}) {
    return (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <BabyIcon className="w-5 h-5 text-orange-600" />
                    <span className="font-medium text-gray-800">Diaper Change</span>
                </div>
                <button
                    onClick={onDelete}
                    className="p-1 text-red-600 hover:bg-red-100 rounded transition"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Time</label>
                    <input
                        type="time"
                        value={log.loggedAt.slice(11, 16)}
                        onChange={(e) => onUpdate({ loggedAt: `${log.loggedAt.slice(0, 11)}${e.target.value}` })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
                    <select
                        value={log.type}
                        onChange={(e) => onUpdate({ type: e.target.value as any })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                    >
                        <option value="wet">Wet</option>
                        <option value="dirty">Dirty</option>
                        <option value="both">Both</option>
                        <option value="dry">Dry</option>
                    </select>
                </div>

                {(log.type === 'dirty' || log.type === 'both') && (
                    <>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Color</label>
                            <select
                                value={log.color || 'yellow'}
                                onChange={(e) => onUpdate({ color: e.target.value as any })}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                            >
                                <option value="yellow">Yellow</option>
                                <option value="green">Green</option>
                                <option value="brown">Brown</option>
                                <option value="black">Black</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Consistency</label>
                            <select
                                value={log.consistency || 'normal'}
                                onChange={(e) => onUpdate({ consistency: e.target.value as any })}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                            >
                                <option value="soft">Soft</option>
                                <option value="normal">Normal</option>
                                <option value="firm">Firm</option>
                                <option value="watery">Watery</option>
                            </select>
                        </div>
                    </>
                )}

                <div className="col-span-2">
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={log.rash || false}
                            onChange={(e) => onUpdate({ rash: e.target.checked })}
                            className="w-4 h-4 text-orange-600 rounded focus:ring-2 focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Diaper Rash</span>
                    </label>
                </div>
            </div>

            <div className="mt-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
                <input
                    type="text"
                    value={log.notes || ''}
                    onChange={(e) => onUpdate({ notes: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                    placeholder="Any observations..."
                />
            </div>
        </div>
    );
}