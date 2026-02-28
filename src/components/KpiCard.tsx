import { Card, CardContent } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  suffix?: string;
  footnote?: string;
  icon: LucideIcon;
}

export const KpiCard = ({ label, value, suffix, footnote, icon: Icon }: KpiCardProps) => {
  return (
    <Card className="border border-border/60">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl tracking-tight">{value}</span>
              {suffix && (
                <span className="text-sm text-muted-foreground">{suffix}</span>
              )}
            </div>
            {footnote && (
              <p className="text-xs text-muted-foreground">{footnote}</p>
            )}
          </div>
          <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center">
            <Icon className="w-4 h-4 text-muted-foreground" strokeWidth={1.75} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
