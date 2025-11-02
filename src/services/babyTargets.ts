// src/services/babyTargets.ts
// Single source of truth for baby care references based on WHO and AAP guidelines

import { Baby } from '@/types/baby';
import { FeedingLog, SleepLog, DiaperLog } from '@/types/logging';

export interface DailyTargets {
    feedingVolume: number;
    feedingCount: number;
    sleep: number;
    diaper: number;
}

export interface CurrentProgress {
    feedingVolume: number;
    feedingCount: number;
    totalSleepMinutes: number;
    longestSleepStretch: number;
    diaperCount: number;
}

export interface FeedingGuidelines {
    ageGroup: string;
    feedingPerDay: { min: number; max: number };
    volumePerDay: { min: number; max: number };
    interval: string;
    amountPerFeeding: {
        breastfeeding: string;
        bottleFeeding: { min: number; max: number; unit: string };
    };
    notes: string[];
}

export interface SleepGuidelines {
    ageGroup: string;
    totalSleepPerDay: { min: number; max: number };
    napCount: { min: number; max: number };
    longestSleep: { min: number; max: number };
    notes: string[];
}

export interface DiaperGuidelines {
    ageGroup: string;
    diapersPerDay: { min: number; max: number };
    notes: string[];
}

export interface RoutineGuidelines {
    ageGroup: string;
    wakeWindows: { min: number; max: number }; // minutes
    idealSchedule: {
        wakeTime: string;
        bedTime: string;
        napTimes: string[];
        feedingPattern: string;
    };
    notes: string[];
}

export interface SuggestedRoutine {
    time: string;
    activity: 'wake' | 'feed' | 'play' | 'sleep' | 'bedtime';
    duration?: number; // minutes
    description: string;
}

/**
 * Get age-appropriate routine guidelines based on baby's age
 */
