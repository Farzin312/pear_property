"use client";

import { useTransition } from "react";
import { Button } from "@/components/reusable/Button";
import { toggleFavorite } from "@/app/utils/favorite";

export function FavoriteButton({
  propertyId,
  ownerUserId,
}: {
  propertyId: string;
  ownerUserId: string | null;
}) {
  const [pending, start] = useTransition();

  return (
    <Button
      disabled={pending}
      variant="accent"
      className="w-full"
      onClick={() =>
        start(async () => {
          await toggleFavorite({ propertyId, ownerUserId });
        })
      }
      aria-label="Toggle favorite"
    >
      {pending ? "Saving..." : "Save to favorites"}
    </Button>
  );
}
