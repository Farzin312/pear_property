// src/types/db.ts
// Pear Property — typed DB surface for RLS-safe access.
// Keep this file server-usable (no browser-only imports).

/** ─────────────────────────────────────────────────────────────────────────────
 * RLS SUMMARY (what's actually enforced at the DB)
 *
 * 1) properties (BASE TABLE)  [RLS: ENABLED]
 *    - SELECT: only seller can read their own rows (internal dashboards).
 *    - INSERT: only seller can insert rows where seller_user_id = auth.uid().
 *    - UPDATE: only seller can update rows where seller_user_id = auth.uid().
 *    - DELETE: only seller can delete rows where seller_user_id = auth.uid().
 *    - NOTE: Public browsing NEVER hits this base table; it uses views/RPCs.
 *
 * 2) favorites  [RLS: ENABLED]
 *    - SELECT: only the owner (user_id = auth.uid()) can read their favorites.
 *    - INSERT: user_id must equal auth.uid() AND property must NOT be owned
 *              by auth.uid() (prevents favoriting your own property).
 *    - DELETE: only the owner (user_id = auth.uid()) can remove their favorite.
 *    - Counts are exposed via an aggregate view, not by opening this table.
 *
 * 3) conversations  [RLS: ENABLED]
 *    - SELECT: only participants (buyer_user_id or seller_user_id = auth.uid()).
 *    - INSERT: participants only; if buyer initiates, must have
 *              subscription_is_active(auth.uid()) = TRUE.
 *    - UPDATE: participants only (used to toggle keep_history flag).
 *    - DELETE: participants only (kept tight—prefer no deletes).
 *    - New column: keep_history BOOLEAN DEFAULT FALSE
 *        ▸ When TRUE → user opts to retain chat history indefinitely.
 *        ▸ When FALSE → all messages auto-deleted after 90 days.
 *
 * 4) messages  [RLS: ENABLED]
 *    - SELECT: only participants of the parent conversation.
 *    - INSERT: sender_user_id must equal auth.uid() AND caller must be a
 *              participant of the parent conversation.
 *    - System retention:
 *        ▸ Messages older than 90 days are auto-deleted if their parent
 *          conversation.keep_history = FALSE.
 *        ▸ Cleanup handled by nightly scheduled task calling prune_old_messages().
 *
 * 5) saved_searches  [RLS: ENABLED]
 *    - SELECT/INSERT/UPDATE/DELETE: owner-only (user_id = auth.uid()).
 *
 * 6) buyer_subscriptions  [RLS: ENABLED (typical)]
 *    - SELECT: owner-only (user_id = auth.uid()) for the app.
 *    - INSERT/UPDATE: webhook/service role only (server-side) — do NOT grant
 *      to client roles; enforced by not creating client-facing policies.
 *
 * 7) Views (read-only, used for browsing/SEO)
 *    - properties_public: exposes ONLY listings with listing_visibility='public'.
 *      * SELECT: granted to anon + authenticated (crawler-friendly).
 *    - properties_member: includes both 'public' and 'members_only'.
 *      * SELECT: authenticated buyers ONLY where subscription_is_active(auth.uid()).
 *        (Implemented via a security barrier function / policy on the view, or
 *         by exposing a member RPC that checks the helper function.)
 *
 * 8) RPCs / Functions
 *    - nearby_properties(_property_id uuid):
 *        returns { property_id, distance_meters } for nearest KNN neighbors.
 *        GRANT EXECUTE to anon + authenticated (data is non-sensitive).
 *    - search_properties_teasers(...):
 *        returns a search result set where ONLY the first row is fully populated;
 *        members_only rows after the first are masked (nulls / generic labels).
 *        GRANT EXECUTE to anon + authenticated (safe, masked payload).
 *    - prune_old_messages():
 *        deletes messages older than 90 days where conversation.keep_history = FALSE.
 *        This can be run by:
 *          • pg_cron (if extension available)
 *          • Supabase Edge Scheduler (recommended)
 *        Example schedule: daily at 3 AM UTC.
 *
 * 9) Triggers (not RLS, but important integrity rules)
 *    - properties: BEFORE UPDATE (market_status → 'published') enforce
 *        5–30 images exist for that property_id.
 *    - properties: BEFORE INSERT/UPDATE on (latitude, longitude) keeps `geom` in sync.
 *    - price_history: application/server inserts a row whenever price_usd changes.
 *
 * 10) buyer_match_preferences  [RLS: ENABLED — **owner upsert**]
 *     - SELECT: owner-only (user_id = auth.uid()).
 *     - INSERT: owner-only; with check user_id = auth.uid().
 *     - UPDATE: owner-only; using/with check user_id = auth.uid().
 *     - Recommended: PRIMARY KEY or UNIQUE(user_id) to keep UPSERT clean.
 *
 *     -- SQL applied:
 *     alter table public.buyer_match_preferences enable row level security;
 *
 *     create policy "buyer_prefs select own"
 *       on public.buyer_match_preferences
 *       for select
 *       using (user_id = auth.uid());
 *
 *     create policy "buyer_prefs insert own"
 *       on public.buyer_match_preferences
 *       for insert
 *       with check (user_id = auth.uid());
 *
 *     create policy "buyer_prefs update own"
 *       on public.buyer_match_preferences
 *       for update
 *       using (user_id = auth.uid())
 *       with check (user_id = auth.uid());
 *
 *     -- If not already enforced by PK:
 *     -- alter table public.buyer_match_preferences add constraint buyer_prefs_user_unique unique (user_id);
 *
 * 11) Storage bucket: avatars  (public read; per-user write/update/delete)
 *     - Bucket name: avatars
 *     - Path convention: avatars/{auth.uid()}/<timestamp>.<ext>
 *     - READ: public (anyone can fetch public avatars).
 *     - WRITE/UPDATE/DELETE: only the authenticated user within their folder.
 *
 *     -- SQL applied:
 *     create policy "avatars public read"
 *       on storage.objects for select
 *       using (bucket_id = 'avatars');
 *
 *     create policy "avatars user write"
 *       on storage.objects for insert
 *       with check (
 *         bucket_id = 'avatars'
 *         and (storage.foldername(name))[1] = auth.uid()::text
 *       );
 *
 *     create policy "avatars user update"
 *       on storage.objects for update
 *       using (
 *         bucket_id = 'avatars'
 *         and (storage.foldername(name))[1] = auth.uid()::text
 *       )
 *       with check (
 *         bucket_id = 'avatars'
 *         and (storage.foldername(name))[1] = auth.uid()::text
 *       );
 *
 *     create policy "avatars user delete"
 *       on storage.objects for delete
 *       using (
 *         bucket_id = 'avatars'
 *         and (storage.foldername(name))[1] = auth.uid()::text
 *       );
 * 
 *      “When buckets.public = true, public reads are allowed by the Storage API. We keep a SELECT policy for future flexibility if we ever switch the bucket to private.”
 *  12) Storage bucket: property-images  (public read; per-user write/update/delete)
 *     - Purpose: canonical storage for listing photos used across detail pages, cards, and “similar homes.”
 *     - Bucket: property-images
 *     - Path convention: {seller_user_id}/{property_id}/{filename}.{ext}
 *       • Top-level folder = owner (seller_user_id) → enables per-user write/update/delete.
 *       • property_id subfolder groups assets per listing.
 *     - READ: public (SEO/crawler-friendly); we keep this documented so we can switch to private later if needed.
 *     - WRITE/UPDATE/DELETE: only by the authenticated user within their own top-level folder (seller_user_id match).
 *     - Data model contract: UI shows images that have rows in public.property_images (files in storage alone are not “published”).
 *     - Future-proofing: if bucket becomes private later, return signed URLs server-side; client code remains the same.
 * 
 * Counting source: the 5–30 images check reads rows in public.property_images for that property_id (not raw files in storage).
 * 
 * Image URL strategy
 * - While `property-images` is public: derive public URLs directly from stored paths/URLs.
 * - If made private later: resolve short-lived signed URLs on the server (RPC/helper), return to client unchanged.
 * Recommended FK (doc note)
 * - property_images.property_id → properties.property_id ON DELETE CASCADE
 *   (keeps metadata clean when a listing is removed; still run a job to delete storage objects)
 *
 * ───────────────────────────────────────────────────────────────────────────── */

