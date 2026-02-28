import type { Habit, HabitEntry, AthleticPerformance, NutritionEntry, IdentityEntry } from './dataService';

export interface WeeklySummary {
  weekStart: string;
  weekEnd: string;
  habitsCompleted: number;
  habitsTarget: number;
  completionRate: number;
  personalRecords: number;
  booksProgress: number;
  nutritionScore: number;
  identityAlignment: number;
  topHabits: Array<{ name: string; completionRate: number }>;
  insights: string[];
}

// Calculate rolling average over N days
export const calculateRollingAverage = (
  data: Array<{ date: string; value: number }>,
  days: number = 7
): Array<{ date: string; value: number; average: number }> => {
  const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  return sorted.map((item, index) => {
    const startIndex = Math.max(0, index - days + 1);
    const window = sorted.slice(startIndex, index + 1);
    const average = window.reduce((sum, d) => sum + d.value, 0) / window.length;
    
    return {
      ...item,
      average: Math.round(average * 100) / 100,
    };
  });
};

// Detect personal records
export const detectPersonalRecords = (
  performances: AthleticPerformance[]
): AthleticPerformance[] => {
  const byExercise = performances.reduce((acc, perf) => {
    if (!acc[perf.exerciseType]) acc[perf.exerciseType] = [];
    acc[perf.exerciseType].push(perf);
    return acc;
  }, {} as Record<string, AthleticPerformance[]>);

  const records: AthleticPerformance[] = [];

  Object.entries(byExercise).forEach(([_, perfs]) => {
    const sorted = [...perfs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let currentMax = -Infinity;

    sorted.forEach(perf => {
      if (perf.value > currentMax) {
        currentMax = perf.value;
        records.push({ ...perf, isPersonalRecord: true });
      }
    });
  });

  return records;
};

// Generate weekly summary
export const generateWeeklySummary = (
  habits: Habit[],
  habitEntries: HabitEntry[],
  athleticPerformance: AthleticPerformance[],
  nutritionEntries: NutritionEntry[],
  identityEntries: IdentityEntry[],
  weekOffset: number = 0 // 0 = current week, -1 = last week, etc.
): WeeklySummary => {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() + (weekOffset * 7));
  weekStart.setHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const isInWeek = (dateStr: string) => {
    const date = new Date(dateStr);
    return date >= weekStart && date <= weekEnd;
  };

  // Habit metrics
  const weekHabits = habitEntries.filter(e => isInWeek(e.date));
  const habitsCompleted = weekHabits.filter(e => e.completed).length;
  const habitsTarget = weekHabits.length;
  const completionRate = habitsTarget > 0 ? (habitsCompleted / habitsTarget) * 100 : 0;

  // Personal records this week
  const weekAthletic = athleticPerformance.filter(e => isInWeek(e.date));
  const personalRecords = weekAthletic.filter(e => e.isPersonalRecord).length;

  // Nutrition score (percentage of targets met)
  const weekNutrition = nutritionEntries.filter(e => isInWeek(e.date));
  const nutritionScore = weekNutrition.length > 0
    ? weekNutrition.reduce((sum, e) => sum + Math.min((e.amount / e.target) * 100, 100), 0) / weekNutrition.length
    : 0;

  // Identity alignment
  const weekIdentity = identityEntries.filter(e => isInWeek(e.date));
  const identityAlignment = weekIdentity.length > 0
    ? weekIdentity.reduce((sum, e) => sum + (e.value / e.maxValue) * 100, 0) / weekIdentity.length
    : 0;

  // Top habits by completion
  const habitStats = weekHabits.reduce((acc, entry) => {
    if (!acc[entry.habitId]) {
      acc[entry.habitId] = { completed: 0, total: 0 };
    }
    acc[entry.habitId].total++;
    if (entry.completed) acc[entry.habitId].completed++;
    return acc;
  }, {} as Record<string, { completed: number; total: number }>);

  const topHabits = Object.entries(habitStats)
    .map(([id, stats]) => {
      const habit = habits.find(h => h.id === id);
      return {
        name: habit?.name || 'Unknown Habit',
        completionRate: (stats.completed / stats.total) * 100,
      };
    })
    .sort((a, b) => b.completionRate - a.completionRate)
    .slice(0, 3);

  // Generate insights
  const insights: string[] = [];
  
  if (completionRate >= 80) {
    insights.push('Outstanding habit consistency this week! 🎉');
  } else if (completionRate >= 60) {
    insights.push('Good progress on habits. Keep pushing!');
  } else if (completionRate < 40) {
    insights.push('Habit completion below target. Focus on consistency.');
  }

  if (personalRecords > 0) {
    insights.push(`${personalRecords} new personal record${personalRecords > 1 ? 's' : ''} achieved! 💪`);
  }

  if (nutritionScore >= 90) {
    insights.push('Excellent nutrition adherence this week!');
  }

  if (identityAlignment >= 85) {
    insights.push('Strong alignment with your identity goals.');
  }

  return {
    weekStart: weekStart.toISOString().split('T')[0],
    weekEnd: weekEnd.toISOString().split('T')[0],
    habitsCompleted,
    habitsTarget,
    completionRate: Math.round(completionRate * 10) / 10,
    personalRecords,
    booksProgress: 0, // Can be calculated based on pages read
    nutritionScore: Math.round(nutritionScore * 10) / 10,
    identityAlignment: Math.round(identityAlignment * 10) / 10,
    topHabits,
    insights,
  };
};

// Calculate percentage and numerical progress
export interface ProgressMetric {
  current: number;
  target: number;
  percentage: number;
  label: string;
}

export const calculateProgress = (current: number, target: number, label: string): ProgressMetric => {
  const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  
  return {
    current: Math.round(current * 100) / 100,
    target: Math.round(target * 100) / 100,
    percentage: Math.round(percentage * 10) / 10,
    label,
  };
};
