// src/types/reference.ts

export interface FeedingReference {
    ageGroup: string;
    ageRangeInDays: {
        min: number;
        max: number;
    };
    feedingPerDay: {
        min: number;
        max: number;
    };
    amountPerFeeding: {
        breastfeeding: string;
        bottleFeeding: {
            min: number;
            max: number;
            unit: 'ml' | 'oz';
        };
    };
    interval: string;
    notes: string[];
}

export interface SleepReference {
    ageGroup: string;
    ageRangeInDays: {
        min: number;
        max: number;
    };
    totalSleepPerDay: {
        min: number;
        max: number;
        unit: 'hours';
    };
    napCount: {
        min: number;
        max: number;
    };
    longestSleep: {
        min: number;
        max: number;
        unit: 'hours';
    };
    notes: string[];
}

export interface WeightReference {
    ageInMonths: number;
    weight: {
        male: {
            min: number;
            max: number;
            average: number;
        };
        female: {
            min: number;
            max: number;
            average: number;
        };
        unit: 'kg';
    };
}

export interface BabyReferences {
    feeding: FeedingReference;
    sleep: SleepReference;
    weight?: WeightReference;
    ageInDays: number;
    currentWeight?: number;
    weightStatus?: 'underweight' | 'normal' | 'overweight';
}