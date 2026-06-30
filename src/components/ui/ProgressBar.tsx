import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  className?: string;
  showLabel?: boolean;
}

export function ProgressBar({ value, className, showLabel = true }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('space-y-1.5', className)}>
      {showLabel && (
        <div className="flex justify-between text-sm">
          <span className="text-ocean-600">Progress Pembangunan</span>
          <span className="font-semibold text-ocean-800">{clamped}%</span>
        </div>
      )}
      <div className="h-3 rounded-full bg-white/50 overflow-hidden">
        <div
          className="h-full rounded-full progress-bar transition-all duration-700 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
