// src/services/babyAnalytics.ts
// Complete analytics service based on actual API structure from route.ts

import { Baby } from '@/types/baby';
import { FeedingLog, SleepLog, DiaperLog } from '@/types/logging';
import {
    getFeedingGuidelines,
    getSleepGuidelines,
    getDiaperGuidelines
} from './babyTargets';

// Logs container type for functions
export interface BabyLogs {
    feeding: FeedingLog[];
    sleep: SleepLog[];
    diaper: DiaperLog[];
}

export interface Suggestion {
    type: 'success' | 'warning' | 'info';
    message: string;
}

export interface DailyStats {
    feedingCount: number;
    feedingVolume: number;
    totalSleepMinutes: number;
    diaperCount: number;
    longestSleepStretch: number;
    feedingIntervals: number[];
    firstFeeding: string | null;
    lastFeeding: string | null;
}

export interface WeeklyStats {
    avgFeedingsPerDay: number;
    avgSleepHoursPerDay: number;
    avgDiapersPerDay: number;
    totalFeedings: number;
    totalSleepHours: number;
    longestSleepStretch: number;
    avgFeedingAmount: number;
    avgFeedingDuration: number;
}

/**
 * Calculate daily statistics for a specific date
 */
export function calculateDailyStats(
    logs: BabyLogs,
    selectedDate: string
): DailyStats {
    // Defensive checks for undefined logs
    const feedingLogs = logs?.feeding || [];
    const sleepLogs = logs?.sleep || [];
    const diaperLogs = logs?.diaper || [];

    // Filter logs for the selected date
    const dayFeedings = feedingLogs.filter(log => log.loggedAt.slice(0, 10) === selectedDate);
    const daySleep = sleepLogs.filter(log => log.startTime.slice(0, 10) === selectedDate);
    const dayDiapers = diaperLogs.filter(log => log.loggedAt.slice(0, 10) === selectedDate);

    // Calculate feeding intervals (time between feedings)
    const intervals: number[] = [];
    const sortedFeedings = [...dayFeedings].sort((a, b) => a.loggedAt.localeCompare(b.loggedAt));

    for (let i = 1; i < sortedFeedings.length; i++) {
        const diff = new Date(sortedFeedings[i].loggedAt).getTime() -
            new Date(sortedFeedings[i - 1].loggedAt).getTime();
        intervals.push(Math.floor(diff / (1000 * 60))); // minutes
    }

    // Calculate total feeding volume
    const feedingVolume = dayFeedings.reduce((sum, log) => sum + (log.amount || 0), 0);

    // Calculate total sleep time (duration already in minutes from DB)
    const totalSleep = daySleep.reduce((sum, log) => sum + (log.duration || 0), 0);

    // Find longest sleep stretch
    const longestSleep = daySleep.reduce((max, log) => Math.max(max, log.duration || 0), 0);

    return {
        feedingCount: dayFeedings.length,
        feedingVolume,
        totalSleepMinutes: totalSleep,
        diaperCount: dayDiapers.length,
        longestSleepStretch: longestSleep,
        feedingIntervals: intervals,
        firstFeeding: sortedFeedings.length > 0 ? sortedFeedings[0].loggedAt : null,
        lastFeeding: sortedFeedings.length > 0 ? sortedFeedings[sortedFeedings.length - 1].loggedAt : null,
    };
}

/**
 * Calculate weekly statistics (last 7 days)
 */
