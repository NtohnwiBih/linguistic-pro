"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { notificationsData } from "@/features/notifications/data";
import { cn } from "@/lib/utils";

export function NotificationsView() {
  const [items, setItems] = useState(notificationsData);
  const unread = items.filter((n) => n.unread).length;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Notifications</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {unread ? `${unread} new` : "You’re all caught up."}
          </p>
        </div>
        {unread > 0 && (
          <Button
            variant="soft"
            onClick={() => setItems((x) => x.map((n) => ({ ...n, unread: false })))}
          >
            Mark all as read
          </Button>
        )}
      </div>
      <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-card">
        {items.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              onClick={() =>
                setItems((x) => x.map((i) => (i.id === n.id ? { ...i, unread: false } : i)))
              }
              className="flex w-full items-start gap-3 p-5 text-left"
            >
              <span
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  n.unread ? "bg-accent" : "bg-transparent",
                )}
              />
              <span className="flex-1">
                <span
                  className={cn(
                    "block text-sm",
                    n.unread ? "font-semibold" : "font-medium text-muted-foreground",
                  )}
                >
                  {n.title}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{n.body}</span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">{n.time}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
