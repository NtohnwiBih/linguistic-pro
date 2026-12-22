interface ProgressBarProps {
  /** 0–100 */
  value: number;
  /** CSS custom property name holding the fill colour. */
  colorVar?: string;
}

export function ProgressBar({ value, colorVar = "--primary" }: ProgressBarProps) {
  return (
    <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${value}%`, background: `var(${colorVar})` }}
      />
    </div>
  );
}