export function calculateWeeklyStats(
    logs: BabyLogs
): WeeklyStats {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Filter logs from last 7 days
    const recentFeeding = logs.feeding.filter(log => new Date(log.loggedAt) >= sevenDaysAgo);
    const recentSleep = logs.sleep.filter(log => new Date(log.startTime) >= sevenDaysAgo);
    const recentDiaper = logs.diaper.filter(log => new Date(log.loggedAt) >= sevenDaysAgo);

    // Feeding statistics
    const feedingsWithAmount = recentFeeding.filter(log => log.amount);
    const avgAmount = feedingsWithAmount.length > 0
        ? feedingsWithAmount.reduce((sum, log) => sum + (log.amount || 0), 0) / feedingsWithAmount.length
        : 0;

    const feedingsWithDuration = recentFeeding.filter(log => log.duration);
    const avgDuration = feedingsWithDuration.length > 0
        ? feedingsWithDuration.reduce((sum, log) => sum + (log.duration || 0), 0) / feedingsWithDuration.length
        : 0;

    // Sleep statistics grouped by day
    const sleepByDay = new Map<string, number>();
    recentSleep.forEach(log => {
        if (log.duration) {
            const date = log.startTime.slice(0, 10);
            sleepByDay.set(date, (sleepByDay.get(date) || 0) + log.duration);
        }
    });

    const dailySleepHours = Array.from(sleepByDay.values()).map(mins => mins / 60);

    // Find longest sleep stretch
    const longestSleeps = recentSleep
        .map(log => log.duration || 0)
        .filter(d => d > 0)
        .sort((a, b) => b - a);

    return {
        avgFeedingsPerDay: recentFeeding.length / 7,
        avgSleepHoursPerDay: dailySleepHours.length > 0
            ? dailySleepHours.reduce((sum, h) => sum + h, 0) / dailySleepHours.length
            : 0,
        avgDiapersPerDay: recentDiaper.length / 7,
        totalFeedings: recentFeeding.length,
        totalSleepHours: dailySleepHours.reduce((sum, h) => sum + h, 0),
        longestSleepStretch: longestSleeps.length > 0 ? longestSleeps[0] / 60 : 0,
        avgFeedingAmount: avgAmount,
        avgFeedingDuration: avgDuration,
    };
}

/**
 * Generate sleep recommendations
 */
export function generateSleepRecommendations(
    baby: Baby,
    logs: BabyLogs,
    selectedDate: string,
    dailyStats: DailyStats
): Suggestion[] {
    const guidelines = getSleepGuidelines(baby);

    // Defensive check: ensure logs.sleep exists and is an array
    if (!logs || !logs.sleep || !Array.isArray(logs.sleep)) {
        return [{
            type: 'warning',
            message: `No sleep data available. Start tracking to get recommendations.`
        }];
    }

    const daySleepLogs = logs.sleep.filter(log => log.startTime.slice(0, 10) === selectedDate);
    const suggestions: Suggestion[] = [];

    // No data check
    if (daySleepLogs.length === 0) {
        suggestions.push({
            type: 'warning',
            message: `No sleep recorded. Tracking sleep helps ensure baby gets adequate rest (${guidelines.totalSleepPerDay.min}-${guidelines.totalSleepPerDay.max}h daily).`
        });
        return suggestions;
    }

    const sleepHours = dailyStats.totalSleepMinutes / 60;
    const longestStretch = dailyStats.longestSleepStretch / 60;

    // Total sleep assessment
    if (sleepHours < guidelines.totalSleepPerDay.min) {
        suggestions.push({
            type: 'warning',
            message: `Total sleep (${sleepHours.toFixed(1)}h) is below recommended (${guidelines.totalSleepPerDay.min}-${guidelines.totalSleepPerDay.max}h). Try earlier bedtime or adding a nap.`
        });
    } else if (sleepHours > guidelines.totalSleepPerDay.max + 2) {
        suggestions.push({
            type: 'info',
            message: `Baby slept ${sleepHours.toFixed(1)}h (above typical ${guidelines.totalSleepPerDay.max}h). Monitor feeding and consult pediatrician if overly sleepy.`
        });
    } else {
        suggestions.push({
            type: 'success',
            message: `Great job! Total sleep of ${sleepHours.toFixed(1)}h is within healthy range (${guidelines.totalSleepPerDay.min}-${guidelines.totalSleepPerDay.max}h).`
        });
    }

    // Longest stretch assessment
    if (longestStretch > 0 && longestStretch < guidelines.longestSleep.min) {
        suggestions.push({
            type: 'info',
            message: `Longest sleep stretch (${longestStretch.toFixed(1)}h) is shorter than typical (${guidelines.longestSleep.min}h+). Try dream feeding or darker environment.`
        });
    } else if (longestStretch >= guidelines.longestSleep.min) {
        suggestions.push({
            type: 'success',
            message: `Excellent! Longest sleep stretch of ${longestStretch.toFixed(1)}h shows baby can sleep for extended periods.`
        });
    }

    // Nap count assessment
    if (daySleepLogs.length < guidelines.napCount.min) {
        suggestions.push({
            type: 'warning',
            message: `Only ${daySleepLogs.length} sleep session(s). Recommended: ${guidelines.napCount.min}-${guidelines.napCount.max} naps to prevent overtiredness.`
        });
    } else if (daySleepLogs.length > guidelines.napCount.max + 2) {
        suggestions.push({
            type: 'info',
            message: `${daySleepLogs.length} sleep sessions is quite frequent. Consider consolidating naps for deeper, more restorative sleep.`
        });
    }

    return suggestions;
}

