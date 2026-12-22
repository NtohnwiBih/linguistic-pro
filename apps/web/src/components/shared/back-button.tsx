import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const styles =
  "grid size-11 place-items-center rounded-2xl border border-border bg-card text-foreground transition hover:bg-muted";

type BackButtonProps = { to: string; onClick?: never } | { to?: never; onClick: () => void };

/** Navigates to `to`, or calls `onClick` when used as a step-back control. */
export function BackButton({ to, onClick }: BackButtonProps) {
  const t = useTranslations("common");

  if (to) {
    return (
      <Link href={to} aria-label={t("back")} className={styles}>
        <ChevronLeft className="size-5" />
      </Link>
    );
  }
  return (
    <button type="button" aria-label={t("back")} onClick={onClick} className={styles}>
      <ChevronLeft className="size-5" />
    </button>
  );
}
