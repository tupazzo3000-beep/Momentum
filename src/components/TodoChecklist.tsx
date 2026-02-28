import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Trash2, ClipboardList, Clock, AlertTriangle } from 'lucide-react';
import type { TodoItem } from '@/services/dataService';
import { SectionHeader } from './SectionHeader';

interface TodoChecklistProps {
  todoItems: TodoItem[];
  onAddTodo: (todo: Omit<TodoItem, 'id' | 'createdAt' | 'completed' | 'completedDate'>) => void;
  onToggleTodo: (todoId: string) => void;
  onDeleteTodo: (todoId: string) => void;
}

export const TodoChecklist = ({ todoItems, onAddTodo, onToggleTodo, onDeleteTodo }: TodoChecklistProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [newTodo, setNewTodo] = useState({
    title: '',
    description: '',
    dueDate: new Date().toISOString().split('T')[0],
    priority: 'medium' as 'low' | 'medium' | 'high',
  });

  const handleAdd = () => {
    if (!newTodo.title.trim() || !newTodo.dueDate) return;
    onAddTodo(newTodo);
    setNewTodo({ title: '', description: '', dueDate: new Date().toISOString().split('T')[0], priority: 'medium' });
    setIsDialogOpen(false);
  };

  const today = new Date().toISOString().split('T')[0];
  const isOverdue = (item: TodoItem) => !item.completed && item.dueDate < today;
  const isDueToday = (item: TodoItem) => item.dueDate === today;

  const filteredItems = todoItems.filter(item => {
    if (filter === 'active') return !item.completed;
    if (filter === 'completed') return item.completed;
    return true;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) return priorityOrder[a.priority] - priorityOrder[b.priority];
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const activeCount = todoItems.filter(t => !t.completed).length;
  const overdueCount = todoItems.filter(t => isOverdue(t)).length;

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-task-high/10 text-task-high border-task-high/20';
      case 'medium': return 'bg-task-medium/10 text-task-medium border-task-medium/20';
      case 'low': return 'bg-primary/8 text-primary border-primary/15';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div>
      <SectionHeader
        title="Tasks"
        subtitle={`${activeCount} remaining${overdueCount > 0 ? ` / ${overdueCount} overdue` : ''}`}
        action={{ label: 'Add task', onClick: () => setIsDialogOpen(true) }}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-xl">New Task</DialogTitle>
            <DialogDescription>Create a task with a due date</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Title</Label>
              <Input value={newTodo.title} onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })} placeholder="Submit report" className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Description</Label>
              <Input value={newTodo.description} onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })} placeholder="Additional details" className="h-9" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Due date</Label>
                <Input type="date" value={newTodo.dueDate} onChange={(e) => setNewTodo({ ...newTodo, dueDate: e.target.value })} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Priority</Label>
                <Select value={newTodo.priority} onValueChange={(v: 'low' | 'medium' | 'high') => setNewTodo({ ...newTodo, priority: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} disabled={!newTodo.title.trim()}>Add</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filter */}
      <div className="flex gap-1 mb-5">
        {(['all', 'active', 'completed'] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter(f)}
            className="capitalize h-7 px-3 text-xs font-medium"
          >
            {f}
          </Button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-1.5">
        {sortedItems.map((item) => (
          <div
            key={item.id}
            className={`flex items-start gap-3 py-2.5 px-3 rounded-md border transition-colors ${
              item.completed ? 'opacity-50 bg-secondary/30 border-transparent' :
              isOverdue(item) ? 'bg-destructive/4 border-destructive/10' :
              'bg-card border-border/40 hover:border-border'
            }`}
          >
            <Checkbox
              checked={item.completed}
              onCheckedChange={() => onToggleTodo(item.id)}
              className="mt-0.5"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className={`text-sm font-medium ${item.completed ? 'line-through text-muted-foreground' : ''}`}>
                  {item.title}
                </p>
                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-4 border ${getPriorityStyle(item.priority)}`}>
                  {item.priority}
                </Badge>
                {isOverdue(item) && (
                  <Badge variant="destructive" className="text-[9px] px-1.5 py-0 h-4 gap-0.5">
                    <AlertTriangle className="w-2.5 h-2.5" strokeWidth={1.75} />
                    Overdue
                  </Badge>
                )}
                {isDueToday(item) && !item.completed && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-primary border-primary/20">
                    Today
                  </Badge>
                )}
              </div>
              {item.description && (
                <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
              )}
              <div className="flex items-center gap-1 mt-1 text-[11px] text-muted-foreground">
                <Clock className="w-3 h-3" strokeWidth={1.75} />
                <span>{item.dueDate}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDeleteTodo(item.id)}
              className="h-7 w-7 text-muted-foreground/50 hover:text-destructive shrink-0"
            >
              <Trash2 className="w-3 h-3" strokeWidth={1.75} />
            </Button>
          </div>
        ))}
      </div>

      {sortedItems.length === 0 && (
        <Card className="border-dashed border-border/60">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ClipboardList className="w-8 h-8 text-muted-foreground/40 mb-3" strokeWidth={1.5} />
            <p className="text-sm font-medium mb-1">
              {filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              {filter === 'all' ? 'Add tasks to track your to-dos' : 'Try a different filter'}
            </p>
            {filter === 'all' && (
              <Button size="sm" onClick={() => setIsDialogOpen(true)} className="gap-1.5 h-8 text-xs">
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                Add task
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
