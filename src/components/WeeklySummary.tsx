import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { KpiCard } from './KpiCard';
import {
  Target, TrendingUp, Award, ChevronLeft, ChevronRight,
  ClipboardList, Calendar, Clock, AlertTriangle, Trophy, Apple, Activity,
} from 'lucide-react';
import type { WeeklySummary as WeeklySummaryType } from '@/services/analyticsService';
import type { TodoItem } from '@/services/dataService';

interface WeeklySummaryProps {
  summary: WeeklySummaryType;
  onWeekChange: (offset: number) => void;
  weekOffset: number;
  todoItems: TodoItem[];
  onToggleTodo: (todoId: string) => void;
}

export const WeeklySummary = ({ summary, onWeekChange, weekOffset, todoItems, onToggleTodo }: WeeklySummaryProps) => {
  const today = new Date().toISOString().split('T')[0];

  const upcomingTasks = [...todoItems]
    .filter(t => !t.completed)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  const isOverdue = (dueDate: string) => dueDate < today;

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return {
      dayName: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][i],
      date: d.toISOString().split('T')[0],
      dayNum: d.getDate(),
      isToday: d.toISOString().split('T')[0] === today,
      tasks: todoItems.filter(t => t.dueDate === d.toISOString().split('T')[0]),
    };
  });

  const getPriorityDot = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-task-high';
      case 'medium': return 'bg-task-medium';
      case 'low': return 'bg-task-low';
      default: return 'bg-muted-foreground';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between pb-4 border-b border-border/60">
        <div>
          <h2 className="font-display text-3xl tracking-tight">Weekly Overview</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {summary.weekStart} — {summary.weekEnd}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => onWeekChange(weekOffset - 1)}>
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 text-xs"
            onClick={() => onWeekChange(0)}
            disabled={weekOffset === 0}
          >
            Current
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onWeekChange(weekOffset + 1)}
            disabled={weekOffset === 0}
          >
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Habits"
          value={`${summary.completionRate}%`}
          footnote={`${summary.habitsCompleted} of ${summary.habitsTarget} completed`}
          icon={Target}
        />
        <KpiCard
          label="Records"
          value={summary.personalRecords}
          footnote="New achievements"
          icon={Trophy}
        />
        <KpiCard
          label="Nutrition"
          value={`${summary.nutritionScore}%`}
          footnote="Goal achievement"
          icon={Apple}
        />
        <KpiCard
          label="Identity"
          value={`${summary.identityAlignment}%`}
          footnote="Value alignment"
          icon={Activity}
        />
      </div>

      {/* Week strip */}
      <Card className="border border-border/60">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              This week
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((wd) => (
              <div
                key={wd.date}
                className={`flex flex-col items-center py-2.5 px-1 rounded-md transition-colors ${
                  wd.isToday ? 'bg-primary/8 ring-1 ring-primary/20' : 'bg-secondary/50'
                }`}
              >
                <span className="text-[10px] font-medium text-muted-foreground">{wd.dayName}</span>
                <span className={`text-base font-display mt-0.5 ${wd.isToday ? 'text-primary' : 'text-foreground'}`}>
                  {wd.dayNum}
                </span>
                {wd.tasks.length > 0 && (
                  <div className="flex gap-0.5 mt-1.5">
                    {wd.tasks.slice(0, 3).map((t) => (
                      <div
                        key={t.id}
                        className={`w-1 h-1 rounded-full ${
                          t.completed ? 'bg-muted-foreground/30' : getPriorityDot(t.priority)
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bottom grid: Tasks + Insights */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Tasks */}
        {upcomingTasks.length > 0 && (
          <Card className="border border-border/60">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <ClipboardList className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Upcoming tasks
                </span>
              </div>
              <div className="space-y-1.5">
                {upcomingTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center gap-3 py-2.5 px-3 rounded-md ${
                      isOverdue(task.dueDate) ? 'bg-destructive/5' : 'bg-secondary/40'
                    }`}
                  >
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={() => onToggleTodo(task.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Clock className="w-3 h-3 text-muted-foreground" strokeWidth={1.75} />
                        <span className={`text-[11px] ${isOverdue(task.dueDate) ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                          {task.dueDate}
                        </span>
                        {isOverdue(task.dueDate) && (
                          <Badge variant="destructive" className="text-[9px] px-1.5 py-0 h-4 gap-0.5">
                            <AlertTriangle className="w-2.5 h-2.5" strokeWidth={1.75} />
                            Overdue
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Top Habits + Insights */}
        <div className="space-y-6">
          {summary.topHabits.length > 0 && (
            <Card className="border border-border/60">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Top habits
                  </span>
                </div>
                <div className="space-y-2">
                  {summary.topHabits.map((habit, index) => (
                    <div key={habit.name} className="flex items-center justify-between py-2 px-3 bg-secondary/40 rounded-md">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-muted-foreground w-4 text-center">{index + 1}</span>
                        <span className="text-sm font-medium">{habit.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground font-medium tabular-nums">
                        {habit.completionRate.toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {summary.insights.length > 0 && (
            <Card className="border border-border/60">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Insights
                  </span>
                </div>
                <div className="space-y-2.5">
                  {summary.insights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-3 text-sm">
                      <div className="w-1 h-1 rounded-full bg-primary mt-2 shrink-0" />
                      <p className="text-muted-foreground leading-relaxed">{insight}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
