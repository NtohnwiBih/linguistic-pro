import type { ReactNode } from "react";

interface DashboardPageHeaderProps {
  title: string;
  description?: ReactNode;
}

/** Standard heading block for dashboard pages. */
export function DashboardPageHeader({ title, description }: DashboardPageHeaderProps) {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      {description && <p className="text-muted-foreground mt-2 text-sm">{description}</p>}
    </>
  );
}
