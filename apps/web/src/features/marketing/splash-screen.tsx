import { LogoMark, Wordmark } from "@/components/brand/logo-mark";
import { cn } from "@/lib/utils";

/**
 * App splash, used by the launch route and, in the installed app, at `/`.
 * `className` controls display (default `grid`), e.g. "hidden standalone:grid".
 */
export function SplashScreen({ className = "grid" }: { className?: string }) {
  return (
    <div
      className={cn(
        "bg-glow relative min-h-dvh place-items-center overflow-hidden px-6",
        className,
      )}
    >
      <div className="flex flex-col items-center text-center">
        <div>
          <LogoMark animate className="drop-shadow-xl sm:size-56" />
        </div>
      </div>
    </div>
  );
}