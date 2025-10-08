"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import Spinner from "@/components/reusable/Spinner";
import InactiveBanner from "@/components/reusable/InactiveBanner";
import MoneySelect from "@/components/reusable/MoneySelect";
import ChipAutocomplete from "@/components/reusable/ChipAutocomplete";
import Modal from "@/components/ui/Modal";
import AddressAutocomplete, {
  AddressFields,
} from "@/components/reusable/AddressAutocomplete";
import {
  getListingForEdit,
  updateListing,
  addListingImages,
  removeListingImage,
} from "@/app/dashboard/actions";

type Step = 1 | 2;

type PropertyType =
  | "single_family"
  | "multi_family"
  | "condo"
  | "townhouse"
  | "land"
  | "coop"
  | "manufactured";

type MarketStatus =
  | "published"
  | "pending"
  | "under_contract"
  | "sold"
  | "off_market";

interface EditPropertyPayload {
  property_id?: string;
  headline: string | null;
  price_usd: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  interior_sqft: number | null;
  property_type: PropertyType | null;
  market_status: MarketStatus | null;
  amenities?: string[] | null;

  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state_region?: string | null;
  postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

interface EditImageRow {
  image_id: string;
  image_url: string;
  sort_order: number | null;
}

type GetListingForEditOk = {
  ok: true;
  data: {
    property: EditPropertyPayload;
    images: EditImageRow[];
    price_history: {
      price_usd: number;
      noted_at: string;
      source: string;
      is_estimate: boolean | null;
    }[];
  };
};
type GetListingForEditErr = { error: string };
type GetListingForEditResult = GetListingForEditOk | GetListingForEditErr;

type UpdateListingOk = { ok: true };
type UpdateListingErr = { error: string };
type UpdateListingResult = UpdateListingOk | UpdateListingErr;

type AddImagesOk = { ok: true };
type AddImagesErr = { error: string };
type AddImagesResult = AddImagesOk | AddImagesErr;

interface EditState {
  headline: string;
  price_usd: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  interior_sqft: number | null;
  property_type: PropertyType;
  market_status: MarketStatus | null;
  amenities: string[];
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
}

interface ImageRow {
  image_id: string;
  image_url: string;
  sort_order: number | null;
}

export type ListingEditFormProps = {
  propertyId: string;
  onDone: () => void;
  onDirtyChange?: (dirty: boolean) => void;
};

export default function ListingEditForm({
  propertyId,
  onDone,
  onDirtyChange,
}: ListingEditFormProps) {
  const supabase = createClient();

  const [loading, setLoading] = React.useState<boolean>(true);
  const [saving, setSaving] = React.useState<boolean>(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [step, setStep] = React.useState<Step>(1);
  const [dirty, setDirty] = React.useState<boolean>(false);

  const [notice, setNotice] = React.useState<{
    open: boolean;
    ok?: boolean;
    msg?: string;
  }>({
    open: false,
  });

  const [state, setState] = React.useState<EditState>({
    headline: "",
    price_usd: null,
    bedrooms: null,
    bathrooms: null,
    interior_sqft: null,
    property_type: "single_family",
    market_status: null,
    amenities: [],
    address_line1: null,
    address_line2: null,
    city: null,
    state_region: null,
    postal_code: null,
    latitude: null,
    longitude: null,
  });

  const [images, setImages] = React.useState<ImageRow[]>([]);
  const [toRemoveUrls, setToRemoveUrls] = React.useState<Set<string>>(
    () => new Set()
  );

  const [files, setFiles] = React.useState<File[]>([]);
  const [previews, setPreviews] = React.useState<string[]>([]);
  const [uploading, setUploading] = React.useState<boolean>(false);

  const [showCustomBeds, setShowCustomBeds] = React.useState(false);
  const [showCustomBaths, setShowCustomBaths] = React.useState(false);

  React.useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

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

  React.useEffect(() => {
    (async () => {
      setLoading(true);
      setErr(null);

      const res = (await getListingForEdit(
        propertyId
      )) as GetListingForEditResult;

      if ("error" in res) {
        setErr(res.error ?? "Failed to load listing");
        setLoading(false);
        return;
      }

      const p = res.data.property;

      const next: EditState = {
        headline: p.headline ?? "",
        price_usd: p.price_usd ?? null,
        bedrooms: p.bedrooms ?? null,
        bathrooms: p.bathrooms ?? null,
        interior_sqft: p.interior_sqft ?? null,
        property_type: (p.property_type ?? "single_family") as PropertyType,
        market_status: p.market_status ?? null,
        amenities: Array.isArray(p.amenities) ? p.amenities : [],
        address_line1: p.address_line1 ?? null,
        address_line2: p.address_line2 ?? null,
        city: p.city ?? null,
        state_region: p.state_region ?? null,
        postal_code: p.postal_code ?? null,
        latitude: p.latitude ?? null,
        longitude: p.longitude ?? null,
      };

      setState(next);
      setImages(res.data.images);
      setLoading(false);
    })();
  }, [propertyId]);

  const validStep1 =
    state.headline.trim().length > 0 &&
    state.price_usd !== null &&
    !!state.address_line1 &&
    !!state.city &&
    !!state.state_region &&
    !!state.postal_code;

  function markDirty() {
    setDirty(true);
  }

  function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    if (!picked.length) return;
    setFiles((prev) => [...prev, ...picked]);
    markDirty();
    e.currentTarget.value = "";
  }

  async function handleSave() {
    setErr(null);
    if (!validStep1) {
      setErr("Please complete all required fields including the full address.");
      setStep(1);
      return;
    }

    setSaving(true);

    const detailsRes = (await updateListing({
      property_id: propertyId,
      headline: state.headline.trim(),
      price_usd: state.price_usd ?? undefined,
      bedrooms: state.bedrooms,
      bathrooms: state.bathrooms,
      interior_sqft: state.interior_sqft ?? undefined,
      property_type: state.property_type,
      amenities: state.amenities,
      address_line1: state.address_line1 ?? undefined,
      address_line2: state.address_line2 ?? undefined,
      city: state.city ?? undefined,
      state_region: state.state_region ?? undefined,
      postal_code: state.postal_code ?? undefined,
      latitude: state.latitude ?? undefined,
      longitude: state.longitude ?? undefined,
    })) as UpdateListingResult;

    if ("error" in detailsRes) {
      setSaving(false);
      setNotice({
        open: true,
        ok: false,
        msg: detailsRes.error ?? "Failed to save changes.",
      });
      return;
    }

    if (toRemoveUrls.size) {
      const urls = Array.from(toRemoveUrls);
      for (const url of urls) {
        const r = await removeListingImage(propertyId, url);
        if (r && "error" in r && r.error) {
          setSaving(false);
          setNotice({
            open: true,
            ok: false,
            msg: r.error ?? "Failed to remove image.",
          });
          return;
        }
      }
    }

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

      const addRes = (await addListingImages(
        propertyId,
        urls
      )) as AddImagesResult;

      if ("error" in addRes) {
        setSaving(false);
        setUploading(false);
        setNotice({
          open: true,
          ok: false,
          msg: addRes.error ?? "Failed to add images.",
        });
        return;
      }
    }

    setSaving(false);
    setUploading(false);
    setDirty(false);
    onDirtyChange?.(false);
    setNotice({ open: true, ok: true, msg: "Listing updated successfully." });
  }

