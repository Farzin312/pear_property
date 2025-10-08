"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import {
  createDraftListing,
  addListingImages,
  publishListing,
} from "@/app/dashboard/actions";
import MoneySelect from "@/components/reusable/MoneySelect";
import SmartAddressField from "@/components/reusable/SmartAddressField";
import ChipAutocomplete from "@/components/reusable/ChipAutocomplete";
import Spinner from "@/components/reusable/Spinner";
import Modal from "@/components/ui/Modal";

type Step = 1 | 2;

type PropertyType =
  | "single_family"
  | "multi_family"
  | "condo"
  | "townhouse"
  | "land"
  | "coop"
  | "manufactured";

type StructuredAddress = {
  fullAddress: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
};

type CreateDraftSuccess = {
  ok: true;
  property_id: string;
  property_url_key: string;
};
type CreateDraftFailure = { error: string };
type CreateDraftResult = CreateDraftSuccess | CreateDraftFailure;

type AddImagesSuccess = { ok: true };
type AddImagesFailure = { error: string };
type AddImagesResult = AddImagesSuccess | AddImagesFailure;

export default function ListingCreateForm({
  onDone,
  onDirtyChange,
}: {
  onDone: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const supabase = createClient();

  const [step, setStep] = React.useState<Step>(1);
  const [saving, setSaving] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [dirty, setDirty] = React.useState(false);

  const [notice, setNotice] = React.useState<{
    open: boolean;
    ok?: boolean;
    msg?: string;
  }>({
    open: false,
  });

  React.useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  React.useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // Step 1
  const [headline, setHeadline] = React.useState("");
  const [price, setPrice] = React.useState<number | null>(null);
  const [type, setType] = React.useState<PropertyType>("single_family");
  const [beds, setBeds] = React.useState<number | null>(null);
  const [baths, setBaths] = React.useState<number | null>(null);
  const [showCustomBeds, setShowCustomBeds] = React.useState(false);
  const [showCustomBaths, setShowCustomBaths] = React.useState(false);
  const [sqft, setSqft] = React.useState<string>("");
  const [address, setAddress] = React.useState<StructuredAddress | null>(null);
  const [amenities, setAmenities] = React.useState<string[]>([]);
  const [publishAfter, setPublishAfter] = React.useState<boolean>(false);

  // Explicit address fields (what we actually save)
  const [address1, setAddress1] = React.useState("");
  const [address2, setAddress2] = React.useState("");
  const [city, setCity] = React.useState("");
  const [stateRegion, setStateRegion] = React.useState("");
  const [postalCode, setPostalCode] = React.useState("");
  const [lat, setLat] = React.useState<number | null>(null);
  const [lng, setLng] = React.useState<number | null>(null);

  // Step 2
  const [files, setFiles] = React.useState<File[]>([]);
  const [previews, setPreviews] = React.useState<string[]>([]);
  const [uploading, setUploading] = React.useState(false);

  React.useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const validStep1 =
    headline.trim().length > 0 &&
    price !== null &&
    address1.trim().length > 0 &&
    city.trim().length > 0 &&
    stateRegion.trim().length > 0 &&
    postalCode.trim().length > 0;

  async function handleCreate() {
    setErr(null);
    if (!validStep1) {
      setErr("Please complete all required fields including the full address.");
      setStep(1);
      return;
    }

    setSaving(true);

    const payload = {
      headline: headline.trim(),
      price_usd: price as number,
      bedrooms: beds,
      bathrooms: baths,
      interior_sqft: sqft ? Number(sqft.replace(/[^\d]/g, "")) : null,
      property_type: type,
      // explicit address values (Google is autocomplete only)
      address_line1: address1,
      address_line2: address2 || null,
      city,
      state_region: stateRegion,
      postal_code: postalCode,
      latitude: lat,
      longitude: lng,
      amenities,
      listing_visibility: "public" as const,
      image_urls: [] as string[],
    };

    const res: CreateDraftResult = await createDraftListing(payload);
    if ("error" in res) {
      setSaving(false);
      setNotice({ open: true, ok: false, msg: res.error });
      return;
    }

    const propertyId = res.property_id;

    if (files.length) {
      setUploading(true);

      const { data: userResp } = await supabase.auth.getUser();
      const userId = userResp?.user?.id;
      if (!userId) {
        setSaving(false);
        setUploading(false);
        setNotice({ open: true, ok: false, msg: "Not authenticated." });
        return;
      }

      const bucket = "property-images";
      const urls: string[] = [];
      for (const f of files) {
        const cleanName = f.name.replace(/[^\w.\-]/g, "_");
        const path = `${userId}/${propertyId}/${Date.now()}-${cleanName}`;
        const { data, error } = await supabase.storage
          .from(bucket)
          .upload(path, f, { upsert: false });
        if (error) {
          setSaving(false);
          setUploading(false);
          setNotice({ open: true, ok: false, msg: error.message });
          return;
        }
        const pub = supabase.storage.from(bucket).getPublicUrl(data.path);
        urls.push(pub.data.publicUrl);
      }

      const addRes: AddImagesResult = await addListingImages(propertyId, urls);
      if ("error" in addRes) {
        setSaving(false);
        setUploading(false);
        setNotice({ open: true, ok: false, msg: addRes.error });
        return;
      }
    }

    if (publishAfter) {
      await publishListing(propertyId);
    }

    setSaving(false);
    setUploading(false);
    setDirty(false);
    onDirtyChange?.(false);
    setNotice({ open: true, ok: true, msg: "Listing created successfully." });
  }

  function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    if (!picked.length) return;
    setFiles((prev) => [...prev, ...picked]);
    setDirty(true);
    e.currentTarget.value = "";
  }

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {step === 1 && (
          <>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-sm text-[#475569]">
                Headline
              </label>
              <input
                value={headline}
                onChange={(e) => {
                  setDirty(true);
                  setHeadline(e.target.value);
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                maxLength={160}
                required
              />
            </div>

            <div className="sm:col-span-1">
              <MoneySelect
                value={price}
                onChange={(v) => {
                  setDirty(true);
                  setPrice(v);
                }}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Property type
              </label>
              <select
                value={type}
                onChange={(e) => {
                  setDirty(true);
                  setType(e.target.value as PropertyType);
                }}
                className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 outline-none focus:border-[#73981D]"
              >
                <option value="single_family">Single Family</option>
                <option value="multi_family">Multi Family</option>
                <option value="condo">Condo</option>
                <option value="townhouse">Townhouse</option>
                <option value="land">Land</option>
                <option value="coop">Co-op</option>
                <option value="manufactured">Manufactured</option>
              </select>
            </div>

            {/* Bedrooms with Custom */}
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Bedrooms
              </label>
              <div className="flex gap-2">
                <select
                  value={showCustomBeds ? "__custom" : String(beds ?? "")}
                  onChange={(e) => {
                    setDirty(true);
                    if (e.target.value === "__custom") {
                      setShowCustomBeds(true);
                    } else {
                      setShowCustomBeds(false);
                      setBeds(e.target.value ? Number(e.target.value) : null);
                    }
                  }}
                  className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 outline-none focus:border-[#73981D]"
                >
                  <option value="">Any</option>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                  <option value="__custom">Custom…</option>
                </select>
                {showCustomBeds && (
                  <input
                    type="number"
                    min={0}
                    value={beds ?? ""}
                    onChange={(e) => {
                      setDirty(true);
                      const v = e.target.value;
                      setBeds(v === "" ? null : Number(v));
                    }}
                    className="w-28 rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                    placeholder="#"
                  />
                )}
              </div>
            </div>

            {/* Bathrooms with Custom */}
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Bathrooms
              </label>
              <div className="flex gap-2">
                <select
                  value={showCustomBaths ? "__custom" : String(baths ?? "")}
                  onChange={(e) => {
                    setDirty(true);
                    if (e.target.value === "__custom") {
                      setShowCustomBaths(true);
                    } else {
                      setShowCustomBaths(false);
                      setBaths(e.target.value ? Number(e.target.value) : null);
                    }
                  }}
                  className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 outline-none focus:border-[#73981D]"
                >
                  <option value="">Any</option>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                  <option value="__custom">Custom…</option>
                </select>
                {showCustomBaths && (
                  <input
                    type="number"
                    min={0}
                    value={baths ?? ""}
                    onChange={(e) => {
                      setDirty(true);
                      const v = e.target.value;
                      setBaths(v === "" ? null : Number(v));
                    }}
                    className="w-28 rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                    placeholder="#"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Interior sqft
              </label>
              <input
                inputMode="numeric"
                value={sqft
                  .replace(/[^\d]/g, "")
                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                onChange={(e) => {
                  setDirty(true);
                  setSqft(e.target.value);
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
              />
            </div>

            {/* Google autocomplete (helper only) */}
            <div className="sm:col-span-2 lg:col-span-3">
              <SmartAddressField
                value={address}
                onChange={(a) => {
                  setDirty(true);
                  setAddress(a);
                  // Pre-fill, but the saved values come from the explicit inputs below
                  if (a) {
                    setAddress1((v) => v || a.address_line1 || "");
                    setCity((v) => v || a.city || "");
                    setStateRegion((v) => v || a.state_region || "");
                    setPostalCode((v) => v || a.postal_code || "");
                    setLat((v) => v ?? a.latitude ?? null);
                    setLng((v) => v ?? a.longitude ?? null);
                  }
                }}
                required
              />
              <p className="mt-1 text-xs text-[#475569]">
                Google provides suggestions only. We save the explicit fields
                below.
              </p>
            </div>

            {/* Explicit address inputs */}
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Address line 1 *
              </label>
              <input
                value={address1}
                onChange={(e) => {
                  setDirty(true);
                  setAddress1(e.target.value);
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Address line 2
              </label>
              <input
                value={address2}
                onChange={(e) => {
                  setDirty(true);
                  setAddress2(e.target.value);
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                City *
              </label>
              <input
                value={city}
                onChange={(e) => {
                  setDirty(true);
                  setCity(e.target.value);
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                State/Region *
              </label>
              <input
                value={stateRegion}
                onChange={(e) => {
                  setDirty(true);
                  setStateRegion(e.target.value);
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Postal code *
              </label>
              <input
                value={postalCode}
                onChange={(e) => {
                  setDirty(true);
                  setPostalCode(e.target.value);
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                required
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <ChipAutocomplete
                label="Amenities"
                placeholder="Type to search common amenities"
                values={amenities}
                onAdd={(v) => {
                  setDirty(true);
                  setAmenities((a) => Array.from(new Set([...a, v])));
                }}
                onRemove={(v) => {
                  setDirty(true);
                  setAmenities((a) => a.filter((x) => x !== v));
                }}
                suggestUrl="/api/amenities"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="inline-flex items-center gap-2 text-sm text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={publishAfter}
                  onChange={(e) => {
                    setDirty(true);
                    setPublishAfter(e.target.checked);
                  }}
                  className="h-4 w-4 rounded border-black/20"
                />
                Publish immediately after upload (requires 5–30 photos)
              </label>
            </div>
          </>
        )}

        {step === 2 && (
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Photos
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={onPickFiles}
                className="block w-full text-sm"
              />
              <p className="mt-1 text-xs text-[#475569]">
                Add 5–30 images for best results. You can click “Choose files”
                multiple times to append.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {previews.map((src, i) => (
                <div
                  key={i}
                  className="relative overflow-hidden rounded-xl border border-black/10 bg-white"
                >
                  <img
                    src={src}
                    alt={`Preview ${i + 1}`}
                    className="h-40 w-full object-cover sm:h-44 md:h-48"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {err && <p className="mt-3 text-sm text-red-600">{err}</p>}

      {/* Actions */}
      <div className="mt-4 flex flex-col gap-3 border-t border-black/10 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[#475569]">
          {step === 1 ? "Step 1 of 2 — Details" : "Step 2 of 2 — Photos"}
        </div>
        <div className="flex gap-2 self-end sm:self-auto">
          {step === 2 && (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-xl px-4 py-2 text-sm text-[#0F172A] ring-1 ring-black/10 hover:bg-black/5"
            >
              Back
            </button>
          )}
          {step === 1 ? (
            <button
              type="button"
              onClick={() => setStep(2)}
              disabled={!validStep1}
              className="rounded-xl bg-[#73981D] px-4 py-2 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-60"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCreate}
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#73981D] px-4 py-2 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-60"
            >
              {(saving || uploading) && (
                <Spinner className="h-4 w-4 text-white" />
              )}
              {uploading ? "Uploading…" : saving ? "Saving…" : "Create listing"}
            </button>
          )}
        </div>
      </div>

      {/* Result notice */}
      <Modal
        open={notice.open}
        onOpenChange={(v) => {
          setNotice((s) => ({ ...s, open: v }));
          if (notice.ok && !v) onDone();
        }}
        kind="notice"
        tone={notice.ok ? "success" : "error"}
        title={notice.ok ? "Created" : "Something went wrong"}
        description={notice.msg}
      />
    </div>
  );
}