export type UUID = string;
export type ISODate = string; // ISO 8601

/** Listing lifecycle */
export type MarketStatus =
  | "published"
  | "pending"
  | "under_contract"
  | "sold"
  | "off_market";

/** Visibility gating for membership */
export type ListingVisibility = "public" | "members_only";

/** Freeform amenity vocabulary */
export type Amenity = string;

/* =============================================================================
   Views (SSR/read-only)
   ============================================================================= */

/** properties_public
 * RLS/Access:
 * - SELECT allowed to anon + authenticated (crawler/indexable).
 * - Contains ONLY rows where listing_visibility='public' and market_status='published'.
 * - Use this for SEO pages and anonymous browsing.
 */
export interface PropertiesPublicRow {
  property_id: UUID;
  property_url_key: string;
  headline: string;
  marketing_summary: string | null;
  price_usd: number | null;

  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;

  latitude: number | null;
  longitude: number | null;

  bedrooms: number | null;
  bathrooms: number | null;
  interior_sqft: number | null;
  amenities: Amenity[] | null;

  market_status: MarketStatus | null;
  published_at: ISODate | null;
  created_at: ISODate | null;
  updated_at: ISODate | null;

  favorite_count: number | null;
  full_address: string | null;
}

/** properties_member
 * RLS/Access:
 * - SELECT allowed ONLY to authenticated buyers where subscription_is_active(auth.uid()) = TRUE.
 * - Includes both listing_visibility IN ('public','members_only') with market_status='published'.
 * - Use this for logged-in buyer browsing / app experience.
 */