  function applyAddress(partial: Partial<AddressFields>) {
    markDirty();
    setState((s) => ({
      ...s,
      address_line1: partial.address_line1 ?? s.address_line1,
      city: partial.city ?? s.city,
      state_region: partial.state_region ?? s.state_region,
      postal_code: partial.postal_code ?? s.postal_code,
    }));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner />
      </div>
    );
  }

  const stepLabel =
    step === 1 ? "Step 1 of 2 — Details" : "Step 2 of 2 — Photos";

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      {state.market_status === "off_market" && <InactiveBanner />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {step === 1 && (
          <>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-sm text-[#475569]">
                Headline
              </label>
              <input
                value={state.headline}
                onChange={(e) => {
                  markDirty();
                  setState((s) => ({ ...s, headline: e.target.value }));
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                maxLength={160}
                required
              />
            </div>

            <div className="sm:col-span-1">
              <MoneySelect
                value={state.price_usd}
                onChange={(v) => {
                  markDirty();
                  setState((s) => ({ ...s, price_usd: v }));
                }}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Property type
              </label>
              <select
                value={state.property_type}
                onChange={(e) => {
                  markDirty();
                  setState((s) => ({
                    ...s,
                    property_type: e.target.value as PropertyType,
                  }));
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
                  value={
                    showCustomBeds ? "__custom" : String(state.bedrooms ?? "")
                  }
                  onChange={(e) => {
                    markDirty();
                    if (e.target.value === "__custom") {
                      setShowCustomBeds(true);
                    } else {
                      setShowCustomBeds(false);
                      setState((s) => ({
                        ...s,
                        bedrooms: e.target.value
                          ? Number(e.target.value)
                          : null,
                      }));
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
                    value={state.bedrooms ?? ""}
                    onChange={(e) => {
                      markDirty();
                      const v = e.target.value;
                      setState((s) => ({
                        ...s,
                        bedrooms: v === "" ? null : Number(v),
                      }));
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
                  value={
                    showCustomBaths ? "__custom" : String(state.bathrooms ?? "")
                  }
                  onChange={(e) => {
                    markDirty();
                    if (e.target.value === "__custom") {
                      setShowCustomBaths(true);
                    } else {
                      setShowCustomBaths(false);
                      setState((s) => ({
                        ...s,
                        bathrooms: e.target.value
                          ? Number(e.target.value)
                          : null,
                      }));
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
                    value={state.bathrooms ?? ""}
                    onChange={(e) => {
                      markDirty();
                      const v = e.target.value;
                      setState((s) => ({
                        ...s,
                        bathrooms: v === "" ? null : Number(v),
                      }));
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
                value={(state.interior_sqft ?? "")
                  .toString()
                  .replace(/[^\d]/g, "")
                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                onChange={(e) => {
                  markDirty();
                  const raw = e.target.value.replace(/[^\d]/g, "");
                  setState((s) => ({
                    ...s,
                    interior_sqft: raw ? Number(raw) : null,
                  }));
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
              />
            </div>

            {/* NEW — Google Autocomplete helper (same as Sell) */}
            <div className="sm:col-span-2 lg:col-span-3">
              <AddressAutocomplete
                label="Full address (autocomplete helper)"
                onApply={applyAddress}
                initialFullAddress={[
                  state.address_line1,
                  state.city,
                  state.state_region,
                  state.postal_code,
                ]
                  .filter(Boolean)
                  .join(", ")}
              />
            </div>

            {/* Explicit address pieces that we persist */}
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Address line 1 *
              </label>
              <input
                value={state.address_line1 ?? ""}
                onChange={(e) => {
                  markDirty();
                  setState((s) => ({
                    ...s,
                    address_line1: e.target.value || null,
                  }));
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
                value={state.address_line2 ?? ""}
                onChange={(e) => {
                  markDirty();
                  setState((s) => ({
                    ...s,
                    address_line2: e.target.value || null,
                  }));
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                City *
              </label>
              <input
                value={state.city ?? ""}
                onChange={(e) => {
                  markDirty();
                  setState((s) => ({ ...s, city: e.target.value || null }));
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
                value={state.state_region ?? ""}
                onChange={(e) => {
                  markDirty();
                  setState((s) => ({
                    ...s,
                    state_region: e.target.value || null,
                  }));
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
                value={state.postal_code ?? ""}
                onChange={(e) => {
                  markDirty();
                  setState((s) => ({
                    ...s,
                    postal_code: e.target.value || null,
                  }));
                }}
                className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:border-[#73981D]"
                required
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <ChipAutocomplete
                label="Amenities"
                placeholder="Type to search common amenities"
                values={state.amenities}
                onAdd={(v) => {
                  markDirty();
                  setState((s) => ({
                    ...s,
                    amenities: Array.from(new Set([...(s.amenities ?? []), v])),
                  }));
                }}
                onRemove={(v) => {
                  markDirty();
                  setState((s) => ({
                    ...s,
                    amenities: (s.amenities ?? []).filter((x) => x !== v),
                  }));
                }}
                suggestUrl="/api/amenities"
              />
            </div>
          </>
        )}

        {step === 2 && (
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <div>
              <label className="mb-1 block text-sm text-[#475569]">
                Add Photos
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

            {previews.length > 0 && (
              <>
                <div className="text-xs text-[#475569]">
                  New photos to add (not uploaded yet)
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {previews.map((src, i) => (
                    <div
                      key={`new-${i}`}
                      className="relative overflow-hidden rounded-xl border border-black/10 bg-white"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`New ${i + 1}`}
                        className="h-40 w-full object-cover sm:h-44 md:h-48"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="text-xs text-[#475569]">Existing photos</div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((img) => (
                <div
                  key={img.image_id}
                  className="relative overflow-hidden rounded-xl border border-black/10 bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.image_url}
                    alt=""
                    className="h-40 w-full object-cover sm:h-44 md:h-48"
                    style={{
                      opacity: toRemoveUrls.has(img.image_url) ? 0.35 : 1,
                    }}
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-2 rounded bg-white/90 px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
                    onClick={() => {
                      markDirty();
                      setToRemoveUrls((prev) => {
                        const next = new Set(prev);
                        if (next.has(img.image_url)) next.delete(img.image_url);
                        else next.add(img.image_url);
                        return next;
                      });
                    }}
                  >
                    {toRemoveUrls.has(img.image_url) ? "Undo" : "Remove"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {err && <p className="mt-3 text-sm text-red-600">{err}</p>}

      <div className="mt-4 flex flex-col gap-3 border-t border-black/10 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[#475569]">{stepLabel}</div>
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
              onClick={handleSave}
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#73981D] px-4 py-2 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-60"
            >
              {(saving || uploading) && (
                <Spinner className="h-4 w-4 text-white" />
              )}
              {uploading ? "Uploading…" : saving ? "Saving…" : "Save changes"}
            </button>
          )}
        </div>
      </div>

      <Modal
        open={notice.open}
        onOpenChange={(v) => {
          setNotice((s) => ({ ...s, open: v }));
          if (notice.ok && !v) onDone();
        }}
        kind="notice"
        tone={notice.ok ? "success" : "error"}
        title={notice.ok ? "Saved" : "Something went wrong"}
        description={notice.msg}
      />
    </div>
  );
}
