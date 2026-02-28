import { useState, useEffect } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { TextSizeSelector } from '@/components/TextSizeSelector';
import { HabitTracker } from '@/components/HabitTracker';
import { AthleticPerformance } from '@/components/AthleticPerformance';
import { ReadingTracker } from '@/components/ReadingTracker';
import { NutritionTracker } from '@/components/NutritionTracker';
import { IdentityMetrics } from '@/components/IdentityMetrics';
import { WeeklySummary } from '@/components/WeeklySummary';
import { DataManagement } from '@/components/DataManagement';
import { TodoChecklist } from '@/components/TodoChecklist';
import { CalendarView } from '@/components/CalendarView';
import { loadData, saveData } from '@/services/dataService';
import type {
  PerformanceData,
  Habit,
  HabitEntry,
  AthleticPerformance as AthleticPerf,
  Book,
  NutritionEntry,
  IdentityMetric,
  IdentityEntry,
  TodoItem,
} from '@/services/dataService';
import type { MacroTarget } from '@/components/MacroSettings';
import { generateWeeklySummary, detectPersonalRecords } from '@/services/analyticsService';
import { useTheme } from '@/hooks/useTheme';
import { useTextSize } from '@/hooks/useTextSize';
import { Separator } from '@/components/ui/separator';

