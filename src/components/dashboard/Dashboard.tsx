// src/components/dashboard/Dashboard.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User, Baby as BabyIcon, LogOut, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useBaby } from '@/contexts/BabyContext';
import { Baby } from '@/types/baby';
import BabyCard from '@/components/babies/BabyCard';
import BabyForm from '@/components/babies/BabyForm';
import BabyReferences from '@/components/babies/BabyReferences';
import DailyLogForm from '@/components/logging/DailyLogForm';

interface BabyLogs {
    feeding: any[];
    sleep: any[];
    diaper: any[];
}

export default function Dashboard() {
    const { currentUser, logout } = useAuth();
    const { babies, isLoading } = useBaby();
    const router = useRouter();

    const [showForm, setShowForm] = useState(false);
    const [editingBaby, setEditingBaby] = useState<Baby | undefined>();
    const [viewingReferences, setViewingReferences] = useState<Baby | undefined>();
    const [loggingBaby, setLoggingBaby] = useState<Baby | undefined>();
    const [babyLogs, setBabyLogs] = useState<Record<number, BabyLogs>>({});

    const fetchBabyLogs = useCallback(async (baby: Baby) => {
        const endDate = new Date().toISOString().slice(0, 10);
        const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

        try {
            const params = new URLSearchParams({
                babyId: baby.id.toString(),
                type: 'all',
                startDate,
                endDate
            });

            const response = await fetch(`/api/v1/logs?${params}`);
            const data = await response.json();

            if (data.success) {
                setBabyLogs(prev => ({ ...prev, [baby.id]: data.data }));
            }
        } catch (error) {
            console.error(`Failed to fetch logs for baby ${baby.id}:`, error);
        }
    }, []);

    useEffect(() => {
        if (babies.length > 0) {
            babies.forEach(fetchBabyLogs);
        }
    }, [babies, fetchBabyLogs]);

    const handleLogout = async () => {
        await logout();
        router.push('/login');
    };

    const handleModalClose = useCallback(() => {
        setShowForm(false);
        setEditingBaby(undefined);
        setViewingReferences(undefined);
        setLoggingBaby(undefined);
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navigation */}
            <nav className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-3">
                            <div className="bg-indigo-100 p-2 rounded-lg">
                                <BabyIcon className="w-6 h-6 text-indigo-600" />
                            </div>
                            <h1 className="text-xl font-bold text-gray-800">Newborn Tracker</h1>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-gray-700">
                                <User className="w-5 h-5" />
                                <span className="font-medium">{currentUser?.name}</span>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                            >
                                <LogOut className="w-4 h-4" />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">My Babies</h2>
                        <p className="text-gray-600 mt-1">Track progress and care predictions</p>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
                    >
                        <Plus className="w-5 h-5" />
                        Add Baby
                    </button>
                </div>

                {/* Baby Cards */}
                {isLoading || !currentUser ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                    </div>
                ) : babies.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                        <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <BabyIcon className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No babies yet</h3>
                        <p className="text-gray-600 mb-6">
                            Add your first baby profile to start tracking
                        </p>
                        <button
                            onClick={() => setShowForm(true)}
                            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
                        >
                            <Plus className="w-5 h-5" />
                            Add Your First Baby
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {babies.map((baby) => (
                            <BabyCard
                                key={baby.id}
                                baby={baby}
                                logs={babyLogs[baby.id] || { feeding: [], sleep: [], diaper: [] }}
                                onEdit={setEditingBaby}
                                onViewReferences={setViewingReferences}
                            />
                        ))}
                    </div>
                )}
            </main>

            {/* Modals */}
            {showForm && <BabyForm baby={editingBaby} onClose={handleModalClose} />}
            {viewingReferences && <BabyReferences baby={viewingReferences} onClose={handleModalClose} />}
            {loggingBaby && <DailyLogForm baby={loggingBaby} onClose={handleModalClose} />}
        </div>
    );
}