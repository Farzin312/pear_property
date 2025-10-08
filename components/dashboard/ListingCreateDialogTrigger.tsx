"use client";

import * as React from "react";
import ListingDialog from "@/components/dashboard/ListingDialog";
import ListingCreateForm from "@/components/dashboard/ListingCreateForm";
import Modal from "@/components/ui/Modal";

export default function ListingCreateDialogTrigger() {
  const [open, setOpen] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);

  const [confirmOpen, setConfirmOpen] = React.useState(false);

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
        className="rounded-xl bg-[#D97913] px-4 py-2 text-sm font-medium text-white hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[#D97913]"
      >
        New listing
      </button>

      <ListingDialog
        open={open}
        onOpenChange={requestClose}
        title="Create Listing"
        description="Step through details and upload photos."
        size="2xl"
      >
        <ListingCreateForm
          onDone={() => {
            // successful create — close without prompting
            setDirty(false);
            setOpen(false);
          }}
          onDirtyChange={setDirty}
        />
      </ListingDialog>

      <Modal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        kind="confirm"
        title="Discard draft?"
        description="You’ve started a new listing. Closing now will discard your draft."
        cancelLabel="Continue editing"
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
