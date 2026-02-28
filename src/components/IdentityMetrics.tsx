import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Target, Trash2, Trophy } from 'lucide-react';
import type { IdentityMetric, IdentityEntry } from '@/services/dataService';
import { calculateProgress } from '@/services/analyticsService';
import { SectionHeader } from './SectionHeader';

interface IdentityMetricsProps {
  metrics: IdentityMetric[];
  entries: IdentityEntry[];
  onAddMetric: (metric: Omit<IdentityMetric, 'id'>) => void;
  onDeleteMetric: (metricId: string) => void;
  onAddEntry: (entry: Omit<IdentityEntry, 'id'>) => void;
}

export const IdentityMetrics = ({ metrics, entries, onAddMetric, onDeleteMetric, onAddEntry }: IdentityMetricsProps) => {
  const [isMetricDialogOpen, setIsMetricDialogOpen] = useState(false);
  const [isEntryDialogOpen, setIsEntryDialogOpen] = useState(false);
  const [newMetric, setNewMetric] = useState({ name: '', description: '', targetPercentage: 80, color: '#6366f1' });
  const [newEntry, setNewEntry] = useState({ metricId: '', date: new Date().toISOString().split('T')[0], value: 0, maxValue: 10 });

  const handleAddMetric = () => {
    if (!newMetric.name.trim()) return;
    onAddMetric(newMetric);
    setNewMetric({ name: '', description: '', targetPercentage: 80, color: '#6366f1' });
    setIsMetricDialogOpen(false);
  };

  const handleAddEntry = () => {
    if (!newEntry.metricId || newEntry.value < 0 || newEntry.maxValue <= 0) return;
    onAddEntry(newEntry);
    setNewEntry({ metricId: '', date: new Date().toISOString().split('T')[0], value: 0, maxValue: 10 });
    setIsEntryDialogOpen(false);
  };

  const openEntryDialog = (metricId: string) => {
    setNewEntry({ ...newEntry, metricId });
    setIsEntryDialogOpen(true);
  };

  const getMetricProgress = (metric: IdentityMetric) => {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const weekEntries = entries.filter(e => e.metricId === metric.id && new Date(e.date) >= weekStart);
    if (weekEntries.length === 0) return calculateProgress(0, metric.targetPercentage, '%');
    const avgPercentage = weekEntries.reduce((sum, e) => sum + (e.value / e.maxValue) * 100, 0) / weekEntries.length;
    return calculateProgress(avgPercentage, metric.targetPercentage, '%');
  };

  return (
    <div>
      <SectionHeader
        title="Identity"
        subtitle="Track alignment with your aspirations"
        action={{ label: 'Add metric', onClick: () => setIsMetricDialogOpen(true) }}
      />

      {/* Add Metric Dialog */}
      <Dialog open={isMetricDialogOpen} onOpenChange={setIsMetricDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-xl">New Metric</DialogTitle>
            <DialogDescription>Define who you want to become</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Name</Label>
              <Input value={newMetric.name} onChange={(e) => setNewMetric({ ...newMetric, name: e.target.value })} placeholder="Writer, Athlete, Leader" className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Description</Label>
              <Input value={newMetric.description} onChange={(e) => setNewMetric({ ...newMetric, description: e.target.value })} placeholder="I write daily and publish regularly" className="h-9" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Target (%)</Label>
                <Input type="number" min="0" max="100" value={newMetric.targetPercentage} onChange={(e) => setNewMetric({ ...newMetric, targetPercentage: Number(e.target.value) })} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Color</Label>
                <Input type="color" value={newMetric.color} onChange={(e) => setNewMetric({ ...newMetric, color: e.target.value })} className="h-9" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsMetricDialogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddMetric}>Create</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Log Entry Dialog */}
      <Dialog open={isEntryDialogOpen} onOpenChange={setIsEntryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Log Progress</DialogTitle>
            <DialogDescription>Rate your alignment today</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Date</Label>
              <Input type="date" value={newEntry.date} onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })} className="h-9" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Score</Label>
                <Input type="number" min="0" value={newEntry.value} onChange={(e) => setNewEntry({ ...newEntry, value: Number(e.target.value) })} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Out of</Label>
                <Input type="number" min="1" value={newEntry.maxValue} onChange={(e) => setNewEntry({ ...newEntry, maxValue: Number(e.target.value) })} className="h-9" />
              </div>
            </div>
            <div className="p-3 bg-secondary/50 rounded-md text-center">
              <p className="text-xs text-muted-foreground mb-1">Score</p>
              <p className="font-display text-2xl tabular-nums">
                {newEntry.value}/{newEntry.maxValue}
                <span className="text-sm text-muted-foreground ml-2">
                  ({((newEntry.value / newEntry.maxValue) * 100).toFixed(0)}%)
                </span>
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsEntryDialogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddEntry}>Log</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => {
          const progress = getMetricProgress(metric);
          return (
            <Card key={metric.id} className="border border-border/60">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: metric.color }} />
                      <h4 className="text-sm font-medium truncate">{metric.name}</h4>
                    </div>
                    {metric.description && (
                      <p className="text-xs text-muted-foreground mt-1 ml-4">{metric.description}</p>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => onDeleteMetric(metric.id)} className="text-muted-foreground/50 hover:text-destructive h-7 w-7">
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </Button>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">This week</span>
                    <span className="font-medium tabular-nums">{progress.percentage}% / {metric.targetPercentage}%</span>
                  </div>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(progress.percentage, 100)}%`, backgroundColor: metric.color }}
                    />
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-1.5 h-8 text-xs font-medium"
                  onClick={() => openEntryDialog(metric.id)}
                >
                  <Target className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Log progress
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {metrics.length === 0 && (
        <Card className="border-dashed border-border/60">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Trophy className="w-8 h-8 text-muted-foreground/40 mb-3" strokeWidth={1.5} />
            <p className="text-sm font-medium mb-1">No metrics yet</p>
            <p className="text-xs text-muted-foreground mb-4">Define your aspirations</p>
            <Button size="sm" onClick={() => setIsMetricDialogOpen(true)} className="gap-1.5 h-8 text-xs">
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              Add metric
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
