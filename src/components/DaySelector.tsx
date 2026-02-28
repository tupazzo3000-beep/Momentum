const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DaySelectorProps {
  selectedDays: number[];
  onChange: (days: number[]) => void;
  compact?: boolean;
}

export const DaySelector = ({ selectedDays, onChange, compact = false }: DaySelectorProps) => {
  const toggleDay = (day: number) => {
    if (selectedDays.includes(day)) {
      onChange(selectedDays.filter(d => d !== day));
    } else {
      onChange([...selectedDays, day].sort());
    }
  };

  return (
    <div className="flex gap-1.5">
      {DAYS.map((label, index) => (
        <button
          key={index}
          type="button"
          title={DAY_NAMES[index]}
          className={`
            ${compact ? 'w-7 h-7 text-xs' : 'w-9 h-9 text-sm'}
            rounded-full font-medium transition-all duration-200
            flex items-center justify-center
            ${selectedDays.includes(index)
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-secondary text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }
          `}
          onClick={() => toggleDay(index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