/**
 * Generate feeding recommendations
 */
export function generateFeedingRecommendations(
    baby: Baby,
    logs: BabyLogs,
    selectedDate: string,
    dailyStats: DailyStats
): Suggestion[] {
    const guidelines = getFeedingGuidelines(baby);

    // Defensive check: ensure logs.feeding exists and is an array
    if (!logs || !logs.feeding || !Array.isArray(logs.feeding)) {
        return [{
            type: 'warning',
            message: `No feeding data available. Start tracking to get recommendations.`
        }];
    }

    const dayFeedings = logs.feeding.filter(log => log.loggedAt.slice(0, 10) === selectedDate);
    const suggestions: Suggestion[] = [];

    // No data check
    if (dayFeedings.length === 0) {
        suggestions.push({
            type: 'warning',
            message: `No feedings recorded. Regular feedings are essential (${guidelines.feedingPerDay.min}-${guidelines.feedingPerDay.max} times daily).`
        });
        return suggestions;
    }

    // Check feeding frequency
    if (dailyStats.feedingCount < guidelines.feedingPerDay.min) {
        suggestions.push({
            type: 'warning',
            message: `Only ${dailyStats.feedingCount} feedings today. Recommended: ${guidelines.feedingPerDay.min}-${guidelines.feedingPerDay.max} times daily.`
        });
    } else if (dailyStats.feedingCount > guidelines.feedingPerDay.max) {
        suggestions.push({
            type: 'info',
            message: `${dailyStats.feedingCount} feedings (above typical ${guidelines.feedingPerDay.max}). Normal during growth spurts or cluster feeding.`
        });
    } else {
        suggestions.push({
            type: 'success',
            message: `Feeding frequency (${dailyStats.feedingCount} times) is within recommended range.`
        });
    }

    // Check feeding volumes
    const feedingsWithAmount = dayFeedings.filter(log => log.amount && log.amount > 0);

    if (feedingsWithAmount.length > 0) {
        const totalVolume = dailyStats.feedingVolume;
        const avgAmount = totalVolume / feedingsWithAmount.length;
        const refMin = guidelines.amountPerFeeding.bottleFeeding.min;
        const refMax = guidelines.amountPerFeeding.bottleFeeding.max;

        // Average volume check
        if (avgAmount < refMin) {
            suggestions.push({
                type: 'warning',
                message: `Average feeding (${avgAmount.toFixed(0)}ml) is below recommended (${refMin}-${refMax}ml). Consider increasing by ${(refMin - avgAmount).toFixed(0)}ml per feeding.`
            });
        } else if (avgAmount >= refMin && avgAmount <= refMax) {
            suggestions.push({
                type: 'success',
                message: `Excellent! Feeding volumes are within recommended range (avg ${avgAmount.toFixed(0)}ml per feeding).`
            });
        }

        // Daily intake check
        const expectedMin = guidelines.volumePerDay.min;
        const expectedMax = guidelines.volumePerDay.max;

        if (totalVolume < expectedMin) {
            suggestions.push({
                type: 'warning',
                message: `Total intake (${totalVolume}ml) is below expected minimum (${expectedMin}ml). Consider adding feedings or increasing volume.`
            });
        } else if (totalVolume >= expectedMin && totalVolume <= expectedMax) {
            suggestions.push({
                type: 'success',
                message: `Total daily intake (${totalVolume}ml) meets recommended range (${expectedMin}-${expectedMax}ml).`
            });
        }
    } else {
        suggestions.push({
            type: 'info',
            message: `No feeding amounts recorded. Tracking volumes helps ensure adequate nutrition (${guidelines.amountPerFeeding.bottleFeeding.min}-${guidelines.amountPerFeeding.bottleFeeding.max}ml per feeding).`
        });
    }

    // Check feeding intervals
    if (dailyStats.feedingIntervals.length > 0) {
        const longGaps = dailyStats.feedingIntervals.filter(interval => interval > 240);
        if (longGaps.length > 0) {
            suggestions.push({
                type: 'warning',
                message: `${longGaps.length} gap(s) longer than 4 hours detected. Try to keep intervals under 3-4 hours during the day.`
            });
        }
    }

    return suggestions;
}

