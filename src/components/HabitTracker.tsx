import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Target } from 'lucide-react';
import type { Habit, HabitEntry } from '@/services/dataService';
import { calculateProgress } from '@/services/analyticsService';
import { DaySelector } from './DaySelector';
import { HabitCard } from './HabitCard';
import { SectionHeader } from './SectionHeader';

interface HabitTrackerProps {
  habits: Habit[];
  habitEntries: HabitEntry[];
  onAddHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => void;
  onDeleteHabit: (habitId: string) => void;
  onToggleHabit: (habitId: string, date: string) => void;
  onUpdateHabitValue: (habitId: string, date: string, value: number) => void;
}

export const HabitTracker = ({
  habits,
  habitEntries,
  onAddHabit,
  onDeleteHabit,
  onToggleHabit,
  onUpdateHabitValue,
}: HabitTrackerProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newHabit, setNewHabit] = useState({
    name: '',
    description: '',
    category: 'health' as const,
    target: 7,
    unit: 'days/week',
    color: '#3b82f6',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6] as number[],
    trackingType: 'checkbox' as 'checkbox' | 'amount',
    dailyGoal: 1,
    dailyGoalUnit: '',
  });

  const today = new Date().toISOString().split('T')[0];

  const handleAddHabit = () => {
    if (!newHabit.name.trim()) return;
    if (newHabit.scheduledDays.length === 0) return;
    onAddHabit({ ...newHabit, target: newHabit.scheduledDays.length });
    setNewHabit({
      name: '', description: '', category: 'health', target: 7, unit: 'days/week',
      color: '#3b82f6', scheduledDays: [0, 1, 2, 3, 4, 5, 6], trackingType: 'checkbox',
      dailyGoal: 1, dailyGoalUnit: '',
    });
    setIsDialogOpen(false);
  };

  const getHabitProgress = (habit: Habit) => {
    const scheduledDays = habit.scheduledDays || [0, 1, 2, 3, 4, 5, 6];
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    let completedCount = 0;
    scheduledDays.forEach(dayNum => {
      const date = new Date(weekStart);
      date.setDate(date.getDate() + dayNum);
      const dateStr = date.toISOString().split('T')[0];
      const entry = habitEntries.find(e => e.habitId === habit.id && e.date === dateStr);
      if (entry?.completed) completedCount++;
    });
    return calculateProgress(completedCount, scheduledDays.length, 'days/week');
  };

  const getWeekDayStatuses = (habit: Habit) => {
    const scheduledDays = habit.scheduledDays || [0, 1, 2, 3, 4, 5, 6];
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const todayDayNum = new Date().getDay();
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const entry = habitEntries.find(e => e.habitId === habit.id && e.date === dateStr);
      return { day: i, scheduled: scheduledDays.includes(i), completed: !!entry?.completed, isPast: i < todayDayNum };
    });
  };

  const getTodayEntry = (habitId: string) => habitEntries.find(e => e.habitId === habitId && e.date === today);
  const isTodayCompleted = (habitId: string) => !!getTodayEntry(habitId)?.completed;
  const getTodayValue = (habitId: string) => getTodayEntry(habitId)?.value || 0;

  return (
    <div>
      <SectionHeader
        title="Habits"
        subtitle="Build consistency, one day at a time"
        action={{ label: 'Add habit', onClick: () => setIsDialogOpen(true) }}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">New Habit</DialogTitle>
            <DialogDescription>Define a habit to track consistently</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Name</Label>
              <Input
                value={newHabit.name}
                onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                placeholder="Morning meditation"
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Description</Label>
              <Input
                value={newHabit.description}
                onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
                placeholder="10 minutes of mindfulness"
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Category</Label>
              <Select value={newHabit.category} onValueChange={(v: any) => setNewHabit({ ...newHabit, category: v })}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="productivity">Productivity</SelectItem>
                  <SelectItem value="social">Social</SelectItem>
                  <SelectItem value="learning">Learning</SelectItem>
                  <SelectItem value="athletic">Athletic</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Schedule</Label>
              <DaySelector
                selectedDays={newHabit.scheduledDays}
                onChange={(days) => setNewHabit({ ...newHabit, scheduledDays: days, target: days.length })}
              />
              <p className="text-[11px] text-muted-foreground">
                {newHabit.scheduledDays.length} day{newHabit.scheduledDays.length !== 1 ? 's' : ''} per week
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Tracking type</Label>
              <Select value={newHabit.trackingType} onValueChange={(v: 'checkbox' | 'amount') => setNewHabit({ ...newHabit, trackingType: v })}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="checkbox">Check (done / not done)</SelectItem>
                  <SelectItem value="amount">Amount (track a number)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {newHabit.trackingType === 'amount' && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Daily goal</Label>
                  <Input type="number" min={1} value={newHabit.dailyGoal} onChange={(e) => setNewHabit({ ...newHabit, dailyGoal: Number(e.target.value) })} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Unit</Label>
                  <Input value={newHabit.dailyGoalUnit} onChange={(e) => setNewHabit({ ...newHabit, dailyGoalUnit: e.target.value })} placeholder="glasses, minutes" className="h-9" />
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Color</Label>
              <Input type="color" value={newHabit.color} onChange={(e) => setNewHabit({ ...newHabit, color: e.target.value })} className="h-9" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddHabit} disabled={!newHabit.name.trim() || newHabit.scheduledDays.length === 0}>Create</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            progress={getHabitProgress(habit)}
            todayEntry={getTodayEntry(habit.id)}
            isCompleted={isTodayCompleted(habit.id)}
            todayValue={getTodayValue(habit.id)}
            weekDayStatuses={getWeekDayStatuses(habit)}
            onToggle={() => onToggleHabit(habit.id, today)}
            onDelete={() => onDeleteHabit(habit.id)}
            onUpdateValue={(value) => onUpdateHabitValue(habit.id, today, value)}
          />
        ))}
      </div>

      {habits.length === 0 && (
        <Card className="border-dashed border-border/60">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Target className="w-8 h-8 text-muted-foreground/40 mb-3" strokeWidth={1.5} />
            <p className="text-sm font-medium mb-1">No habits yet</p>
            <p className="text-xs text-muted-foreground mb-4">Start tracking your daily habits</p>
            <Button size="sm" onClick={() => setIsDialogOpen(true)} className="gap-1.5 h-8 text-xs">
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              Add habit
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
