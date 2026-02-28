import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Trash2, Check, Circle, Hash } from 'lucide-react';
import type { Habit, HabitEntry } from '@/services/dataService';
import type { ProgressMetric } from '@/services/analyticsService';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

interface HabitCardProps {
  habit: Habit;
  progress: ProgressMetric;
  todayEntry: HabitEntry | undefined;
  isCompleted: boolean;
  todayValue: number;
  weekDayStatuses: Array<{ day: number; scheduled: boolean; completed: boolean; isPast: boolean }>;
  onToggle: () => void;
  onDelete: () => void;
  onUpdateValue: (value: number) => void;
}

export const HabitCard = ({
  habit,
  progress,
  isCompleted,
  todayValue,
  weekDayStatuses,
  onToggle,
  onDelete,
  onUpdateValue,
}: HabitCardProps) => {
  const trackingType = habit.trackingType || 'checkbox';
  const dailyGoal = habit.dailyGoal || 1;
  const dailyGoalUnit = habit.dailyGoalUnit || '';
  const dailyProgress = trackingType === 'amount' ? Math.min((todayValue / dailyGoal) * 100, 100) : 0;

  return (
    <Card className="border border-border/60">
      <CardContent className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: habit.color }}
              />
              <h4 className="text-sm font-medium truncate">{habit.name}</h4>
            </div>
            {habit.description && (
              <p className="text-xs text-muted-foreground mt-1 ml-4">{habit.description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="text-muted-foreground hover:text-destructive h-7 w-7 shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Button>
        </div>

        {/* Weekly day strip */}
        <div className="flex gap-1 justify-between">
          {weekDayStatuses.map((ds, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-muted-foreground/70">{DAY_LABELS[ds.day]}</span>
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${
                  ds.completed
                    ? 'text-primary-foreground'
                    : ds.scheduled && ds.isPast
                    ? 'bg-destructive/10 text-destructive/60'
                    : ds.scheduled
                    ? 'bg-secondary text-muted-foreground/50'
                    : 'text-muted-foreground/20'
                }`}
                style={ds.completed ? { backgroundColor: habit.color } : undefined}
              >
                {ds.completed ? <Check className="w-3 h-3" strokeWidth={2.5} /> : ds.scheduled ? <Circle className="w-2 h-2" strokeWidth={1.5} /> : null}
              </div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">This week</span>
            <span className="font-medium tabular-nums">
              {progress.current}/{progress.target}
            </span>
          </div>
          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress.percentage}%`,
                backgroundColor: habit.color,
              }}
            />
          </div>
        </div>

        {/* Tracking UI */}
        {trackingType === 'amount' ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Hash className="w-3 h-3" strokeWidth={1.75} />
              <span>Goal: {dailyGoal} {dailyGoalUnit}</span>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={todayValue || ''}
                onChange={(e) => onUpdateValue(Number(e.target.value))}
                placeholder="0"
                className="w-20 h-8 text-sm"
                min={0}
              />
              <span className="text-xs text-muted-foreground shrink-0">{dailyGoalUnit}</span>
              <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${dailyProgress}%`, backgroundColor: habit.color }}
                />
              </div>
              <span className="text-[11px] font-medium tabular-nums w-8 text-right">
                {Math.round(dailyProgress)}%
              </span>
            </div>
          </div>
        ) : (
          <Button
            variant={isCompleted ? 'default' : 'outline'}
            size="sm"
            className="w-full gap-1.5 h-8 text-xs font-medium"
            onClick={onToggle}
          >
            {isCompleted ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                Completed
              </>
            ) : (
              <>
                <Circle className="w-3.5 h-3.5" strokeWidth={1.75} />
                Mark complete
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
