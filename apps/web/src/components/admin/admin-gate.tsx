"use client";

import { useState, type ReactNode } from "react";
import { FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminProvider, useAdmin } from "@/components/admin/admin-context";
import { AdminShell } from "@/components/admin/admin-shell";
import { EmptyState, card } from "@/components/admin/ui";
import { WorkspacePicker } from "@/components/admin/workspace-picker";

export function AdminGate({ children }: { children: ReactNode }) {
  return (
    <AdminProvider>
      <Gate>{children}</Gate>
    </AdminProvider>
  );
}

/** Nobody reaches a dashboard screen before choosing a language and a test. */
function Gate({ children }: { children: ReactNode }) {
  const { workspace, setWorkspace } = useAdmin();
  const [switching, setSwitching] = useState(false);
  if (!workspace || switching) {
    return (
      <WorkspacePicker
        current={workspace}
        onCancel={workspace ? () => setSwitching(false) : undefined}
        onOpen={(next) => {
          setWorkspace(next);
          setSwitching(false);
        }}
      />
    );
  }
  return (
    <AdminShell onSwitchTest={() => setSwitching(true)}>
      {workspace.test.launched ? (
        children
      ) : (
        <div className={card}>
          <EmptyState
            icon={FlaskConical}
            title={`${workspace.language.name} · ${workspace.test.name} hasn't launched yet`}
            text="There are no learners, content or payments for this test, so there is nothing to show here yet."
            action={
              <Button size="sm" className="mt-2" onClick={() => setSwitching(true)}>
                Choose another test
              </Button>
            }
          />
        </div>
      )}
    </AdminShell>
  );
}
