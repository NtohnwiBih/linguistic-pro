"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { roleOf } from "@/lib/admin/roles";
import { useAdmin } from "./admin-context";
import { Field, FilterSelect } from "./ui";

const NONE = "No role (learner only)";

/** Lets an admin give a user a team role such as Admin or Developer, or take it away. */
export function RoleDialog({
  person,
  onClose,
}: {
  person: { name: string; email: string } | null;
  onClose: () => void;
}) {
  const { roles, members, giveRole } = useAdmin();
  const current = person ? roleOf(members, person.email) : null;
  const [choice, setChoice] = useState(NONE);
  useEffect(() => {
    if (person) setChoice(current ?? roles.find((r) => !r.locked)?.name ?? NONE);
  }, [person?.email]); // eslint-disable-line react-hooks/exhaustive-deps
  const picked = roles.find((r) => r.name === choice);

  return (
    <Dialog open={person !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign a role</DialogTitle>
          <DialogDescription>
            {person?.name} {current ? `is currently ${current}.` : "has no role yet."} Access is
            simulated in this preview.
          </DialogDescription>
        </DialogHeader>
        <Field
          label="Role"
          hint={
            picked
              ? picked.description
              : "They keep their learner account but lose access to this dashboard."
          }
        >
          <FilterSelect
            label="Role"
            className="w-full bg-background"
            value={choice}
            onChange={setChoice}
            options={[...roles.map((r) => r.name), NONE]}
          />
        </Field>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={(picked?.name ?? null) === current}
            onClick={() => {
              if (!person) return;
              giveRole(person, picked?.name ?? null);
              toast.success(
                picked
                  ? `${person.name} is now ${picked.name}`
                  : `${person.name} no longer has a role`,
                { description: "Saved in this preview only." },
              );
              onClose();
            }}
          >
            Save role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
