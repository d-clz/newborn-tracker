// src/components/babies/BabyForm.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Baby, CreateBabyRequest, UpdateBabyRequest } from '@/types/baby';
import { useBaby } from '@/contexts/BabyContext';

interface BabyFormProps {
    baby?: Baby;
    onClose: () => void;
}

export default function BabyForm({ baby, onClose }: BabyFormProps) {
    const [name, setName] = useState(baby?.name || '');
    const [birthDate, setBirthDate] = useState(baby?.birthDate || '');
    const [gender, setGender] = useState<'male' | 'female' | 'other' | ''>(baby?.gender || '');
    const [currentWeight, setCurrentWeight] = useState(baby?.currentWeight?.toString() || '');
    const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>(baby?.weightUnit || 'kg');
    const [notes, setNotes] = useState(baby?.notes || '');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { createBaby, updateBaby } = useBaby();

    const handleSubmit = async () => {
        setError('');
        setIsLoading(true);

        if (!name || !birthDate) {
            setError('Name and birth date are required');
            setIsLoading(false);
            return;
        }

        const babyData: CreateBabyRequest | UpdateBabyRequest = {
            name,
            birthDate,
            gender: gender || undefined,
            notes: notes || undefined,
            currentWeight: currentWeight ? parseFloat(currentWeight) : undefined,
            weightUnit,
        };

        let success;
        if (baby) {
            success = await updateBaby(baby.id, babyData);
        } else {
            success = await createBaby(babyData as CreateBabyRequest);
        }

        setIsLoading(false);

        if (success) {
            onClose();
        } else {
            setError('Failed to save baby profile');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                        {baby ? 'Edit Baby Profile' : 'Add New Baby'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
                        {error}
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Name *
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isLoading}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition disabled:opacity-50"
                            placeholder="Baby's name"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Birth Date *
                        </label>
                        <input
                            type="date"
                            value={birthDate}
                            onChange={(e) => setBirthDate(e.target.value)}
                            disabled={isLoading}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition disabled:opacity-50"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Gender
                        </label>
                        <select
                            value={gender}
                            onChange={(e) => setGender(e.target.value as any)}
                            disabled={isLoading}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition disabled:opacity-50"
                        >
                            <option value="">Prefer not to say</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Current Weight
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                step="0.1"
                                value={currentWeight}
                                onChange={(e) => setCurrentWeight(e.target.value)}
                                disabled={isLoading}
                                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition disabled:opacity-50"
                                placeholder="0.0"
                            />
                            <select
                                value={weightUnit}
                                onChange={(e) => setWeightUnit(e.target.value as 'kg' | 'lb')}
                                disabled={isLoading}
                                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition disabled:opacity-50"
                            >
                                <option value="kg">kg</option>
                                <option value="lb">lb</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Notes
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            disabled={isLoading}
                            rows={3}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition disabled:opacity-50 resize-none"
                            placeholder="Any additional notes..."
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Saving...' : baby ? 'Update Baby' : 'Add Baby'}
                        </button>
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}