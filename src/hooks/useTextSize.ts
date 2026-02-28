import { useState, useEffect } from 'react';

export type TextSize = 'sm' | 'base' | 'lg' | 'xl';

const TEXT_SIZE_KEY = 'momentum-text-size';

const TEXT_SIZE_LABELS: Record<TextSize, string> = {
  sm: 'Small',
  base: 'Default',
  lg: 'Large',
  xl: 'Extra Large',
};

function getInitialSize(): TextSize {
  const stored = localStorage.getItem(TEXT_SIZE_KEY);
  if (stored === 'sm' || stored === 'base' || stored === 'lg' || stored === 'xl') return stored;
  return 'base';
}

export function useTextSize() {
  const [textSize, setTextSizeState] = useState<TextSize>(getInitialSize);

  useEffect(() => {
    const root = document.documentElement;
    // Remove all size classes
    root.classList.remove('text-size-sm', 'text-size-base', 'text-size-lg', 'text-size-xl');
    root.classList.add(`text-size-${textSize}`);
    localStorage.setItem(TEXT_SIZE_KEY, textSize);
    console.log('Text size set to:', textSize);
  }, [textSize]);

  const setTextSize = (size: TextSize) => setTextSizeState(size);

  return { textSize, setTextSize, TEXT_SIZE_LABELS };
}
