"use client";

import { useExperience } from "@/components/experience-context";

/** The learner's photo, or their initials, inside whatever circle the screen already styles. */
export function UserAvatar({ className }: { className: string }) {
  const { name, avatarUrl } = useExperience();
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return (
    <span className={className} style={{ overflow: "hidden" }}>
      {avatarUrl ? (
        <img src={avatarUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        initials || "?"
      )}
    </span>
  );
}