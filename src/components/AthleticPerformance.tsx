import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Trophy, TrendingUp } from 'lucide-react';
import type { AthleticPerformance as AthleticPerf } from '@/services/dataService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SectionHeader } from './SectionHeader';

interface AthleticPerformanceProps {
  performances: AthleticPerf[];
  onAddPerformance: (perf: Omit<AthleticPerf, 'id' | 'isPersonalRecord'>) => void;
}

export const AthleticPerformance = ({ performances, onAddPerformance }: AthleticPerformanceProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedExercises, setSelectedExercises] = useState<Set<string>>(new Set());
  const [newPerformance, setNewPerformance] = useState({
    date: new Date().toISOString().split('T')[0],
    exerciseType: '',
    value: 0,
    unit: 'kg',
    notes: '',
  });

  const handleAddPerformance = () => {
    if (!newPerformance.exerciseType.trim() || newPerformance.value <= 0) return;
    onAddPerformance(newPerformance);
    setNewPerformance({ date: new Date().toISOString().split('T')[0], exerciseType: '', value: 0, unit: 'kg', notes: '' });
    setIsDialogOpen(false);
  };

  const exerciseTypes = Array.from(new Set(performances.map(p => p.exerciseType)));

  if (selectedExercises.size === 0 && exerciseTypes.length > 0) {
    setSelectedExercises(new Set(exerciseTypes));
  }

  const toggleExercise = (exercise: string) => {
    const newSelected = new Set(selectedExercises);
    if (newSelected.has(exercise)) newSelected.delete(exercise);
    else newSelected.add(exercise);
    setSelectedExercises(newSelected);
  };

  const chartData = performances
    .filter(p => selectedExercises.has(p.exerciseType))
    .reduce((acc, perf) => {
      const existing = acc.find(d => d.date === perf.date);
      if (existing) { existing[perf.exerciseType] = perf.value; }
      else { acc.push({ date: perf.date, [perf.exerciseType]: perf.value }); }
      return acc;
    }, [] as any[])
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Muted monochrome chart palette
  const colors = [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
  ];

  const personalRecords = performances
    .filter(p => p.isPersonalRecord)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div>
      <SectionHeader
        title="Athletic"
        subtitle="Track performance and personal records"
        action={{ label: 'Log performance', onClick: () => setIsDialogOpen(true) }}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Log Performance</DialogTitle>
            <DialogDescription>Record your workout data</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Exercise</Label>
              <Input value={newPerformance.exerciseType} onChange={(e) => setNewPerformance({ ...newPerformance, exerciseType: e.target.value })} placeholder="Bench Press" className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Date</Label>
              <Input type="date" value={newPerformance.date} onChange={(e) => setNewPerformance({ ...newPerformance, date: e.target.value })} className="h-9" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Value</Label>
                <Input type="number" value={newPerformance.value} onChange={(e) => setNewPerformance({ ...newPerformance, value: Number(e.target.value) })} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Unit</Label>
                <Input value={newPerformance.unit} onChange={(e) => setNewPerformance({ ...newPerformance, unit: e.target.value })} placeholder="kg" className="h-9" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Notes</Label>
              <Input value={newPerformance.notes} onChange={(e) => setNewPerformance({ ...newPerformance, notes: e.target.value })} placeholder="Optional notes" className="h-9" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddPerformance}>Log</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="space-y-6">
        {/* Personal Records */}
        {personalRecords.length > 0 && (
          <Card className="border border-border/60">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Personal records
                </span>
              </div>
              <div className="space-y-1.5">
                {personalRecords.map((record) => (
                  <div key={record.id} className="flex items-center justify-between py-2 px-3 bg-secondary/40 rounded-md">
                    <div>
                      <p className="text-sm font-medium">{record.exerciseType}</p>
                      <p className="text-[11px] text-muted-foreground">{record.date}</p>
                    </div>
                    <Badge variant="outline" className="text-xs font-medium tabular-nums gap-1">
                      <Trophy className="w-3 h-3" strokeWidth={1.75} />
                      {record.value} {record.unit}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Exercise filter + Chart */}
        {exerciseTypes.length > 0 && (
          <Card className="border border-border/60">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Performance trends
                </span>
              </div>

              {/* Exercise toggles */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                {exerciseTypes.map((exercise) => (
                  <Button
                    key={exercise}
                    variant={selectedExercises.has(exercise) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleExercise(exercise)}
                    className="h-7 px-2.5 text-xs"
                  >
                    {exercise}
                  </Button>
                ))}
              </div>

              {/* Chart */}
              {chartData.length > 0 && (
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      strokeOpacity={0.5}
                      horizontal={true}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                      tickLine={false}
                      axisLine={{ stroke: 'var(--border)' }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                      tickLine={false}
                      axisLine={false}
                      width={40}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '6px',
                        fontSize: '12px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                      }}
                    />
                    {Array.from(selectedExercises).map((exercise, index) => (
                      <Line
                        key={exercise}
                        type="monotone"
                        dataKey={exercise}
                        stroke={colors[index % colors.length]}
                        strokeWidth={1.5}
                        dot={{ r: 3, strokeWidth: 0 }}
                        activeDot={{ r: 4, strokeWidth: 0 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        )}

        {performances.length === 0 && (
          <Card className="border-dashed border-border/60">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Trophy className="w-8 h-8 text-muted-foreground/40 mb-3" strokeWidth={1.5} />
              <p className="text-sm font-medium mb-1">No data yet</p>
              <p className="text-xs text-muted-foreground mb-4">Start tracking athletic performance</p>
              <Button size="sm" onClick={() => setIsDialogOpen(true)} className="gap-1.5 h-8 text-xs">
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                Log performance
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
