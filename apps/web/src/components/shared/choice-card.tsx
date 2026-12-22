import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChoiceCardProps {
  selected?: boolean;
  onClick?: () => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  badge?: string;
  className?: string;
}

export function ChoiceCard({
  selected,
  onClick,
  title,
  description,
  icon,
  disabled,
  badge,
  className,
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "group bg-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.99]",
        selected
          ? "border-primary bg-primary-soft ring-ring/20 ring-4"
          : "border-border hover:border-muted-foreground/30",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      {icon && (
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-xl",
            selected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-semibold">
          {title}
          {badge && (
            <span className="bg-accent-soft text-accent rounded-full px-2 py-0.5 text-[11px] font-semibold">
              {badge}
            </span>
          )}
        </span>
        {description && (
          <span className="text-muted-foreground mt-0.5 block text-sm">{description}</span>
        )}
      </span>
      <span
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full border-2 transition",
          selected ? "border-primary bg-primary text-primary-foreground" : "border-input",
        )}
      >
        {selected && <Check className="size-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}
