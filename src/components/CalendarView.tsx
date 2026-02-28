import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import type { TodoItem } from '@/services/dataService';
import { SectionHeader } from './SectionHeader';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface CalendarViewProps {
  todoItems: TodoItem[];
  onToggleTodo: (todoId: string) => void;
}

export const CalendarView = ({ todoItems, onToggleTodo }: CalendarViewProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startOffset = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const todayDate = today.getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const getDateStr = (day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const getTasksForDay = (day: number): TodoItem[] => todoItems.filter(t => t.dueDate === getDateStr(day));
  const selectedTasks = selectedDay ? getTasksForDay(selectedDay) : [];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => { setCurrentDate(new Date()); setSelectedDay(new Date().getDate()); };

  const getPriorityDotClass = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-task-high';
      case 'medium': return 'bg-task-medium';
      case 'low': return 'bg-task-low';
      default: return 'bg-muted-foreground';
    }
  };

  const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-task-high/10 text-task-high border-task-high/20';
      case 'medium': return 'bg-task-medium/10 text-task-medium border-task-medium/20';
      case 'low': return 'bg-primary/8 text-primary border-primary/15';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div>
      <SectionHeader title="Calendar" subtitle="View tasks and schedule at a glance" />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calendar Grid */}
        <Card className="lg:col-span-2 border border-border/60">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg">
                {MONTH_NAMES[month]} {year}
              </h3>
              <div className="flex gap-1">
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={prevMonth}>
                  <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                </Button>
                <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs" onClick={goToToday}>
                  Today
                </Button>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={nextMonth}>
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </Button>
              </div>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 mb-1">
              {DAY_HEADERS.map((d) => (
                <div key={d} className="text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70 py-2">
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar cells */}
            <div className="grid grid-cols-7 gap-px bg-border/40 rounded-md overflow-hidden">
              {cells.map((day, i) => {
                if (day === null) {
                  return <div key={`empty-${i}`} className="bg-background min-h-[3.5rem] p-1" />;
                }

                const tasks = getTasksForDay(day);
                const isToday = isCurrentMonth && day === todayDate;
                const isSelected = day === selectedDay;
                const isPast = isCurrentMonth && day < todayDate;

                return (
                  <button
                    key={day}
                    className={`
                      bg-background min-h-[3.5rem] p-1.5 text-left transition-colors relative
                      hover:bg-accent/30 cursor-pointer
                      ${isSelected ? 'ring-1 ring-primary/30 ring-inset bg-primary/4' : ''}
                      ${isPast && !isToday ? 'opacity-50' : ''}
                    `}
                    onClick={() => setSelectedDay(day)}
                  >
                    <span
                      className={`
                        text-xs font-medium inline-flex items-center justify-center w-5 h-5 rounded-full
                        ${isToday ? 'bg-primary text-primary-foreground' : ''}
                      `}
                    >
                      {day}
                    </span>
                    {tasks.length > 0 && (
                      <div className="flex flex-wrap gap-0.5 mt-1">
                        {tasks.slice(0, 3).map((task) => (
                          <div
                            key={task.id}
                            className={`w-1 h-1 rounded-full ${
                              task.completed ? 'bg-muted-foreground/20' : getPriorityDotClass(task.priority)
                            }`}
                          />
                        ))}
                        {tasks.length > 3 && (
                          <span className="text-[7px] text-muted-foreground">+{tasks.length - 3}</span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Selected Day Detail */}
        <Card className="border border-border/60">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {selectedDay ? `${MONTH_NAMES[month]} ${selectedDay}` : 'Select a day'}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mb-4">
              {selectedTasks.length > 0
                ? `${selectedTasks.length} task${selectedTasks.length !== 1 ? 's' : ''}`
                : 'No tasks scheduled'}
            </p>

            {selectedTasks.length > 0 ? (
              <div className="space-y-1.5">
                {selectedTasks
                  .sort((a, b) => {
                    const p = { high: 0, medium: 1, low: 2 };
                    return (p[a.priority] ?? 3) - (p[b.priority] ?? 3);
                  })
                  .map((task) => (
                    <div
                      key={task.id}
                      className={`flex items-start gap-2 p-2.5 rounded-md bg-secondary/40 ${
                        task.completed ? 'opacity-50' : ''
                      }`}
                    >
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={() => onToggleTodo(task.id)}
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">{task.description}</p>
                        )}
                        <Badge variant="outline" className={`text-[9px] px-1.5 py-0 h-4 mt-1 border ${getPriorityBadgeClass(task.priority)}`}>
                          {task.priority}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Calendar className="w-6 h-6 text-muted-foreground/30 mb-2" strokeWidth={1.5} />
                <p className="text-xs text-muted-foreground">
                  {selectedDay ? 'No tasks this day' : 'Click a day to view'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