export interface PropertiesMemberRow extends PropertiesPublicRow {
  listing_visibility: ListingVisibility | null;
}

/* =============================================================================
   Tables (base rows; server-side access unless noted)
   ============================================================================= */

/** profiles
 * RLS/Access (typical pattern):
 * - SELECT: usually open to authenticated for light joins, or owner-only when editing.
 * - UPDATE: owner-only (user_id = auth.uid()) for profile edits (avatar, display_name).
 * - INSERT: handled by auth trigger or server code.
 */
export interface ProfileRow {
  user_id: UUID;
  display_name: string | null;
  avatar_url: string | null;
  is_buyer: boolean | null;
  is_seller: boolean | null;
  created_at?: ISODate | null;
  updated_at?: ISODate | null;
  deleted_at?: ISODate | null;
}

/** buyer_subscriptions
 * RLS/Access:
 * - SELECT: owner-only (user_id = auth.uid()).
 * - INSERT/UPDATE: **webhook/service role only** (no client-facing policies).
 */
export interface BuyerSubscriptionRow {
  user_id: UUID;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status:
    | "trialing"
    | "active"
    | "past_due"
    | "canceled"
    | "incomplete"
    | "unpaid"
    | "paused"
    | string
    | null;
  current_period_end: ISODate | null;
  created_at?: ISODate | null;
}

/** Optional helper shape when you call subscription_is_active() */
export interface SubscriptionActive {
  user_id: UUID;
  is_active: boolean;
}

/** properties (BASE TABLE — NOT for anonymous browsing)
 * RLS/Access:
 * - SELECT: seller-only for their own rows (seller_user_id = auth.uid()).
 * - INSERT: seller-only, with seller_user_id = auth.uid().
 * - UPDATE: seller-only, with seller_user_id = auth.uid().
 * - DELETE: seller-only, with seller_user_id = auth.uid().
 * - Public/Buyer browsing must use the views/RPCs above.
 */
export interface PropertyRow {
  property_id: UUID;
  seller_user_id: UUID;

  headline: string | null;
  property_url_key: string; // unique
  marketing_summary: string | null;

  price_usd: number | null;

  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;

  latitude: number | null;
  longitude: number | null;

  bedrooms: number | null;
  bathrooms: number | null;
  interior_sqft: number | null;
  amenities: Amenity[] | null;

  market_status: MarketStatus | null;
  listing_visibility: ListingVisibility | null;

  /** Timestamps */
  published_at: ISODate | null;
  created_at: ISODate | null;
  updated_at: ISODate | null;

  /** Search helpers present in DB */
  search_vec?: unknown | null; // tsvector
  full_address_norm?: string | null;

  /** Additional detail columns */
  year_built: number | null;
  lot_sqft: number | null;
  property_type:
    | "single_family"
    | "multi_family"
    | "condo"
    | "townhouse"
    | "land"
    | "coop"
    | "manufactured"
    | string
    | null;

  /** PostGIS geography(Point,4326); server-only use */
  geom?: unknown | null;
}

/** property_images
 * RLS/Access:
 * - SELECT: typically allowed to anon via view joins (public URLs), or to authenticated.
 * - INSERT/UPDATE/DELETE: only seller who owns the parent property can manage images.
 *   (Enforced with policies referencing properties.seller_user_id = auth.uid()).
 */
/** Storage ↔ DB contract for listing photos
 * - Files live in bucket `property-images` under: {seller_user_id}/{property_id}/{filename}.{ext}
 * - Each row in public.property_images represents one “published” image for UI.
 * - Sorting is driven by property_images.sort_order.
 * - Keep file naming/paths free of PII; bucket allows public reads today.
 * - Deleting a property should remove its rows here; storage files require an app-side cleanup job.
 */
export interface PropertyImageRow {
  image_id: UUID;
  property_id: UUID;
  image_url: string;
  sort_order: number | null;
  created_at?: ISODate | null;
}

/** favorites
 * RLS/Access (strict):
 * - SELECT: owner-only (user_id = auth.uid()).
 * - INSERT: user_id = auth.uid() AND property NOT owned by auth.uid().
 * - DELETE: owner-only (user_id = auth.uid()).
 */
export interface FavoriteRow {
  user_id: UUID;
  property_id: UUID;
  created_at?: ISODate | null;
}

/** If you expose counts as a view (no direct table exposure) */
export interface PropertyFavoriteCountRow {
  property_id: UUID;
  favorite_count: number;
}

