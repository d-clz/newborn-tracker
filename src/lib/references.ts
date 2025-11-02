// src/lib/references.ts
import { FeedingReference, SleepReference, WeightReference, BabyReferences } from '@/types/reference';

// Feeding references based on age (WHO and AAP guidelines)
export const feedingReferences: FeedingReference[] = [
    {
        ageGroup: 'Newborn (0-2 weeks)',
        ageRangeInDays: { min: 0, max: 14 },
        feedingPerDay: { min: 8, max: 12 },
        amountPerFeeding: {
            breastfeeding: 'On demand, 10-30 minutes per breast',
            bottleFeeding: { min: 45, max: 90, unit: 'ml' }
        },
        interval: '2-3 hours',
        notes: [
            'Feed on demand, watch for hunger cues',
            'Wet diapers: 6+ per day',
            'Never skip feedings to let baby sleep longer'
        ]
    },
    {
        ageGroup: '2 weeks - 1 month',
        ageRangeInDays: { min: 15, max: 30 },
        feedingPerDay: { min: 8, max: 12 },
        amountPerFeeding: {
            breastfeeding: 'On demand, 15-30 minutes per breast',
            bottleFeeding: { min: 60, max: 120, unit: 'ml' }
        },
        interval: '2-3 hours',
        notes: [
            'Growth spurt common around 3 weeks',
            'May cluster feed in evenings',
            'Should regain birth weight by 2 weeks'
        ]
    },
    {
        ageGroup: '1-2 months',
        ageRangeInDays: { min: 31, max: 60 },
        feedingPerDay: { min: 7, max: 10 },
        amountPerFeeding: {
            breastfeeding: 'On demand, 15-30 minutes per breast',
            bottleFeeding: { min: 90, max: 150, unit: 'ml' }
        },
        interval: '2.5-3.5 hours',
        notes: [
            'May start sleeping longer stretches at night',
            'Growth spurt around 6 weeks',
            'Weight gain: 140-200g per week'
        ]
    },
    {
        ageGroup: '2-4 months',
        ageRangeInDays: { min: 61, max: 120 },
        feedingPerDay: { min: 6, max: 8 },
        amountPerFeeding: {
            breastfeeding: 'On demand, 15-25 minutes per breast',
            bottleFeeding: { min: 120, max: 180, unit: 'ml' }
        },
        interval: '3-4 hours',
        notes: [
            'More predictable feeding schedule',
            'May sleep 6-8 hours at night',
            'Growth spurt around 3 months'
        ]
    },
    {
        ageGroup: '4-6 months',
        ageRangeInDays: { min: 121, max: 180 },
        feedingPerDay: { min: 5, max: 7 },
        amountPerFeeding: {
            breastfeeding: 'On demand, 15-25 minutes per breast',
            bottleFeeding: { min: 180, max: 240, unit: 'ml' }
        },
        interval: '3-5 hours',
        notes: [
            'May show interest in solid foods around 6 months',
            'Can start introducing purees at 6 months',
            'Milk remains primary nutrition source'
        ]
    },
    {
        ageGroup: '6-12 months',
        ageRangeInDays: { min: 181, max: 365 },
        feedingPerDay: { min: 4, max: 6 },
        amountPerFeeding: {
            breastfeeding: 'On demand, gradually reducing as solids increase',
            bottleFeeding: { min: 180, max: 240, unit: 'ml' }
        },
        interval: '4-5 hours',
        notes: [
            'Introduce variety of solid foods',
            'Milk feedings decrease as solids increase',
            'Should have 3 meals + 2 snacks by 12 months',
            'Introduce cup drinking around 6-9 months'
        ]
    }
];

// Sleep references based on age (AAP and NSF guidelines)
export const sleepReferences: SleepReference[] = [
    {
        ageGroup: 'Newborn (0-1 month)',
        ageRangeInDays: { min: 0, max: 30 },
        totalSleepPerDay: { min: 14, max: 17, unit: 'hours' },
        napCount: { min: 4, max: 8 },
        longestSleep: { min: 2, max: 4, unit: 'hours' },
        notes: [
            'Sleep is fragmented, no day/night rhythm yet',
            'Wake every 2-3 hours to feed',
            'Should not sleep more than 4 hours without feeding'
        ]
    },
    {
        ageGroup: '1-2 months',
        ageRangeInDays: { min: 31, max: 60 },
        totalSleepPerDay: { min: 14, max: 16, unit: 'hours' },
        napCount: { min: 3, max: 5 },
        longestSleep: { min: 4, max: 6, unit: 'hours' },
        notes: [
            'Starting to develop day/night rhythm',
            'May sleep 5-6 hours at night',
            'Still needs night feedings'
        ]
    },
    {
        ageGroup: '2-4 months',
        ageRangeInDays: { min: 61, max: 120 },
        totalSleepPerDay: { min: 12, max: 16, unit: 'hours' },
        napCount: { min: 3, max: 4 },
        longestSleep: { min: 6, max: 8, unit: 'hours' },
        notes: [
            'More consolidated night sleep',
            'May sleep through the night (6-8 hours)',
            '4-month sleep regression is common'
        ]
    },
    {
        ageGroup: '4-6 months',
        ageRangeInDays: { min: 121, max: 180 },
        totalSleepPerDay: { min: 12, max: 15, unit: 'hours' },
        napCount: { min: 2, max: 3 },
        longestSleep: { min: 8, max: 10, unit: 'hours' },
        notes: [
            'Most babies can sleep through the night',
            'Regular nap schedule developing',
            'Bedtime routine becomes important'
        ]
    },
    {
        ageGroup: '6-12 months',
        ageRangeInDays: { min: 181, max: 365 },
        totalSleepPerDay: { min: 12, max: 14, unit: 'hours' },
        napCount: { min: 2, max: 3 },
        longestSleep: { min: 9, max: 11, unit: 'hours' },
        notes: [
            'Usually sleeps through the night (10-12 hours)',
            'Transitions from 3 naps to 2 naps',
            'Sleep regressions at 8-10 months are common'
        ]
    }
];