export function getRoutineGuidelines(baby: Baby): RoutineGuidelines {
    const ageInDays = Math.floor(
        (Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    return getRoutineGuidelinesByAge(ageInDays);
}

/**
 * Generate suggested daily routine based on baby's age
 */
export function generateSuggestedRoutine(baby: Baby): SuggestedRoutine[] {
    const ageInDays = Math.floor(
        (Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    return generateRoutineByAge(ageInDays);
}

// ============================================================================
// PRIVATE HELPER FUNCTIONS
// ============================================================================

export function getRoutineGuidelinesByAge(ageInDays: number): RoutineGuidelines {
    if (ageInDays < 30) {
        return {
            ageGroup: '0-4 weeks',
            wakeWindows: { min: 45, max: 60 },
            idealSchedule: {
                wakeTime: 'Variable',
                bedTime: 'Variable',
                napTimes: ['On demand - 4-6 naps'],
                feedingPattern: 'Demand'
            },
            notes: [
                'No set schedule yet - feed on demand',
                'Wake windows: 45-60 minutes',
                'Sleep when baby sleeps',
                'Watch for tired cues: yawning, eye rubbing, fussiness'
            ]
        };
    } else if (ageInDays < 90) {
        return {
            ageGroup: '1-3 months',
            wakeWindows: { min: 60, max: 90 },
            idealSchedule: {
                wakeTime: '7:00 AM',
                bedTime: '7:00-8:00 PM',
                napTimes: ['9:00 AM', '12:00 PM', '3:00 PM', '5:00 PM'],
                feedingPattern: 'EASY'
            },
            notes: [
                'Begin establishing EASY routine (Eat-Activity-Sleep-You)',
                'Wake windows: 60-90 minutes',
                'Aim for 4-5 naps per day',
                'Start consistent bedtime routine',
                'Feed after waking, not before sleep'
            ]
        };
    } else if (ageInDays < 180) {
        return {
            ageGroup: '3-6 months',
            wakeWindows: { min: 90, max: 120 },
            idealSchedule: {
                wakeTime: '7:00 AM',
                bedTime: '7:00 PM',
                napTimes: ['9:00 AM', '12:30 PM', '4:00 PM'],
                feedingPattern: 'EASY'
            },
            notes: [
                'Follow EASY routine consistently',
                'Wake windows: 1.5-2 hours',
                'Consolidate to 3-4 naps',
                'Longer naps developing (1-2 hours)',
                'May sleep through night or need 1-2 feeds'
            ]
        };
    } else if (ageInDays < 270) {
        return {
            ageGroup: '6-9 months',
            wakeWindows: { min: 120, max: 180 },
            idealSchedule: {
                wakeTime: '7:00 AM',
                bedTime: '7:00-7:30 PM',
                napTimes: ['9:30 AM', '2:00 PM'],
                feedingPattern: 'Feed-Play-Sleep'
            },
            notes: [
                'Transition to 2-3 naps',
                'Wake windows: 2-3 hours',
                'Solid foods introduced - adjust feeding schedule',
                'Most babies sleep through night',
                'Strong sleep associations forming'
            ]
        };
    } else {
        return {
            ageGroup: '9+ months',
            wakeWindows: { min: 180, max: 240 },
            idealSchedule: {
                wakeTime: '7:00 AM',
                bedTime: '7:00-7:30 PM',
                napTimes: ['9:30 AM', '2:00 PM'],
                feedingPattern: 'Feed-Play-Sleep'
            },
            notes: [
                'Solid 2-nap schedule',
                'Wake windows: 3-4 hours',
                'Independent sleep skills developing',
                'Separation anxiety may affect sleep',
                'Transition to 1 nap around 15-18 months'
            ]
        };
    }
}

export function generateRoutineByAge(ageInDays: number): SuggestedRoutine[] {
    if (ageInDays < 30) {
        return [
            { time: 'Variable', activity: 'wake', description: 'Feed on demand every 2-3 hours' },
            { time: 'After feeding', activity: 'play', duration: 15, description: 'Brief alert time, diaper change' },
            { time: 'Watch for cues', activity: 'sleep', duration: 60, description: 'Sleep 1-2 hours, repeat cycle' }
        ];
    } else if (ageInDays < 90) {
        return [
            { time: '7:00 AM', activity: 'wake', description: 'Wake & Feed' },
            { time: '7:30 AM', activity: 'play', duration: 30, description: 'Tummy time, interaction' },
            { time: '8:00 AM', activity: 'sleep', duration: 90, description: 'Morning nap' },
            { time: '9:30 AM', activity: 'feed', description: 'Feed' },
            { time: '10:00 AM', activity: 'play', duration: 60, description: 'Activity time' },
            { time: '11:00 AM', activity: 'sleep', duration: 90, description: 'Mid-morning nap' },
            { time: '12:30 PM', activity: 'feed', description: 'Feed' },
            { time: '1:00 PM', activity: 'play', duration: 60, description: 'Activity time' },
            { time: '2:00 PM', activity: 'sleep', duration: 90, description: 'Afternoon nap' },
            { time: '3:30 PM', activity: 'feed', description: 'Feed' },
            { time: '4:00 PM', activity: 'play', duration: 45, description: 'Activity time' },
            { time: '4:45 PM', activity: 'sleep', duration: 45, description: 'Catnap' },
            { time: '5:30 PM', activity: 'feed', description: 'Feed' },
            { time: '6:00 PM', activity: 'play', duration: 60, description: 'Bath, wind down' },
            { time: '7:00 PM', activity: 'bedtime', description: 'Final feed & bedtime' }
        ];
    } else if (ageInDays < 180) {
        return [
            { time: '7:00 AM', activity: 'wake', description: 'Wake & Feed' },
            { time: '7:30 AM', activity: 'play', duration: 90, description: 'Activity time' },
            { time: '9:00 AM', activity: 'sleep', duration: 90, description: 'Morning nap (1-1.5h)' },
            { time: '10:30 AM', activity: 'feed', description: 'Feed' },
            { time: '11:00 AM', activity: 'play', duration: 90, description: 'Activity time' },
            { time: '12:30 PM', activity: 'sleep', duration: 120, description: 'Afternoon nap (1.5-2h)' },
            { time: '2:30 PM', activity: 'feed', description: 'Feed' },
            { time: '3:00 PM', activity: 'play', duration: 90, description: 'Activity time' },
            { time: '4:30 PM', activity: 'sleep', duration: 45, description: 'Catnap (30-45min)' },
            { time: '5:15 PM', activity: 'feed', description: 'Feed' },
            { time: '5:45 PM', activity: 'play', duration: 75, description: 'Bath & bedtime routine' },
            { time: '7:00 PM', activity: 'bedtime', description: 'Final feed & bedtime' }
        ];
    } else {
        return [
            { time: '7:00 AM', activity: 'wake', description: 'Wake & Feed + Breakfast' },
            { time: '7:45 AM', activity: 'play', duration: 150, description: 'Activity time' },
            { time: '10:15 AM', activity: 'sleep', duration: 90, description: 'Morning nap (1-1.5h)' },
            { time: '11:45 AM', activity: 'feed', description: 'Feed + Lunch' },
            { time: '12:30 PM', activity: 'play', duration: 150, description: 'Activity time' },
            { time: '3:00 PM', activity: 'sleep', duration: 90, description: 'Afternoon nap (1-1.5h)' },
            { time: '4:30 PM', activity: 'feed', description: 'Snack' },
            { time: '5:00 PM', activity: 'play', duration: 120, description: 'Activity, dinner, bath' },
            { time: '7:00 PM', activity: 'bedtime', description: 'Bedtime routine & sleep' }
        ];
    }
}
/**
 * Calculate personalized daily targets based on baby's age, weight, and historical data
 */
export function calculateDailyTargets(
    baby: Baby,
    historicalLogs?: {
        feeding: FeedingLog[];
        sleep: SleepLog[];
        diaper: DiaperLog[];
    }
): DailyTargets {
    const ageInDays = Math.floor(
        (Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
    );

    // Convert weight to kg
    let weightInKg: number;
    if (baby.currentWeight && baby.weightUnit === 'kg') {
        weightInKg = baby.currentWeight;
    } else {
        weightInKg = getDefaultWeightByAge(ageInDays);
    }

    const feedingGuidelines = getFeedingGuidelinesByAge(ageInDays);
    const sleepGuidelines = getSleepGuidelinesByAge(ageInDays);
    const diaperGuidelines = getDiaperGuidelinesByAge(ageInDays);

    // Calculate feeding volume target
    const feedingVolume = calculateFeedingVolumeTarget(ageInDays, weightInKg, historicalLogs?.feeding);

    return {
        feedingVolume,
        feedingCount: Math.round((feedingGuidelines.feedingPerDay.min + feedingGuidelines.feedingPerDay.max) / 2),
        sleep: sleepGuidelines.totalSleepPerDay.min * 60, // Convert to minutes
        diaper: Math.round((diaperGuidelines.diapersPerDay.min + diaperGuidelines.diapersPerDay.max) / 2)
    };
}

/**
 * Calculate current progress from today's logs
 */
export function calculateCurrentProgress(
    logs: {
        feeding: FeedingLog[];
        sleep: SleepLog[];
        diaper: DiaperLog[];
    },
    date: string = new Date().toISOString().slice(0, 10)
): CurrentProgress {
    // Filter logs for the specified date
    const todayFeedings = logs.feeding.filter(log => {
        const loggedAt = (log as any).loggedAt;
        return loggedAt && loggedAt.startsWith(date);
    });

    const todaySleep = logs.sleep.filter(log => {
        const startTime = (log as any).startTime;
        return startTime && startTime.startsWith(date);
    });

    const todayDiapers = logs.diaper.filter(log => {
        const loggedAt = (log as any).loggedAt;
        return loggedAt && loggedAt.startsWith(date);
    });

    // Calculate total feeding volume
    const feedingVolume = todayFeedings.reduce((total, log) => {
        return total + ((log as any).amount || 0);
    }, 0);

    // Calculate total sleep time and longest stretch
    let totalSleepMinutes = 0;
    let longestSleepStretch = 0;

    todaySleep.forEach(log => {
        const duration = (log as any).duration;
        if (duration) {
            totalSleepMinutes += duration;
            if (duration > longestSleepStretch) {
                longestSleepStretch = duration;
            }
        }
    });

    return {
        feedingVolume,
        feedingCount: todayFeedings.length,
        totalSleepMinutes,
        longestSleepStretch,
        diaperCount: todayDiapers.length
    };
}

/**
 * Get feeding guidelines based on baby's age (WHO/AAP recommendations)
 */
export function getFeedingGuidelines(baby: Baby): FeedingGuidelines {
    const ageInDays = Math.floor(
        (Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    return getFeedingGuidelinesByAge(ageInDays);
}

/**
 * Get sleep guidelines based on baby's age (AAP recommendations)
 */
export function getSleepGuidelines(baby: Baby): SleepGuidelines {
    const ageInDays = Math.floor(
        (Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    return getSleepGuidelinesByAge(ageInDays);
}

/**
 * Get diaper guidelines based on baby's age
 */
export function getDiaperGuidelines(baby: Baby): DiaperGuidelines {
    const ageInDays = Math.floor(
        (Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    return getDiaperGuidelinesByAge(ageInDays);
}

// ============================================================================
// PRIVATE HELPER FUNCTIONS - Age-based guidelines from WHO/AAP
// ============================================================================

function getFeedingGuidelinesByAge(ageInDays: number): FeedingGuidelines {
    if (ageInDays < 7) {
        return {
            ageGroup: 'Newborn (0-7 days)',
            feedingPerDay: { min: 8, max: 12 },
            volumePerDay: { min: 400, max: 600 },
            interval: 'Every 2-3 hours',
            amountPerFeeding: {
                breastfeeding: 'On demand, 10-20 minutes per breast',
                bottleFeeding: { min: 30, max: 90, unit: 'ml' }
            },
            notes: [
                'Feed on demand - watch for hunger cues',
                'Expect 8-12 feedings per day',
                'Weight loss up to 10% is normal in first week',
                'Contact pediatrician if baby is lethargic or not feeding well'
            ]
        };
    } else if (ageInDays < 30) {
        return {
            ageGroup: '1-4 weeks',
            feedingPerDay: { min: 8, max: 12 },
            volumePerDay: { min: 500, max: 750 },
            interval: 'Every 2-4 hours',
            amountPerFeeding: {
                breastfeeding: 'On demand, 15-30 minutes per breast',
                bottleFeeding: { min: 60, max: 120, unit: 'ml' }
            },
            notes: [
                'Continue feeding on demand',
                'Baby should regain birth weight by 2 weeks',
                'Expect 6-8 wet diapers per day',
                'Growth spurts common around 2-3 weeks'
            ]
        };
    } else if (ageInDays < 90) {
        return {
            ageGroup: '1-3 months',
            feedingPerDay: { min: 6, max: 8 },
            volumePerDay: { min: 600, max: 900 },
            interval: 'Every 3-4 hours',
            amountPerFeeding: {
                breastfeeding: 'On demand, typically 20-30 minutes',
                bottleFeeding: { min: 120, max: 180, unit: 'ml' }
            },
            notes: [
                'Feeding patterns become more predictable',
                'May sleep longer stretches at night',
                'Growth spurts common at 6 and 12 weeks',
                'Watch for cluster feeding during developmental leaps'
            ]
        };
    } else if (ageInDays < 180) {
        return {
            ageGroup: '3-6 months',
            feedingPerDay: { min: 5, max: 6 },
            volumePerDay: { min: 750, max: 1000 },
            interval: 'Every 4-5 hours',
            amountPerFeeding: {
                breastfeeding: 'On demand, sessions may shorten',
                bottleFeeding: { min: 150, max: 210, unit: 'ml' }
            },
            notes: [
                'More efficient feeding with shorter sessions',
                'May show interest in solid foods around 6 months',
                'Breast milk or formula remains primary nutrition',
                'Consider establishing a feeding routine'
            ]
        };
    } else {
        return {
            ageGroup: '6+ months',
            feedingPerDay: { min: 4, max: 6 },
            volumePerDay: { min: 600, max: 900 },
            interval: 'Every 4-6 hours',
            amountPerFeeding: {
                breastfeeding: 'On demand alongside solid foods',
                bottleFeeding: { min: 180, max: 240, unit: 'ml' }
            },
            notes: [
                'Begin introduction of solid foods',
                'Breast milk or formula still primary nutrition until 12 months',
                'Offer variety of textures and flavors',
                'Continue 3-4 milk feedings per day'
            ]
        };
    }
}

function getSleepGuidelinesByAge(ageInDays: number): SleepGuidelines {
    if (ageInDays < 7) {
        return {
            ageGroup: 'Newborn (0-7 days)',
            totalSleepPerDay: { min: 16, max: 20 },
            napCount: { min: 6, max: 8 },
            longestSleep: { min: 2, max: 4 },
            notes: [
                'Sleep is fragmented - baby wakes every 2-3 hours to feed',
                'Day/night confusion is normal',
                'Safe sleep: back to sleep on firm surface',
                'Create a calm, dark sleep environment'
            ]
        };
    } else if (ageInDays < 30) {
        return {
            ageGroup: '1-4 weeks',
            totalSleepPerDay: { min: 15, max: 18 },
            napCount: { min: 5, max: 7 },
            longestSleep: { min: 3, max: 5 },
            notes: [
                'Still waking frequently for feeds',
                'Begin establishing day/night routines',
                'Watch for sleepy cues: yawning, eye rubbing',
                'Room sharing recommended (not bed sharing)'
            ]
        };
    } else if (ageInDays < 90) {
        return {
            ageGroup: '1-3 months',
            totalSleepPerDay: { min: 14, max: 17 },
            napCount: { min: 4, max: 6 },
            longestSleep: { min: 4, max: 6 },
            notes: [
                'Longer nighttime sleep stretches developing',
                'Begin consistent bedtime routine',
                'Some babies sleep 6+ hours by 3 months',
                '4-month sleep regression may occur'
            ]
        };
    } else if (ageInDays < 180) {
        return {
            ageGroup: '3-6 months',
            totalSleepPerDay: { min: 12, max: 16 },
            napCount: { min: 3, max: 4 },
            longestSleep: { min: 6, max: 8 },
            notes: [
                'Naps consolidate into 3-4 predictable naps',
                'May sleep 6-8 hour stretches at night',
                'Establish consistent sleep schedule',
                'Continue room sharing until 6 months minimum'
            ]
        };
    } else {
        return {
            ageGroup: '6+ months',
            totalSleepPerDay: { min: 12, max: 15 },
            napCount: { min: 2, max: 3 },
            longestSleep: { min: 8, max: 12 },
            notes: [
                'Most babies can sleep through the night (8-12 hours)',
                'Transition from 3 naps to 2 naps',
                'Maintain consistent bedtime routine',
                'Sleep training methods can be considered if desired'
            ]
        };
    }
}

function getDiaperGuidelinesByAge(ageInDays: number): DiaperGuidelines {
    if (ageInDays < 3) {
        return {
            ageGroup: 'First 3 days',
            diapersPerDay: { min: 1, max: 3 },
            notes: [
                'Meconium stools (black, tarry)',
                'Output increases gradually',
                'May only have 1-3 diapers per day initially'
            ]
        };
    } else if (ageInDays < 7) {
        return {
            ageGroup: 'Days 3-7',
            diapersPerDay: { min: 6, max: 10 },
            notes: [
                'Stools transition from meconium to yellow',
                'Should have 6+ wet diapers per day by day 5',
                'Indicates adequate milk intake'
            ]
        };
    } else if (ageInDays < 30) {
        return {
            ageGroup: '1-4 weeks',
            diapersPerDay: { min: 6, max: 8 },
            notes: [
                'Expect 6-8 wet diapers daily',
                'Breastfed babies: 3-4 yellow seedy stools',
                'Formula-fed babies: 1-4 tan/yellow stools',
                'Decreased output may indicate dehydration'
            ]
        };
    } else if (ageInDays < 180) {
        return {
            ageGroup: '1-6 months',
            diapersPerDay: { min: 5, max: 7 },
            notes: [
                'Stool frequency may decrease (normal)',
                'Breastfed babies may go days without stool',
                'Maintain 5-6 wet diapers daily',
                'Monitor for signs of constipation'
            ]
        };
    } else {
        return {
            ageGroup: '6+ months',
            diapersPerDay: { min: 4, max: 6 },
            notes: [
                'Stool consistency changes with solid food introduction',
                'More formed stools are normal',
                'Continue monitoring wet diaper output',
                'Introduce variety of foods to prevent constipation'
            ]
        };
    }
}

function calculateFeedingVolumeTarget(
    ageInDays: number,
    weightInKg: number,
    historicalFeedings?: FeedingLog[]
): number {
    // WHO guideline: 150-200ml per kg per day for bottle-fed infants
    let baseTarget = Math.round(weightInKg * 175);

    // Adjust based on age milestones
    if (ageInDays < 7) {
        // First week: gradual increase from day 1 to day 7
        baseTarget = Math.round(weightInKg * (100 + ageInDays * 10));
    } else if (ageInDays > 180) {
        // 6+ months: reduced milk as solids introduced
        baseTarget = Math.round(weightInKg * 120);
    }

    // Adjust based on historical 7-day average (if available)
    if (historicalFeedings && historicalFeedings.length > 0) {
        const last7Days = historicalFeedings.filter(log => {
            const loggedAt = (log as any).loggedAt;
            if (!loggedAt) return false;

            const logDate = new Date(loggedAt);
            const daysAgo = Math.floor((Date.now() - logDate.getTime()) / (1000 * 60 * 60 * 24));
            return daysAgo <= 7 && daysAgo >= 1;
        });

        if (last7Days.length > 0) {
            const dailyTotals: Record<string, number> = {};
            last7Days.forEach(log => {
                const loggedAt = (log as any).loggedAt;
                const date = loggedAt.slice(0, 10);
                const amount = (log as any).amount || 0;
                dailyTotals[date] = (dailyTotals[date] || 0) + amount;
            });

            const totals = Object.values(dailyTotals);
            if (totals.length > 0) {
                const historicalAverage = totals.reduce((sum, val) => sum + val, 0) / totals.length;
                // Blend: 70% guideline-based, 30% personalized
                baseTarget = Math.round(baseTarget * 0.7 + historicalAverage * 0.3);
            }
        }
    }

    return Math.max(baseTarget, 400); // Minimum 400ml per day
}

function getDefaultWeightByAge(ageInDays: number): number {
    // WHO average birth weight: 3.5kg
    // Expected gain: 150-200g per week
    const weeksOld = ageInDays / 7;
    const estimatedWeight = 3.5 + (weeksOld * 0.175);

    return Math.min(estimatedWeight, 10); // Safety cap
}