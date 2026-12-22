import type { ReactNode } from "react";

interface PageTitleProps {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
}

export function PageTitle({ eyebrow, title, sub }: PageTitleProps) {
  return (
    <div className="space-y-2">
      {eyebrow && (
        <p className="text-primary text-xs font-semibold tracking-[0.18em] uppercase">{eyebrow}</p>
      )}
      <h1 className="font-display text-[2rem] leading-[1.1] font-semibold">{title}</h1>
      {sub && <p className="text-muted-foreground text-[15px] leading-relaxed">{sub}</p>}
    </div>
  );
}