/** buyer_match_preferences
 * RLS/Access:
 * - SELECT/UPSERT: owner-only (user_id = auth.uid()) for buyers editing their prefs.
 * - Optionally a seller-facing DISCOVERABLE view limits exposure to sellers and only
 *   includes buyers with subscription_is_active(user_id) = TRUE.
 */
export interface BuyerMatchPreferencesRow {
  user_id: UUID;
  price_min: number | null;
  price_max: number | null;
  bedrooms_min: number | null;
  bathrooms_min: number | null;
  preferred_locations: string[] | null;
  desired_amenities: Amenity[] | null;
  updated_at?: ISODate | null;
}

/** conversations
 * RLS/Access:
 * - SELECT: participants only (buyer_user_id=seller_user_id=auth.uid()).
 * - INSERT: participants only; buyer must have active subscription.
 * - UPDATE: participants only (used for keep_history toggle).
 * - DELETE: participants only.
 * Retention Logic:
 * - Column: keep_history BOOLEAN DEFAULT FALSE.
 *   ▸ If TRUE → messages retained indefinitely.
 *   ▸ If FALSE → messages older than 90 days auto-deleted by scheduler.
 */
export interface ConversationRow {
  conversation_id: UUID;
  property_id: UUID;
  buyer_user_id: UUID;
  seller_user_id: UUID;
  initiated_by: "buyer" | "seller";
  keep_history: boolean;
  created_at?: ISODate | null;
}

/** messages
 * RLS/Access:
 * - SELECT: only participants of the parent conversation.
 * - INSERT: sender_user_id must equal auth.uid() and caller must be a participant.
 * Retention Logic:
 * - Messages older than 90 days are pruned where parent.keep_history = FALSE.
 * - Function prune_old_messages() is scheduled via pg_cron or Supabase Edge Scheduler.
 */
export interface MessageRow {
  message_id: UUID;
  conversation_id: UUID;
  sender_user_id: UUID;
  body_text: string;
  sent_at: ISODate;
}

/** saved_searches
 * RLS/Access:
 * - SELECT/INSERT/UPDATE/DELETE: owner-only (user_id = auth.uid()).
 */
export interface SavedSearchRow {
  saved_search_id: UUID;
  user_id: UUID;
  name: string | null;
  filters_json: Record<string, unknown>;
  email_alert_enabled: boolean;
  created_at: ISODate;
  updated_at: ISODate | null;
}

/** price_history
 * RLS/Access:
 * - SELECT: generally allowed to authenticated (or exposed via join).
 * - INSERT: performed by server code when properties.price_usd changes.
 */
export interface PriceHistoryRow {
  price_history_id: UUID;
  property_id: UUID;
  price_usd: number;
  source: "seller" | "mls" | "manual" | "api" | string;
  noted_at: ISODate;
  created_at: ISODate;
  /** Extended columns used by analytics/backfills (optional) */
  is_estimate?: boolean;            // TRUE = generated from HPI/etc.
  source_series_id?: string | null; // external dataset id (optional)
  note?: string | null;             // explanation or provenance
}

/* =============================================================================
   Composed/DTO shapes
   ============================================================================= */

export interface PropertyWithImages {
  property: PropertiesPublicRow | PropertiesMemberRow;
  images: PropertyImageRow[];
}

export interface PropertyCardWithFavorite extends PropertiesPublicRow {
  is_favorited?: boolean;
}

export interface ConversationWithLastMessage {
  conversation: ConversationRow;
  other_party: Pick<ProfileRow, "user_id" | "display_name" | "avatar_url">;
  property: Pick<
    PropertiesPublicRow,
    "property_id" | "headline" | "property_url_key" | "city" | "state_region" | "price_usd"
  >;
  last_message?: Pick<MessageRow, "message_id" | "body_text" | "sent_at" | "sender_user_id">;
  unread_count?: number;
}

/* =============================================================================
   RPC/View return types
   ============================================================================= */

export interface NearbyProperty {
  property_id: UUID;
  distance_meters: number;
}

export interface TeaserSearchRow {
  property_id: UUID;
  property_url_key: string;
  headline: string | null;
  price_usd: number | null;
  city: string | null;
  state_region: string | null;
  latitude: number | null;
  longitude: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  interior_sqft: number | null;
  market_status: MarketStatus | null;
  listing_visibility: ListingVisibility | null;
  is_first: boolean;
}

/* =============================================================================
   Client filter helpers
   ============================================================================= */

export type PropertySort =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "beds_desc"
  | "sqft_desc";

export interface SearchFilters {
  q?: string;
  city?: string;
  state?: string;
  neighborhood?: string;
  min_price?: number;
  max_price?: number;
  beds?: number;
  baths?: number;
  amenities?: Amenity[];
  market_status?: MarketStatus[];
  sort?: PropertySort;
  visibility?: ListingVisibility;
}
