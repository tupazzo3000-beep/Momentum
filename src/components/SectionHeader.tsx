import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const SectionHeader = ({ title, subtitle, action }: SectionHeaderProps) => {
  return (
    <div className="flex items-end justify-between pb-4 mb-6 border-b border-border/60">
      <div>
        <h2 className="font-display text-2xl tracking-tight">{title}</h2>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && (
        <Button
          size="sm"
          onClick={action.onClick}
          className="gap-1.5 h-8 px-3 text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          {action.label}
        </Button>
      )}
    </div>
  );
};
