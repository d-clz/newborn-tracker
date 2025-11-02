// src/types/baby.ts

export interface Baby {
    id: number;
    userId: number;
    name: string;
    birthDate: string;
    gender?: 'male' | 'female' | 'other';
    photoUrl?: string;
    notes?: string;
    currentWeight?: number;
    weightUnit?: 'kg' | 'lb';
    createdAt: string;
    updatedAt: string;
    permission?: 'view' | 'edit'; // For shared babies
}

export interface BabyShare {
    id: number;
    babyId: number;
    sharedWithUserId: number;
    sharedByUserId: number;
    permission: 'view' | 'edit';
    createdAt: string;
}

export interface CreateBabyRequest {
    name: string;
    birthDate: string;
    gender?: 'male' | 'female' | 'other';
    notes?: string;
    currentWeight?: number;
    weightUnit?: 'kg' | 'lb';
}

export interface UpdateBabyRequest {
    name?: string;
    birthDate?: string;
    gender?: 'male' | 'female' | 'other';
    notes?: string;
    currentWeight?: number;
    weightUnit?: 'kg' | 'lb';
}

export interface ShareBabyRequest {
    email: string;
    permission: 'view' | 'edit';
}