/**
 * Generate weekly insights
 */
export function generateWeeklyInsights(
    baby: Baby,
    weeklyStats: WeeklyStats
): Suggestion[] {
    const feedingGuidelines = getFeedingGuidelines(baby);
    const sleepGuidelines = getSleepGuidelines(baby);
    const diaperGuidelines = getDiaperGuidelines(baby);
    const suggestions: Suggestion[] = [];

    // Feeding insights
    if (weeklyStats.avgFeedingsPerDay < feedingGuidelines.feedingPerDay.min) {
        suggestions.push({
            type: 'warning',
            message: `Weekly average (${weeklyStats.avgFeedingsPerDay.toFixed(1)} feedings/day) is below recommended ${feedingGuidelines.feedingPerDay.min}-${feedingGuidelines.feedingPerDay.max} times per day.`
        });
    } else if (weeklyStats.avgFeedingsPerDay > feedingGuidelines.feedingPerDay.max) {
        suggestions.push({
            type: 'info',
            message: `Baby is feeding frequently (${weeklyStats.avgFeedingsPerDay.toFixed(1)}/day). Normal during growth spurts.`
        });
    } else {
        suggestions.push({
            type: 'success',
            message: `Feeding frequency is within recommended range. Great consistency!`
        });
    }

    // Sleep insights
    if (weeklyStats.avgSleepHoursPerDay < sleepGuidelines.totalSleepPerDay.min) {
        suggestions.push({
            type: 'warning',
            message: `Weekly sleep average (${weeklyStats.avgSleepHoursPerDay.toFixed(1)}h/day) is below recommended ${sleepGuidelines.totalSleepPerDay.min}-${sleepGuidelines.totalSleepPerDay.max}h. Establish consistent bedtime routine.`
        });
    } else if (weeklyStats.avgSleepHoursPerDay > sleepGuidelines.totalSleepPerDay.max) {
        suggestions.push({
            type: 'info',
            message: `Baby is sleeping more than average (${weeklyStats.avgSleepHoursPerDay.toFixed(1)}h/day). Usually normal, but mention to pediatrician if concerned.`
        });
    } else {
        suggestions.push({
            type: 'success',
            message: `Sleep duration is consistently within recommended range. Excellent!`
        });
    }

    // Diaper insights
    if (weeklyStats.avgDiapersPerDay < diaperGuidelines.diapersPerDay.min) {
        suggestions.push({
            type: 'warning',
            message: `Low diaper output (${weeklyStats.avgDiapersPerDay.toFixed(1)}/day). Ensure adequate feeding and hydration. Consult pediatrician if continues.`
        });
    } else if (weeklyStats.avgDiapersPerDay >= diaperGuidelines.diapersPerDay.min) {
        suggestions.push({
            type: 'success',
            message: `Good diaper output indicates adequate feeding and hydration.`
        });
    }

    // Longest sleep stretch
    if (weeklyStats.longestSleepStretch >= sleepGuidelines.longestSleep.min) {
        suggestions.push({
            type: 'success',
            message: `Longest sleep stretch this week: ${weeklyStats.longestSleepStretch.toFixed(1)} hours. Great progress!`
        });
    } else if (weeklyStats.longestSleepStretch > 0 && weeklyStats.longestSleepStretch < sleepGuidelines.longestSleep.min) {
        suggestions.push({
            type: 'info',
            message: `Longest sleep stretch (${weeklyStats.longestSleepStretch.toFixed(1)}h) is shorter than typical. Try dream feeding or adjusting bedtime routine.`
        });
    }

    return suggestions;
}

