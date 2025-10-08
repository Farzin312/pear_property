"use client";

import * as React from "react";
import Modal from "@/components/reusable/Modal";
import { Button } from "@/components/reusable/Button";

export default function LockedCardClient({
  children,
  title = "Become a buyer member to unlock listings",
}: {
  children: React.ReactNode;
  title?: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="relative">
      {/* Click-catcher overlay */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="absolute inset-0 z-[5] cursor-pointer"
        aria-label="Unlock listing details"
      />
      {children}

      <Modal
        open={open}
        onOpenChange={setOpen}
        title={title}
        description="Join to see full property details, photos, and specs."
        layout="compact"
        showDismiss={false}
        backdrop="none"
      >
        <div className="mt-3 flex flex-col gap-2">
          <Button
            variant="accent"
            onClick={() => (window.location.href = "/auth/login")}
            className="w-full"
          >
            Log in & upgrade to buyer
          </Button>
          <Button
            variant="primary"
            onClick={() => (window.location.href = "/auth/sign-up")}
            className="w-full"
          >
            Sign up & become a member
          </Button>
        </div>
      </Modal>
    </div>
  );
}
