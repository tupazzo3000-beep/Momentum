import { z } from 'zod';

// Strict type schemas
export const HabitEntrySchema = z.object({
  id: z.string(),
  habitId: z.string(),
  date: z.string(),
  completed: z.boolean(),
  value: z.number().optional(),
  notes: z.string().optional(),
});

export const HabitSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  category: z.enum(['health', 'productivity', 'social', 'learning', 'athletic', 'custom']),
  target: z.number(),
  unit: z.string(),
  color: z.string(),
  createdAt: z.string(),
  scheduledDays: z.array(z.number()).optional(),
  trackingType: z.enum(['checkbox', 'amount']).optional(),
  dailyGoal: z.number().optional(),
  dailyGoalUnit: z.string().optional(),
});

export const AthleticPerformanceSchema = z.object({
  id: z.string(),
  date: z.string(),
  exerciseType: z.string(),
  value: z.number(),
  unit: z.string(),
  notes: z.string().optional(),
  isPersonalRecord: z.boolean().optional(),
});

export const BookSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  totalPages: z.number(),
  currentPage: z.number(),
  startDate: z.string(),
  completedDate: z.string().optional(),
  status: z.enum(['reading', 'completed', 'paused']),
});

export const NutritionEntrySchema = z.object({
  id: z.string(),
  date: z.string(),
  nutrient: z.string(),
  amount: z.number(),
  unit: z.string(),
  foodLabel: z.string().optional(),
  isTracked: z.boolean().optional().default(true),
  target: z.number(),
  mealId: z.string().optional(),
});

export const IdentityMetricSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  targetPercentage: z.number(),
  color: z.string(),
});

export const IdentityEntrySchema = z.object({
  id: z.string(),
  metricId: z.string(),
  date: z.string(),
  value: z.number(),
  maxValue: z.number(),
});

export const TodoItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  dueDate: z.string(),
  completed: z.boolean(),
  completedDate: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  createdAt: z.string(),
});

export type HabitEntry = z.infer<typeof HabitEntrySchema>;
export type Habit = z.infer<typeof HabitSchema>;
export type AthleticPerformance = z.infer<typeof AthleticPerformanceSchema>;
export type Book = z.infer<typeof BookSchema>;
export type NutritionEntry = z.infer<typeof NutritionEntrySchema>;
export type IdentityMetric = z.infer<typeof IdentityMetricSchema>;
export type IdentityEntry = z.infer<typeof IdentityEntrySchema>;
export type TodoItem = z.infer<typeof TodoItemSchema>;

export interface PerformanceData {
  habits: Habit[];
  habitEntries: HabitEntry[];
  athleticPerformance: AthleticPerformance[];
  books: Book[];
  nutritionEntries: NutritionEntry[];
  identityMetrics: IdentityMetric[];
  identityEntries: IdentityEntry[];
  todoItems: TodoItem[];
}

const STORAGE_KEY = 'performance_dashboard_data';

// Load data from localStorage with strict validation
export const loadData = (): PerformanceData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  
  if (!stored) {
    return {
      habits: [],
      habitEntries: [],
      athleticPerformance: [],
      books: [],
      nutritionEntries: [],
      identityMetrics: [],
      identityEntries: [],
      todoItems: [],
    };
  }

  const parsed = JSON.parse(stored);
  
  // Validate each array with strict schemas
  return {
    habits: z.array(HabitSchema).parse(parsed.habits || []),
    habitEntries: z.array(HabitEntrySchema).parse(parsed.habitEntries || []),
    athleticPerformance: z.array(AthleticPerformanceSchema).parse(parsed.athleticPerformance || []),
    books: z.array(BookSchema).parse(parsed.books || []),
    nutritionEntries: z.array(NutritionEntrySchema).parse(parsed.nutritionEntries || []),
    identityMetrics: z.array(IdentityMetricSchema).parse(parsed.identityMetrics || []),
    identityEntries: z.array(IdentityEntrySchema).parse(parsed.identityEntries || []),
    todoItems: z.array(TodoItemSchema).parse(parsed.todoItems || []),
  };
};

// Save data to localStorage
export const saveData = (data: PerformanceData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

// Export to JSON
export const exportToJSON = (data: PerformanceData): void => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `performance_dashboard_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

// Export to CSV
export const exportToCSV = (data: PerformanceData): void => {
  const csvParts: string[] = [];

  // Habits CSV
  if (data.habits.length > 0) {
    csvParts.push('=== HABITS ===');
    csvParts.push(Object.keys(data.habits[0]).join(','));
    data.habits.forEach(h => csvParts.push(Object.values(h).join(',').replace(/,/g, ';')));
    csvParts.push('');
  }

  // Habit Entries CSV
  if (data.habitEntries.length > 0) {
    csvParts.push('=== HABIT ENTRIES ===');
    csvParts.push(Object.keys(data.habitEntries[0]).join(','));
    data.habitEntries.forEach(e => csvParts.push(Object.values(e).join(',').replace(/,/g, ';')));
    csvParts.push('');
  }

  // Todo Items CSV
  if (data.todoItems.length > 0) {
    csvParts.push('=== TODO ITEMS ===');
    csvParts.push(Object.keys(data.todoItems[0]).join(','));
    data.todoItems.forEach(t => csvParts.push(Object.values(t).join(',').replace(/,/g, ';')));
    csvParts.push('');
  }

  const blob = new Blob([csvParts.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `performance_dashboard_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// Import from JSON
export const importFromJSON = (file: File): Promise<PerformanceData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const parsed = JSON.parse(content);
      
      // Validate with schemas
      const validated: PerformanceData = {
        habits: z.array(HabitSchema).parse(parsed.habits || []),
        habitEntries: z.array(HabitEntrySchema).parse(parsed.habitEntries || []),
        athleticPerformance: z.array(AthleticPerformanceSchema).parse(parsed.athleticPerformance || []),
        books: z.array(BookSchema).parse(parsed.books || []),
        nutritionEntries: z.array(NutritionEntrySchema).parse(parsed.nutritionEntries || []),
        identityMetrics: z.array(IdentityMetricSchema).parse(parsed.identityMetrics || []),
        identityEntries: z.array(IdentityEntrySchema).parse(parsed.identityEntries || []),
        todoItems: z.array(TodoItemSchema).parse(parsed.todoItems || []),
      };
      
      resolve(validated);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};