/**
 * Predict next feeding time based on recent patterns
 */
export function predictNextFeeding(logs: FeedingLog[]): {
    time: Date;
    confidence: 'high' | 'medium' | 'low';
} | null {
    if (logs.length < 3) {
        return null;
    }

    // Get last 10 feedings
    const recentFeedings = [...logs]
        .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt))
        .slice(0, 10);

    if (recentFeedings.length < 3) return null;

    // Calculate intervals between feedings
    const intervals: number[] = [];
    for (let i = 1; i < recentFeedings.length; i++) {
        const diff = new Date(recentFeedings[i - 1].loggedAt).getTime() -
            new Date(recentFeedings[i].loggedAt).getTime();
        intervals.push(diff / (1000 * 60)); // minutes
    }

    if (intervals.length === 0) return null;

    // Calculate average interval
    const avgInterval = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;

    // Calculate standard deviation for confidence
    const variance = intervals.reduce((sum, val) => sum + Math.pow(val - avgInterval, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);

    // Determine confidence
    let confidence: 'high' | 'medium' | 'low';
    if (stdDev < 30) confidence = 'high';
    else if (stdDev < 60) confidence = 'medium';
    else confidence = 'low';

    // Predict next feeding
    const lastFeedingTime = new Date(recentFeedings[0].loggedAt);
    const predictedTime = new Date(lastFeedingTime.getTime() + avgInterval * 60 * 1000);

    return { time: predictedTime, confidence };
}

/**
 * Detect potential growth spurts
 */
