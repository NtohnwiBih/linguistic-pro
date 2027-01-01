"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import type { Campaign } from "@/lib/admin/email";

type Counts = Pick<Campaign, "sent" | "delivered" | "opened" | "clicked" | "bounced" | "failed">;
type Analytics = {
  campaigns: (Counts & { key: string; name: string; lastAt: number })[];
  daily: (Counts & { date: string })[];
};
const DAY = 86_400_000;

/** Real send records, shaped like the sample data the two tabs were built around. */
export function useEmailAnalytics(range: string) {
  const days = range === "12m" ? 365 : parseInt(range, 10) || 30;
  const [data, setData] = useState<Analytics>({ campaigns: [], daily: [] });

  useEffect(() => {
    api<Analytics>(`/admin/email-analytics?days=${days}`)
      .then(setData)
      .catch((cause: Error) => toast.error(cause.message));
  }, [days]);

  const campaigns: Campaign[] = data.campaigns.map((c) => ({
    ...c,
    id: c.key,
    type: "Automated",
    audience: "Triggered by account activity",
    ts: c.lastAt,
    status: c.delivered ? "Sent" : "Failed",
  }));

  const step = days >= 365 ? 30 : days >= 90 ? 7 : 1;
  const delivery = Array.from({ length: Math.ceil(days / step) }, (_, i) => {
    const end = Date.now() - (Math.ceil(days / step) - 1 - i) * step * DAY;
    const dates = Array.from({ length: step }, (_, d) =>
      new Date(end - d * DAY).toISOString().slice(0, 10),
    );
    const rows = data.daily.filter((r) => dates.includes(r.date));
    const sum = (key: "sent" | "delivered" | "opened") => rows.reduce((s, r) => s + r[key], 0);
    return {
      label: new Date(end).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      sent: sum("sent"),
      delivered: sum("delivered"),
      opened: sum("opened"),
    };
  });

  return { campaigns, delivery };
}