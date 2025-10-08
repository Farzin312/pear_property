"use client";

import * as React from "react";
import ListingDialog from "@/components/dashboard/ListingDialog";
import ListingEditForm from "@/components/dashboard/ListingEditForm";
import Modal from "@/components/ui/Modal";

export default function ListingEditDialogTrigger({
  propertyId,
  headline,
}: {
  propertyId: string;
  headline: string | null;
}) {
  const [open, setOpen] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);

  // confirm modal
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  // central close gate used by the dialog overlay, ✕ button, and Esc
  const requestClose = (next: boolean) => {
    if (next === false && dirty) {
      setConfirmOpen(true);
      return;
    }
    setOpen(next);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#0F172A] ring-1 ring-black/10 hover:bg-black/5"
      >
        Edit
      </button>

      <ListingDialog
        open={open}
        onOpenChange={requestClose}
        title={headline ? `Edit: ${headline}` : "Edit listing"}
        description="Update details and photos."
        size="2xl"
      >
        <ListingEditForm
          propertyId={propertyId}
          onDone={() => {
            // successful save — close without prompting
            setDirty(false);
            setOpen(false);
          }}
          onDirtyChange={setDirty}
        />
      </ListingDialog>

      {/* Pretty confirm, replaces window.confirm */}
      <Modal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        kind="confirm"
        title="Discard changes?"
        description="You have unsaved edits. If you close now, your progress will be lost."
        cancelLabel="Keep editing"
        confirmLabel="Discard"
        onConfirm={() => {
          setConfirmOpen(false);
          setDirty(false);
          setOpen(false);
        }}
      />
    </>
  );
}