const Dashboard = () => {
  const [data, setData] = useState<PerformanceData>(loadData());
  const [weekOffset, setWeekOffset] = useState(0);
  const [macroTargets, setMacroTargets] = useState<MacroTarget[]>([]);
  const [activeSection, setActiveSection] = useState('summary');

  const { theme, toggleTheme } = useTheme();
  const { textSize, setTextSize, TEXT_SIZE_LABELS } = useTextSize();

  useEffect(() => {
    saveData(data);
    console.log('Data saved:', data);
  }, [data]);

  // Habit functions
  const handleAddHabit = (habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const newHabit: Habit = {
      ...habit,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setData({ ...data, habits: [...data.habits, newHabit] });
  };

  const handleDeleteHabit = (habitId: string) => {
    setData({
      ...data,
      habits: data.habits.filter(h => h.id !== habitId),
      habitEntries: data.habitEntries.filter(e => e.habitId !== habitId),
    });
  };

  const handleToggleHabit = (habitId: string, date: string) => {
    const existingEntry = data.habitEntries.find(e => e.habitId === habitId && e.date === date);
    if (existingEntry) {
      setData({
        ...data,
        habitEntries: data.habitEntries.map(e =>
          e.id === existingEntry.id ? { ...e, completed: !e.completed } : e
        ),
      });
    } else {
      const newEntry: HabitEntry = {
        id: crypto.randomUUID(),
        habitId,
        date,
        completed: true,
      };
      setData({ ...data, habitEntries: [...data.habitEntries, newEntry] });
    }
  };

  const handleUpdateHabitValue = (habitId: string, date: string, value: number) => {
    const habit = data.habits.find(h => h.id === habitId);
    if (!habit) return;
    const dailyGoal = habit.dailyGoal || 1;
    const completed = value >= dailyGoal;
    const existingEntry = data.habitEntries.find(e => e.habitId === habitId && e.date === date);
    if (existingEntry) {
      setData({
        ...data,
        habitEntries: data.habitEntries.map(e =>
          e.id === existingEntry.id ? { ...e, value, completed } : e
        ),
      });
    } else {
      const newEntry: HabitEntry = {
        id: crypto.randomUUID(),
        habitId,
        date,
        completed,
        value,
      };
      setData({ ...data, habitEntries: [...data.habitEntries, newEntry] });
    }
  };

  // Athletic performance
  const handleAddPerformance = (perf: Omit<AthleticPerf, 'id' | 'isPersonalRecord'>) => {
    const newPerf: AthleticPerf = { ...perf, id: crypto.randomUUID(), isPersonalRecord: false };
    const updatedPerformances = [...data.athleticPerformance, newPerf];
    const withRecords = detectPersonalRecords(updatedPerformances);
    setData({
      ...data,
      athleticPerformance: updatedPerformances.map(p => ({
        ...p,
        isPersonalRecord: withRecords.some(r => r.id === p.id && r.isPersonalRecord),
      })),
    });
  };

  // Books
  const handleAddBook = (book: Omit<Book, 'id'>) => {
    setData({ ...data, books: [...data.books, { ...book, id: crypto.randomUUID() }] });
  };
  const handleDeleteBook = (bookId: string) => {
    setData({ ...data, books: data.books.filter(b => b.id !== bookId) });
  };
  const handleUpdateProgress = (bookId: string, currentPage: number) => {
    setData({ ...data, books: data.books.map(b => (b.id === bookId ? { ...b, currentPage } : b)) });
  };
  const handleMarkComplete = (bookId: string) => {
    setData({
      ...data,
      books: data.books.map(b =>
        b.id === bookId
          ? { ...b, status: 'completed' as const, completedDate: new Date().toISOString().split('T')[0] }
          : b
      ),
    });
  };

  // Nutrition
  const handleAddNutrition = (entry: Omit<NutritionEntry, 'id'>) => {
    setData({ ...data, nutritionEntries: [...data.nutritionEntries, { ...entry, id: crypto.randomUUID() }] });
  };
  const handleAddNutritionEntries = (entries: Omit<NutritionEntry, 'id'>[]) => {
    const newEntries: NutritionEntry[] = entries.map(e => ({ ...e, id: crypto.randomUUID() }));
    setData({ ...data, nutritionEntries: [...data.nutritionEntries, ...newEntries] });
  };
  const handleDeleteNutrition = (entryId: string) => {
    setData({ ...data, nutritionEntries: data.nutritionEntries.filter(e => e.id !== entryId) });
  };
  const handleDeleteMeal = (mealId: string) => {
    setData({ ...data, nutritionEntries: data.nutritionEntries.filter(e => e.mealId !== mealId) });
  };

  // Macros
  const handleAddMacro = (macro: Omit<MacroTarget, 'id'>) => {
    setMacroTargets([...macroTargets, { ...macro, id: crypto.randomUUID() }]);
  };
  const handleToggleMacroTracking = (macroId: string) => {
    setMacroTargets(macroTargets.map(m => m.id === macroId ? { ...m, isTracked: !m.isTracked } : m));
  };
  const handleDeleteMacro = (macroId: string) => {
    setMacroTargets(macroTargets.filter(m => m.id !== macroId));
  };
  const handleUpdateMacroTarget = (macroId: string, target: number) => {
    setMacroTargets(macroTargets.map(m => m.id === macroId ? { ...m, target } : m));
  };

  // Identity
  const handleAddIdentityMetric = (metric: Omit<IdentityMetric, 'id'>) => {
    setData({ ...data, identityMetrics: [...data.identityMetrics, { ...metric, id: crypto.randomUUID() }] });
  };
  const handleDeleteIdentityMetric = (metricId: string) => {
    setData({
      ...data,
      identityMetrics: data.identityMetrics.filter(m => m.id !== metricId),
      identityEntries: data.identityEntries.filter(e => e.metricId !== metricId),
    });
  };
  const handleAddIdentityEntry = (entry: Omit<IdentityEntry, 'id'>) => {
    setData({ ...data, identityEntries: [...data.identityEntries, { ...entry, id: crypto.randomUUID() }] });
  };

  // Todos
  const handleAddTodo = (todo: Omit<TodoItem, 'id' | 'createdAt' | 'completed' | 'completedDate'>) => {
    const newTodo: TodoItem = {
      ...todo,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setData({ ...data, todoItems: [...data.todoItems, newTodo] });
  };
  const handleToggleTodo = (todoId: string) => {
    setData({
      ...data,
      todoItems: data.todoItems.map(t =>
        t.id === todoId
          ? { ...t, completed: !t.completed, completedDate: !t.completed ? new Date().toISOString().split('T')[0] : undefined }
          : t
      ),
    });
  };
  const handleDeleteTodo = (todoId: string) => {
    setData({ ...data, todoItems: data.todoItems.filter(t => t.id !== todoId) });
  };

  const handleImport = (importedData: PerformanceData) => setData(importedData);

  const weeklySummary = generateWeeklySummary(
    data.habits,
    data.habitEntries,
    data.athleticPerformance,
    data.nutritionEntries,
    data.identityEntries,
    weekOffset
  );

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const renderSection = () => {
    switch (activeSection) {
      case 'summary':
        return (
          <WeeklySummary
            summary={weeklySummary}
            onWeekChange={setWeekOffset}
            weekOffset={weekOffset}
            todoItems={data.todoItems}
            onToggleTodo={handleToggleTodo}
          />
        );
      case 'habits':
        return (
          <HabitTracker
            habits={data.habits}
            habitEntries={data.habitEntries}
            onAddHabit={handleAddHabit}
            onDeleteHabit={handleDeleteHabit}
            onToggleHabit={handleToggleHabit}
            onUpdateHabitValue={handleUpdateHabitValue}
          />
        );
      case 'checklist':
        return (
          <TodoChecklist
            todoItems={data.todoItems}
            onAddTodo={handleAddTodo}
            onToggleTodo={handleToggleTodo}
            onDeleteTodo={handleDeleteTodo}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            todoItems={data.todoItems}
            onToggleTodo={handleToggleTodo}
          />
        );
      case 'athletic':
        return (
          <AthleticPerformance
            performances={data.athleticPerformance}
            onAddPerformance={handleAddPerformance}
          />
        );
      case 'reading':
        return (
          <ReadingTracker
            books={data.books}
            onAddBook={handleAddBook}
            onDeleteBook={handleDeleteBook}
            onUpdateProgress={handleUpdateProgress}
            onMarkComplete={handleMarkComplete}
          />
        );
      case 'nutrition':
        return (
          <NutritionTracker
            nutritionEntries={data.nutritionEntries}
            macroTargets={macroTargets}
            onAddEntry={handleAddNutrition}
            onAddEntries={handleAddNutritionEntries}
            onDeleteEntry={handleDeleteNutrition}
            onDeleteMeal={handleDeleteMeal}
            onAddMacro={handleAddMacro}
            onToggleMacroTracking={handleToggleMacroTracking}
            onDeleteMacro={handleDeleteMacro}
            onUpdateMacroTarget={handleUpdateMacroTarget}
          />
        );
      case 'identity':
        return (
          <IdentityMetrics
            metrics={data.identityMetrics}
            entries={data.identityEntries}
            onAddMetric={handleAddIdentityMetric}
            onDeleteMetric={handleDeleteIdentityMetric}
            onAddEntry={handleAddIdentityEntry}
          />
        );
      case 'data':
        return (
          <DataManagement
            data={data}
            onImport={handleImport}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <SidebarInset>
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-sm">
          <div className="flex items-center justify-between h-12 px-4 lg:px-6">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="w-7 h-7" />
              <Separator orientation="vertical" className="h-4" />
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {todayFormatted}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <TextSizeSelector
                textSize={textSize}
                onSetTextSize={setTextSize}
                labels={TEXT_SIZE_LABELS}
              />
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 px-4 lg:px-8 py-6 lg:py-8 max-w-6xl">
          {renderSection()}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Dashboard;
