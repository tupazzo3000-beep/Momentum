import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Settings, X } from 'lucide-react';

export interface MacroTarget {
  id: string;
  name: string;
  target: number;
  unit: string;
  isTracked: boolean;
}

interface MacroSettingsProps {
  macroTargets: MacroTarget[];
  onAddMacro: (macro: Omit<MacroTarget, 'id'>) => void;
  onToggleTracking: (macroId: string) => void;
  onDeleteMacro: (macroId: string) => void;
  onUpdateTarget: (macroId: string, target: number) => void;
}

export const MacroSettings = ({
  macroTargets,
  onAddMacro,
  onToggleTracking,
  onDeleteMacro,
  onUpdateTarget,
}: MacroSettingsProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newMacro, setNewMacro] = useState({
    name: '',
    target: 0,
    unit: 'g',
    isTracked: true,
  });

  const handleAddMacro = () => {
    if (!newMacro.name.trim() || newMacro.target <= 0) return;
    
    onAddMacro(newMacro);
    setNewMacro({
      name: '',
      target: 0,
      unit: 'g',
      isTracked: true,
    });
    setIsDialogOpen(false);
  };

  const commonMacros = [
    { name: 'Protein', unit: 'g' },
    { name: 'Carbs', unit: 'g' },
    { name: 'Fat', unit: 'g' },
    { name: 'Calories', unit: 'kcal' },
    { name: 'Fiber', unit: 'g' },
    { name: 'Sugar', unit: 'g' },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-purple-500" />
            <CardTitle>Macro & Nutrient Targets</CardTitle>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Target
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Nutrition Target</DialogTitle>
                <DialogDescription>Set a daily goal for a nutrient or macro</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="macro-name">Nutrient/Macro Name</Label>
                  <Input
                    id="macro-name"
                    value={newMacro.name}
                    onChange={(e) => setNewMacro({ ...newMacro, name: e.target.value })}
                    placeholder="e.g., Protein, Calories"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {commonMacros.map((macro) => (
                      <Badge
                        key={macro.name}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                        onClick={() => setNewMacro({ ...newMacro, name: macro.name, unit: macro.unit })}
                      >
                        {macro.name}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="target">Daily Target</Label>
                    <Input
                      id="target"
                      type="number"
                      value={newMacro.target}
                      onChange={(e) => setNewMacro({ ...newMacro, target: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Input
                      id="unit"
                      value={newMacro.unit}
                      onChange={(e) => setNewMacro({ ...newMacro, unit: e.target.value })}
                      placeholder="g, mg, kcal"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddMacro}>Add Target</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <CardDescription>Configure which nutrients to track and their daily goals</CardDescription>
      </CardHeader>
      <CardContent>
        {macroTargets.length > 0 ? (
          <div className="space-y-3">
            {macroTargets.map((macro) => (
              <div key={macro.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                <div className="flex items-center gap-3 flex-1">
                  <Button
                    variant={macro.isTracked ? "default" : "outline"}
                    size="sm"
                    onClick={() => onToggleTracking(macro.id)}
                    className="w-20"
                  >
                    {macro.isTracked ? 'Tracking' : 'Paused'}
                  </Button>
                  <div className="flex-1">
                    <p className="font-semibold">{macro.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Target: {macro.target} {macro.unit}/day
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={macro.target}
                    onChange={(e) => onUpdateTarget(macro.id, Number(e.target.value))}
                    className="w-20 h-8"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDeleteMacro(macro.id)}
                    className="h-8 w-8 text-destructive hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No macro targets configured yet.</p>
            <p className="text-sm mt-2">Add targets to start tracking your nutrition goals.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
