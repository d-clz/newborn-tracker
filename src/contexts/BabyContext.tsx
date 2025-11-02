// src/contexts/BabyContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Baby, CreateBabyRequest, UpdateBabyRequest, ShareBabyRequest } from '@/types/baby';
import { ApiResponse } from '@/types/api';
import { useAuth } from './AuthContext';

interface BabyContextType {
    babies: Baby[];
    isLoading: boolean;
    fetchBabies: () => Promise<void>;
    createBaby: (data: CreateBabyRequest) => Promise<boolean>;
    updateBaby: (id: number, data: UpdateBabyRequest) => Promise<boolean>;
    deleteBaby: (id: number) => Promise<boolean>;
    shareBaby: (id: number, data: ShareBabyRequest) => Promise<boolean>;
}

const BabyContext = createContext<BabyContextType | null>(null);

export const useBaby = () => {
    const context = useContext(BabyContext);
    if (!context) {
        throw new Error('useBaby must be used within BabyProvider');
    }
    return context;
};

export const BabyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [babies, setBabies] = useState<Baby[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            fetchBabies();
        }
    }, [isAuthenticated]);

    const fetchBabies = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('/api/v1/babies');
            const data: ApiResponse<Baby[]> = await response.json();

            if (data.success && data.data) {
                setBabies(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch babies:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const createBaby = async (babyData: CreateBabyRequest): Promise<boolean> => {
        try {
            const response = await fetch('/api/v1/babies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(babyData),
            });

            const data = await response.json();

            if (data.success) {
                await fetchBabies();
                return true;
            }

            return false;
        } catch (error) {
            console.error('Failed to create baby:', error);
            return false;
        }
    };

    const updateBaby = async (id: number, babyData: UpdateBabyRequest): Promise<boolean> => {
        try {
            const response = await fetch(`/api/v1/babies?action=update&id=${id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(babyData),
            });

            const data = await response.json();

            if (data.success) {
                await fetchBabies();
                return true;
            }

            return false;
        } catch (error) {
            console.error('Failed to update baby:', error);
            return false;
        }
    };

    const deleteBaby = async (id: number): Promise<boolean> => {
        try {
            const response = await fetch(`/api/v1/babies?action=delete&id=${id}`, {
                method: 'POST',
            });

            const data = await response.json();

            if (data.success) {
                await fetchBabies();
                return true;
            }

            return false;
        } catch (error) {
            console.error('Failed to delete baby:', error);
            return false;
        }
    };

    const shareBaby = async (id: number, shareData: ShareBabyRequest): Promise<boolean> => {
        try {
            const response = await fetch(`/api/v1/babies?action=share&id=${id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(shareData),
            });

            const data = await response.json();

            return data.success;
        } catch (error) {
            console.error('Failed to share baby:', error);
            return false;
        }
    };

    return (
        <BabyContext.Provider
            value={{
                babies,
                isLoading,
                fetchBabies,
                createBaby,
                updateBaby,
                deleteBaby,
                shareBaby,
            }}
        >
            {children}
        </BabyContext.Provider>
    );
};