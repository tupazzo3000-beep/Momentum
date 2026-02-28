import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download, Upload, FileJson, FileSpreadsheet, AlertCircle } from 'lucide-react';
import type { PerformanceData } from '@/services/dataService';
import { exportToJSON, exportToCSV, importFromJSON } from '@/services/dataService';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { SectionHeader } from './SectionHeader';

interface DataManagementProps {
  data: PerformanceData;
  onImport: (data: PerformanceData) => void;
}

export const DataManagement = ({ data, onImport }: DataManagementProps) => {
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleExportJSON = () => exportToJSON(data);
  const handleExportCSV = () => exportToCSV(data);

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    setImportError(null);
    try {
      const importedData = await importFromJSON(file);
      onImport(importedData);
      console.log('Data imported successfully:', importedData);
    } catch (error) {
      console.error('Import error:', error);
      setImportError('Failed to import data. Check the file format and try again.');
    } finally {
      setIsImporting(false);
    }
  };

  const totalEntries =
    data.habits.length + data.habitEntries.length + data.athleticPerformance.length +
    data.books.length + data.nutritionEntries.length + data.identityMetrics.length +
    data.identityEntries.length + (data.todoItems?.length || 0);

  const stats = [
    { label: 'Habits', value: data.habits.length },
    { label: 'Habit logs', value: data.habitEntries.length },
    { label: 'Workouts', value: data.athleticPerformance.length },
    { label: 'Books', value: data.books.length },
    { label: 'Nutrition', value: data.nutritionEntries.length },
    { label: 'Metrics', value: data.identityMetrics.length },
    { label: 'Metric logs', value: data.identityEntries.length },
    { label: 'Tasks', value: data.todoItems?.length || 0 },
  ];

  return (
    <div>
      <SectionHeader title="Data" subtitle="Export, import, and manage your data" />

      <div className="grid gap-4 md:grid-cols-2">
        {/* Export */}
        <Card className="border border-border/60">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Download className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Export</span>
            </div>
            <div className="p-3 bg-secondary/40 rounded-md mb-4">
              <p className="text-xs text-muted-foreground">Total entries</p>
              <p className="font-display text-2xl">{totalEntries}</p>
            </div>
            <div className="space-y-1.5">
              <Button variant="outline" size="sm" className="w-full gap-2 justify-start h-8 text-xs" onClick={handleExportJSON}>
                <FileJson className="w-3.5 h-3.5" strokeWidth={1.75} />
                Export JSON
              </Button>
              <Button variant="outline" size="sm" className="w-full gap-2 justify-start h-8 text-xs" onClick={handleExportCSV}>
                <FileSpreadsheet className="w-3.5 h-3.5" strokeWidth={1.75} />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Import */}
        <Card className="border border-border/60">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Upload className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Import</span>
            </div>
            {importError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-3.5 w-3.5" />
                <AlertDescription className="text-xs">{importError}</AlertDescription>
              </Alert>
            )}
            <div className="border border-dashed border-border rounded-md p-6 text-center mb-3">
              <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground/40" strokeWidth={1.5} />
              <p className="text-xs text-muted-foreground mb-3">Upload a JSON backup</p>
              <label htmlFor="file-upload">
                <Button variant="outline" size="sm" disabled={isImporting} asChild>
                  <span className="cursor-pointer text-xs h-8">
                    {isImporting ? 'Importing...' : 'Choose file'}
                  </span>
                </Button>
              </label>
              <input id="file-upload" type="file" accept=".json" onChange={handleImport} className="hidden" />
            </div>
            <Alert>
              <AlertCircle className="h-3.5 w-3.5" />
              <AlertDescription className="text-xs">Importing will replace all existing data.</AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>

      {/* Stats */}
      <Card className="border border-border/60 mt-6">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Data overview</span>
          </div>
          <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="p-3 bg-secondary/40 rounded-md">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="font-display text-xl mt-0.5">{stat.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
