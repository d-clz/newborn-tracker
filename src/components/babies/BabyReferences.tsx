// src/components/babies/BabyReferences.tsx
'use client';

import React, { useMemo } from 'react';
import { Baby } from '@/types/baby';
import { Milk, Moon, Weight, Info, X } from 'lucide-react';
import { getFeedingGuidelines, getSleepGuidelines } from '@/services/babyTargets';

interface BabyReferencesProps {
    baby: Baby;
    onClose: () => void;
}

export default function BabyReferences({ baby, onClose }: BabyReferencesProps) {
    const feedingGuidelines = useMemo(() => getFeedingGuidelines(baby), [baby]);
    const sleepGuidelines = useMemo(() => getSleepGuidelines(baby), [baby]);

    const getWeightStatusColor = (status?: string) => {
        switch (status) {
            case 'underweight': return 'text-orange-600 bg-orange-50';
            case 'overweight': return 'text-orange-600 bg-orange-50';
            case 'normal': return 'text-green-600 bg-green-50';
            default: return 'text-gray-600 bg-gray-50';
        }
    };

    const getWeightStatusText = (currentWeight?: number) => {
        if (!currentWeight) return 'Not recorded';

        const ageInDays = Math.floor(
            (Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
        );

        // Convert weight to kg if needed
        const weightInKg = currentWeight;

        // Estimate expected weight based on age
        const weeksOld = ageInDays / 7;
        const expectedMinWeight = 3.0 + (weeksOld * 0.15); // 150g per week minimum
        const expectedMaxWeight = 4.0 + (weeksOld * 0.2); // 200g per week maximum

        if (weightInKg < expectedMinWeight) return 'Below Average';
        if (weightInKg > expectedMaxWeight) return 'Above Average';
        return 'Normal Range';
    };

    const weightStatus = getWeightStatusText(baby.currentWeight);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Growth & Care Guidelines</h2>
                        <p className="text-gray-600 mt-1">{baby.name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Weight Status */}
                    {baby.currentWeight && (
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="bg-purple-100 p-3 rounded-lg">
                                    <Weight className="w-6 h-6 text-purple-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">Weight Status</h3>
                                    <p className="text-sm text-gray-600">
                                        Current: {baby.currentWeight} {baby.weightUnit}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-1">Status</div>
                                <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getWeightStatusColor(weightStatus)}`}>
                                    {weightStatus}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Feeding Guidelines */}
                    <div className="bg-white border border-gray-200 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="bg-blue-100 p-3 rounded-lg">
                                <Milk className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">Feeding Guidelines</h3>
                                <p className="text-sm text-gray-600">{feedingGuidelines.ageGroup}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-1">Feedings per day</div>
                                <div className="text-2xl font-bold text-gray-800">
                                    {feedingGuidelines.feedingPerDay.min}-{feedingGuidelines.feedingPerDay.max}
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-1">Daily volume</div>
                                <div className="text-2xl font-bold text-gray-800">
                                    {feedingGuidelines.volumePerDay.min}-{feedingGuidelines.volumePerDay.max}ml
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-1">Interval</div>
                                <div className="text-lg font-bold text-gray-800">
                                    {feedingGuidelines.interval}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="bg-blue-50 rounded-lg p-4">
                                <div className="font-semibold text-gray-800 mb-1">Breastfeeding</div>
                                <div className="text-sm text-gray-700">{feedingGuidelines.amountPerFeeding.breastfeeding}</div>
                            </div>

                            <div className="bg-blue-50 rounded-lg p-4">
                                <div className="font-semibold text-gray-800 mb-1">Bottle Feeding</div>
                                <div className="text-sm text-gray-700">
                                    {feedingGuidelines.amountPerFeeding.bottleFeeding.min}-{feedingGuidelines.amountPerFeeding.bottleFeeding.max} {feedingGuidelines.amountPerFeeding.bottleFeeding.unit} per feeding
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-start gap-2">
                                <Info className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                <div className="text-sm text-gray-600 space-y-1">
                                    {feedingGuidelines.notes.map((note, index) => (
                                        <div key={index}>• {note}</div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sleep Guidelines */}
                    <div className="bg-white border border-gray-200 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="bg-indigo-100 p-3 rounded-lg">
                                <Moon className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">Sleep Guidelines</h3>
                                <p className="text-sm text-gray-600">{sleepGuidelines.ageGroup}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-1">Total sleep</div>
                                <div className="text-2xl font-bold text-gray-800">
                                    {sleepGuidelines.totalSleepPerDay.min}-{sleepGuidelines.totalSleepPerDay.max}h
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-1">Naps per day</div>
                                <div className="text-2xl font-bold text-gray-800">
                                    {sleepGuidelines.napCount.min}-{sleepGuidelines.napCount.max}
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-1">Longest sleep</div>
                                <div className="text-2xl font-bold text-gray-800">
                                    {sleepGuidelines.longestSleep.min}-{sleepGuidelines.longestSleep.max}h
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-start gap-2">
                                <Info className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                <div className="text-sm text-gray-600 space-y-1">
                                    {sleepGuidelines.notes.map((note, index) => (
                                        <div key={index}>• {note}</div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex gap-2">
                            <Info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-yellow-800">
                                <strong>Important:</strong> These are general guidelines based on WHO and AAP recommendations. Every baby is unique. Always consult with your pediatrician for personalized advice.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}