import { ALargeSmall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { TextSize } from '@/hooks/useTextSize';

interface TextSizeSelectorProps {
  textSize: TextSize;
  onSetTextSize: (size: TextSize) => void;
  labels: Record<TextSize, string>;
}

const sizes: TextSize[] = ['sm', 'base', 'lg', 'xl'];

export const TextSizeSelector = ({ textSize, onSetTextSize, labels }: TextSizeSelectorProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full hover:bg-secondary"
          title="Change text size"
        >
          <ALargeSmall className="h-[1.1rem] w-[1.1rem]" />
          <span className="sr-only">Text size</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[140px]">
        {sizes.map((size) => (
          <DropdownMenuItem
            key={size}
            onClick={() => onSetTextSize(size)}
            className={`gap-3 ${textSize === size ? 'bg-primary/10 font-semibold' : ''}`}
          >
            <span
              className="font-display"
              style={{ fontSize: size === 'sm' ? 12 : size === 'base' ? 14 : size === 'lg' ? 16 : 18 }}
            >
              Aa
            </span>
            <span>{labels[size]}</span>
            {textSize === size && (
              <span className="ml-auto text-primary text-xs">●</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
