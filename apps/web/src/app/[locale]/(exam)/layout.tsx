import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import "../../exam.css";
import { DashboardShell } from "@/components/layout/dashboard-shell";

/**
 * Full-screen frame for practice tests: no sidebar or tab bar, so the paper gets the whole
 * viewport. Signed-out visitors are sent to the welcome screen like the rest of the learner app.
 */
export default function ExamLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}