// Weight references based on WHO growth standards (kg)
export const weightReferences: WeightReference[] = [
    {
        ageInMonths: 0,
        weight: {
            male: { min: 2.5, max: 4.3, average: 3.3 },
            female: { min: 2.4, max: 4.2, average: 3.2 },
            unit: 'kg'
        }
    },
    {
        ageInMonths: 1,
        weight: {
            male: { min: 3.4, max: 5.7, average: 4.5 },
            female: { min: 3.2, max: 5.4, average: 4.2 },
            unit: 'kg'
        }
    },
    {
        ageInMonths: 2,
        weight: {
            male: { min: 4.3, max: 7.0, average: 5.6 },
            female: { min: 4.0, max: 6.5, average: 5.1 },
            unit: 'kg'
        }
    },
    {
        ageInMonths: 3,
        weight: {
            male: { min: 5.0, max: 7.9, average: 6.4 },
            female: { min: 4.6, max: 7.4, average: 5.8 },
            unit: 'kg'
        }
    },
    {
        ageInMonths: 4,
        weight: {
            male: { min: 5.6, max: 8.6, average: 7.0 },
            female: { min: 5.1, max: 8.1, average: 6.4 },
            unit: 'kg'
        }
    },
    {
        ageInMonths: 5,
        weight: {
            male: { min: 6.0, max: 9.2, average: 7.5 },
            female: { min: 5.5, max: 8.7, average: 6.9 },
            unit: 'kg'
        }
    },
    {
        ageInMonths: 6,
        weight: {
            male: { min: 6.4, max: 9.7, average: 7.9 },
            female: { min: 5.8, max: 9.2, average: 7.3 },
            unit: 'kg'
        }
    },
    {
        ageInMonths: 9,
        weight: {
            male: { min: 7.1, max: 10.9, average: 8.9 },
            female: { min: 6.5, max: 10.2, average: 8.2 },
            unit: 'kg'
        }
    },
    {
        ageInMonths: 12,
        weight: {
            male: { min: 7.7, max: 11.8, average: 9.6 },
            female: { min: 7.0, max: 11.0, average: 8.9 },
            unit: 'kg'
        }
    }
];

// Calculate baby's age in days
export function calculateAgeInDays(birthDate: string): number {
    const birth = new Date(birthDate);
    const now = new Date();
    return Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
}

// Get feeding reference for baby's age
export function getFeedingReference(ageInDays: number): FeedingReference {
    const reference = feedingReferences.find(
        ref => ageInDays >= ref.ageRangeInDays.min && ageInDays <= ref.ageRangeInDays.max
    );

    // Default to last reference if age exceeds
    return reference || feedingReferences[feedingReferences.length - 1];
}

// Get sleep reference for baby's age
export function getSleepReference(ageInDays: number): SleepReference {
    const reference = sleepReferences.find(
        ref => ageInDays >= ref.ageRangeInDays.min && ageInDays <= ref.ageRangeInDays.max
    );

    // Default to last reference if age exceeds
    return reference || sleepReferences[sleepReferences.length - 1];
}

// Get weight reference for baby's age and gender
export function getWeightReference(ageInDays: number, gender?: 'male' | 'female' | 'other'): WeightReference | null {
    const ageInMonths = Math.floor(ageInDays / 30);

    // Find closest age reference
    let closestRef = weightReferences[0];
    let minDiff = Math.abs(ageInMonths - closestRef.ageInMonths);

    for (const ref of weightReferences) {
        const diff = Math.abs(ageInMonths - ref.ageInMonths);
        if (diff < minDiff) {
            minDiff = diff;
            closestRef = ref;
        }
    }

    return closestRef;
}

// Analyze weight status
export function analyzeWeightStatus(
    currentWeight: number,
    ageInDays: number,
    gender?: 'male' | 'female' | 'other'
): 'underweight' | 'normal' | 'overweight' {
    const weightRef = getWeightReference(ageInDays, gender);
    if (!weightRef) return 'normal';

    const genderData = gender === 'male' || gender === 'female'
        ? weightRef.weight[gender]
        : {
            min: Math.min(weightRef.weight.male.min, weightRef.weight.female.min),
            max: Math.max(weightRef.weight.male.max, weightRef.weight.female.max)
        };

    if (currentWeight < genderData.min) return 'underweight';
    if (currentWeight > genderData.max) return 'overweight';
    return 'normal';
}

// Get all references for a baby
export function getBabyReferences(
    birthDate: string,
    currentWeight?: number,
    gender?: 'male' | 'female' | 'other'
): BabyReferences {
    const ageInDays = calculateAgeInDays(birthDate);

    const references: BabyReferences = {
        feeding: getFeedingReference(ageInDays),
        sleep: getSleepReference(ageInDays),
        ageInDays
    };

    if (currentWeight) {
        references.currentWeight = currentWeight;
        references.weight = getWeightReference(ageInDays, gender) || undefined;
        references.weightStatus = analyzeWeightStatus(currentWeight, ageInDays, gender);
    }

    return references;
}