export function detectGrowthSpurt(logs: BabyLogs): {
    isLikely: boolean;
    confidence: 'high' | 'medium' | 'low';
    indicators: string[];
} {
    const indicators: string[] = [];

    const now = new Date();
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const last3Days = logs.feeding.filter(log => new Date(log.loggedAt) >= threeDaysAgo);
    const previous4Days = logs.feeding.filter(log =>
        new Date(log.loggedAt) >= sevenDaysAgo && new Date(log.loggedAt) < threeDaysAgo
    );

    if (last3Days.length < 3 || previous4Days.length < 3) {
        return { isLikely: false, confidence: 'low', indicators: ['Insufficient data'] };
    }

    // Check frequency increase
    const recentFreq = last3Days.length / 3;
    const prevFreq = previous4Days.length / 4;

    if (recentFreq > prevFreq * 1.25) {
        indicators.push(`Feeding frequency increased by ${((recentFreq / prevFreq - 1) * 100).toFixed(0)}%`);
    }

    // Check cluster feeding
    const sortedRecent = [...last3Days].sort((a, b) => a.loggedAt.localeCompare(b.loggedAt));
    let clusterCount = 0;

    for (let i = 1; i < sortedRecent.length; i++) {
        const diff = (new Date(sortedRecent[i].loggedAt).getTime() -
            new Date(sortedRecent[i - 1].loggedAt).getTime()) / (1000 * 60);
        if (diff < 120) clusterCount++;
    }

    if (clusterCount >= 2) {
        indicators.push(`${clusterCount} instances of cluster feeding`);
    }

    // Check amount increase
    const recentWithAmt = last3Days.filter(log => log.amount);
    const prevWithAmt = previous4Days.filter(log => log.amount);

    if (recentWithAmt.length >= 2 && prevWithAmt.length >= 2) {
        const recentAvg = recentWithAmt.reduce((sum, log) => sum + (log.amount || 0), 0) / recentWithAmt.length;
        const prevAvg = prevWithAmt.reduce((sum, log) => sum + (log.amount || 0), 0) / prevWithAmt.length;

        if (recentAvg > prevAvg * 1.15) {
            indicators.push(`Feeding amount increased by ${((recentAvg / prevAvg - 1) * 100).toFixed(0)}%`);
        }
    }

    // Determine likelihood
    const isLikely = indicators.length >= 2;
    let confidence: 'high' | 'medium' | 'low';

    if (indicators.length >= 3) confidence = 'high';
    else if (indicators.length === 2) confidence = 'medium';
    else confidence = 'low';

    return {
        isLikely,
        confidence,
        indicators: indicators.length > 0 ? indicators : ['No growth spurt indicators']
    };
}

/**
 * Generate weekly summary report
 */
export function generateWeeklyReport(
    baby: Baby,
    logs: BabyLogs
): {
    summary: string;
    highlights: string[];
    concerns: string[];
    achievements: string[];
} {
    const stats = calculateWeeklyStats(logs);
    const feedingRef = getFeedingGuidelines(baby);
    const sleepRef = getSleepGuidelines(baby);
    const diaperRef = getDiaperGuidelines(baby);

    const highlights: string[] = [];
    const concerns: string[] = [];
    const achievements: string[] = [];

    // Feeding analysis
    if (stats.avgFeedingsPerDay >= feedingRef.feedingPerDay.min &&
        stats.avgFeedingsPerDay <= feedingRef.feedingPerDay.max) {
        achievements.push(`Consistent feeding (avg ${stats.avgFeedingsPerDay.toFixed(1)}/day)`);
    } else if (stats.avgFeedingsPerDay < feedingRef.feedingPerDay.min) {
        concerns.push(`Below target feeding frequency`);
    }

    // Sleep analysis
    if (stats.avgSleepHoursPerDay >= sleepRef.totalSleepPerDay.min &&
        stats.avgSleepHoursPerDay <= sleepRef.totalSleepPerDay.max) {
        achievements.push(`Good sleep duration (${stats.avgSleepHoursPerDay.toFixed(1)}h/day)`);
    } else if (stats.avgSleepHoursPerDay < sleepRef.totalSleepPerDay.min) {
        concerns.push(`Sleep below recommended range`);
    }

    // Longest sleep
    if (stats.longestSleepStretch >= sleepRef.longestSleep.min) {
        highlights.push(`Longest stretch: ${stats.longestSleepStretch.toFixed(1)}h`);
    }

    // Diaper output
    if (stats.avgDiapersPerDay >= diaperRef.diapersPerDay.min) {
        achievements.push(`Healthy diaper output`);
    } else {
        concerns.push(`Low diaper output`);
    }

    // Growth spurt
    const growthSpurt = detectGrowthSpurt(logs);
    if (growthSpurt.isLikely && growthSpurt.confidence !== 'low') {
        highlights.push(`Growth spurt detected (${growthSpurt.confidence})`);
    }

    const summary = `${baby.name} had ${stats.totalFeedings} feedings and averaged ${stats.avgSleepHoursPerDay.toFixed(1)}h sleep/day this week.`;

    return { summary, highlights, concerns, achievements };
}