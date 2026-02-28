import { Activity } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { TextSizeSelector } from './TextSizeSelector';
import type { Theme } from '@/hooks/useTheme';
import type { TextSize } from '@/hooks/useTextSize';

interface DashboardHeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  textSize: TextSize;
  onSetTextSize: (size: TextSize) => void;
  textSizeLabels: Record<TextSize, string>;
}

export const DashboardHeader = ({
  theme,
  onToggleTheme,
  textSize,
  onSetTextSize,
  textSizeLabels,
}: DashboardHeaderProps) => {
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <Activity className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={2} />
            </div>
            <div className="leading-tight">
              <h1 className="font-display text-lg tracking-tight">Momentum</h1>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="hidden md:block text-xs text-muted-foreground mr-3">
              {todayFormatted}
            </span>
            <TextSizeSelector textSize={textSize} onSetTextSize={onSetTextSize} labels={textSizeLabels} />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </div>
    </header>
  );
};
