import { cn } from "@/lib/utils";

export function LogoMark({ className, animate }: { className?: string; animate?: boolean }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="linguisticPro"
        width={512}
        height={512}
        className="block h-full w-full object-contain"
      />
     </> 
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-2xl font-semibold tracking-tight", className)}>
      linguistic<span className="text-primary italic">Pro</span>
    </span>
  );
}