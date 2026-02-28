import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Apple, Trash2, TrendingUp, Target } from 'lucide-react';
import type { NutritionEntry } from '@/services/dataService';
import { calculateProgress } from '@/services/analyticsService';
import { MacroSettings, type MacroTarget } from './MacroSettings';
import { MealLogDialog } from './MealLogDialog';

interface NutritionTrackerProps {
  nutritionEntries: NutritionEntry[];
  macroTargets: MacroTarget[];
  onAddEntry: (entry: Omit<NutritionEntry, 'id'>) => void;
  onAddEntries: (entries: Omit<NutritionEntry, 'id'>[]) => void;
  onDeleteEntry: (entryId: string) => void;
  onDeleteMeal: (mealId: string) => void;
  onAddMacro: (macro: Omit<MacroTarget, 'id'>) => void;
  onToggleMacroTracking: (macroId: string) => void;
  onDeleteMacro: (macroId: string) => void;
  onUpdateMacroTarget: (macroId: string, target: number) => void;
}

export const NutritionTracker = ({
  nutritionEntries,
  macroTargets,
  onAddEntries,
  onDeleteEntry,
  onDeleteMeal,
  onAddMacro,
  onToggleMacroTracking,
  onDeleteMacro,
  onUpdateMacroTarget,
}: NutritionTrackerProps) => {
  const today = new Date().toISOString().split('T')[0];
  const todayEntries = nutritionEntries.filter(e => e.date === today);
  const trackedMacros = macroTargets.filter(m => m.isTracked);

  const todayTotals = trackedMacros.map(macro => {
    const entries = todayEntries.filter(e => e.nutrient.toLowerCase() === macro.name.toLowerCase());
    const total = entries.reduce((sum, e) => sum + e.amount, 0);
    return { ...macro, current: total, progress: calculateProgress(total, macro.target, macro.unit), entries };
  });

  const groupedEntries = todayEntries.reduce((acc, entry) => {
    const key = entry.mealId || entry.id;
    if (!acc[key]) acc[key] = { label: entry.foodLabel, entries: [] };
    acc[key].entries.push(entry);
    if (entry.foodLabel) acc[key].label = entry.foodLabel;
    return acc;
  }, {} as Record<string, { label: string | undefined; entries: NutritionEntry[] }>);

  const nutrientGroups = nutritionEntries.reduce((acc, entry) => {
    if (!acc[entry.nutrient]) acc[entry.nutrient] = [];
    acc[entry.nutrient].push(entry);
    return acc;
  }, {} as Record<string, NutritionEntry[]>);

  return (
    <div>
      <div className="flex items-end justify-between pb-4 mb-6 border-b border-border/60">
        <div>
          <h2 className="font-display text-2xl tracking-tight">Nutrition</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Track intake and macros</p>
        </div>
        <MealLogDialog trackedMacros={trackedMacros} onAddEntries={onAddEntries} />
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="h-8">
          <TabsTrigger value="overview" className="gap-1.5 text-xs h-7 px-3">
            <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.75} />
            Overview
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1.5 text-xs h-7 px-3">
            <Target className="w-3.5 h-3.5" strokeWidth={1.75} />
            Targets
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Today's Macros */}
          {trackedMacros.length > 0 && (
            <Card className="border border-border/60">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Apple className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Today's intake
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {todayTotals.map((item) => (
                    <div key={item.id} className="space-y-2 p-3 bg-secondary/40 rounded-md">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{item.name}</span>
                        <span className="text-xs text-muted-foreground font-medium tabular-nums">
                          {item.progress.percentage}%
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.progress.current}/{item.progress.target} {item.unit}
                      </div>
                      <div className="h-1.5 bg-background rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            item.progress.percentage >= 100 ? 'bg-success' :
                            item.progress.percentage >= 70 ? 'bg-primary' :
                            item.progress.percentage >= 40 ? 'bg-warning' :
                            'bg-destructive'
                          }`}
                          style={{ width: `${Math.min(item.progress.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Today's Food Log */}
          {Object.keys(groupedEntries).length > 0 && (
            <Card className="border border-border/60">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Food log
                  </span>
                  <Badge variant="outline" className="text-[10px] h-4 px-1.5">{today}</Badge>
                </div>
                <div className="space-y-3">
                  {Object.entries(groupedEntries).map(([key, group]) => (
                    <div key={key} className="p-3 bg-secondary/40 rounded-md space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{group.label || 'Entry'}</p>
                        {group.entries[0]?.mealId ? (
                          <Button variant="ghost" size="sm" onClick={() => onDeleteMeal(group.entries[0].mealId!)} className="h-6 text-[11px] text-muted-foreground hover:text-destructive px-2">
                            <Trash2 className="w-3 h-3 mr-1" strokeWidth={1.75} />
                            Remove
                          </Button>
                        ) : (
                          <Button variant="ghost" size="icon" onClick={() => onDeleteEntry(group.entries[0].id)} className="h-6 w-6 text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                          </Button>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        {group.entries.map((entry) => (
                          <div key={entry.id} className="flex items-center gap-2 text-xs text-muted-foreground pl-1">
                            <div className="w-1 h-1 rounded-full bg-primary shrink-0" />
                            <span>{entry.nutrient}:</span>
                            <span className="font-medium text-foreground">{entry.amount} {entry.unit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Historical View */}
          {Object.keys(nutrientGroups).length > 0 && (
            <Card className="border border-border/60">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    7-day averages
                  </span>
                </div>
                <div className="space-y-3">
                  {Object.entries(nutrientGroups).map(([nutrient, entries]) => {
                    const recentEntries = entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 7);
                    const avgAmount = recentEntries.reduce((sum, e) => sum + e.amount, 0) / recentEntries.length;
                    const avgTarget = recentEntries.reduce((sum, e) => sum + e.target, 0) / recentEntries.length;
                    const avgProgress = calculateProgress(avgAmount, avgTarget, entries[0].unit);
                    return (
                      <div key={nutrient} className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{nutrient}</span>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {avgProgress.current}/{avgProgress.target} {entries[0].unit} ({avgProgress.percentage}%)
                          </span>
                        </div>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${Math.min(avgProgress.percentage, 100)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {nutritionEntries.length === 0 && (
            <Card className="border-dashed border-border/60">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <Apple className="w-8 h-8 text-muted-foreground/40 mb-3" strokeWidth={1.5} />
                <p className="text-sm font-medium mb-1">No entries yet</p>
                <p className="text-xs text-muted-foreground">Set up macro targets, then log meals</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="settings">
          <MacroSettings
            macroTargets={macroTargets}
            onAddMacro={onAddMacro}
            onToggleTracking={onToggleMacroTracking}
            onDeleteMacro={onDeleteMacro}
            onUpdateTarget={onUpdateMacroTarget}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};
