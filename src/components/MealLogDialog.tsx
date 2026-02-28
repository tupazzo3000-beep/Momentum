import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, X } from 'lucide-react';
import type { NutritionEntry } from '@/services/dataService';
import type { MacroTarget } from './MacroSettings';

interface NutrientRow {
  nutrient: string;
  amount: number;
  unit: string;
  target: number;
}

interface MealLogDialogProps {
  trackedMacros: MacroTarget[];
  onAddEntries: (entries: Omit<NutritionEntry, 'id'>[]) => void;
}

export const MealLogDialog = ({ trackedMacros, onAddEntries }: MealLogDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mealLabel, setMealLabel] = useState('');
  const [mealDate, setMealDate] = useState(new Date().toISOString().split('T')[0]);
  const [rows, setRows] = useState<NutrientRow[]>([
    { nutrient: '', amount: 0, unit: 'g', target: 0 },
  ]);

  const addRow = () => {
    setRows([...rows, { nutrient: '', amount: 0, unit: 'g', target: 0 }]);
  };

  const removeRow = (index: number) => {
    if (rows.length <= 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, updates: Partial<NutrientRow>) => {
    setRows(rows.map((r, i) => (i === index ? { ...r, ...updates } : r)));
  };

  const applyMacro = (macro: MacroTarget, index: number) => {
    updateRow(index, { nutrient: macro.name, unit: macro.unit, target: macro.target });
  };

  const addMacroAsNewRow = (macro: MacroTarget) => {
    const existingIndex = rows.findIndex(r => r.nutrient.toLowerCase() === macro.name.toLowerCase());
    if (existingIndex >= 0) return;
    setRows([...rows, { nutrient: macro.name, amount: 0, unit: macro.unit, target: macro.target }]);
  };

  const handleSubmit = () => {
    const validRows = rows.filter(r => r.nutrient.trim() && r.amount > 0 && r.target > 0);
    if (validRows.length === 0) return;

    const mealId = crypto.randomUUID();
    const entries: Omit<NutritionEntry, 'id'>[] = validRows.map(row => ({
      date: mealDate,
      nutrient: row.nutrient,
      amount: row.amount,
      unit: row.unit,
      target: row.target,
      foodLabel: mealLabel || undefined,
      mealId,
      isTracked: true,
    }));

    onAddEntries(entries);
    resetForm();
    setIsOpen(false);
  };

  const resetForm = () => {
    setMealLabel('');
    setMealDate(new Date().toISOString().split('T')[0]);
    setRows([{ nutrient: '', amount: 0, unit: 'g', target: 0 }]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Log Meal
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Log Meal / Nutrition</DialogTitle>
          <DialogDescription>Add multiple nutrients for a single meal</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Meal Label (optional)</Label>
              <Input
                value={mealLabel}
                onChange={(e) => setMealLabel(e.target.value)}
                placeholder="e.g., Lunch, Dinner"
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={mealDate}
                onChange={(e) => setMealDate(e.target.value)}
              />
            </div>
          </div>

          {/* Quick-add tracked macros */}
          {trackedMacros.length > 0 && (
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs">Quick add tracked macros</Label>
              <div className="flex flex-wrap gap-1.5">
                {trackedMacros.map((macro) => (
                  <Badge
                    key={macro.id}
                    variant="outline"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => addMacroAsNewRow(macro)}
                  >
                    + {macro.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Nutrient rows */}
          <div className="space-y-3">
            <Label>Nutrients</Label>
            {rows.map((row, index) => (
              <div key={index} className="flex items-end gap-2 p-3 bg-secondary/50 rounded-lg">
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Input
                      value={row.nutrient}
                      onChange={(e) => updateRow(index, { nutrient: e.target.value })}
                      placeholder="Nutrient name"
                      className="h-8 text-sm"
                    />
                    {trackedMacros.length > 0 && !row.nutrient && (
                      <div className="flex gap-1 shrink-0">
                        {trackedMacros.slice(0, 3).map((m) => (
                          <Badge
                            key={m.id}
                            variant="outline"
                            className="cursor-pointer text-[10px] px-1.5 py-0 hover:bg-primary hover:text-primary-foreground"
                            onClick={() => applyMacro(m, index)}
                          >
                            {m.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      type="number"
                      value={row.amount || ''}
                      onChange={(e) => updateRow(index, { amount: Number(e.target.value) })}
                      placeholder="Amount"
                      className="h-8 text-sm"
                      min={0}
                    />
                    <Input
                      value={row.unit}
                      onChange={(e) => updateRow(index, { unit: e.target.value })}
                      placeholder="Unit"
                      className="h-8 text-sm"
                    />
                    <Input
                      type="number"
                      value={row.target || ''}
                      onChange={(e) => updateRow(index, { target: Number(e.target.value) })}
                      placeholder="Goal"
                      className="h-8 text-sm"
                      min={0}
                    />
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-destructive hover:text-destructive"
                  onClick={() => removeRow(index)}
                  disabled={rows.length <= 1}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={addRow} className="w-full gap-2">
              <Plus className="w-3 h-3" />
              Add Nutrient Row
            </Button>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit}>Log Meal</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
