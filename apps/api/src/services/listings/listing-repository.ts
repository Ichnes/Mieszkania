import { isZeroPortalFee, readMonthlyFee } from "./maintenance-fee";
import type { Pool } from "pg";
import { marketSnapshotPayloadSql } from "../market/market-snapshot";
import { getPriceChangePercent } from "./price-change";
import { commuteRouteCache } from "../insights/commute-route-cache";
import { dashboardPriceChangesSql, changedListingsSql } from "./dashboard-price-changes";
import {
  dashboardPeriods,
  dashboardNewListingsSql,
  dashboardBaselineSql,
  type DashboardBaseline,
  type DashboardPeriodCounts,
} from "./dashboard-periods";
import { visibleRelistingCandidateSql } from "./listing-relistings";
import { hasNoAssignedParking, readAmenityAccess, hasStreetParking } from "./parking-availability";
import { getDescriptionMentionStatus } from "@mieszkania/shared";
import { join } from "node:path";
import { storageRoot } from "../../config";
import { createPersistentScoreCache, scoreSignature } from "./persistent-score-cache";
import { createListingSnapshotCache, listingSnapshotPayloadSql } from "./listing-snapshot-cache";
import {
  apartmentPriceFromBundle,
  extractAdditionalPurchaseCosts,
  type PurchaseCosts,
} from "./purchase-costs";
import { invalidateMarketStatsCache } from "../market/stats-cache";
import { effectiveDistrictSql } from "./listing-title-location";
import { cleanPortalDescription, decodeListingText } from "./listing-text";
import { descriptionDiscrepancies } from "./description-discrepancies";
import { isNearWarsaw, parseCoordinatePair } from "../../collectors/portal-coordinates";
import { buildListingSearch } from "./listing-search";
import { archiveStatusSql, mergedArchiveMemberSql } from "./archive-filter";
import type {
  DashboardStat,
  ExposureDirection,
  FamilySettings,
  ListingContactEvent,
  ListingContactEventType,
  ListingContactStatus,
  ListingDecisionStage,
  ListingDetail,
  ListingFeature,
  ListingFilters,
  ListingSummary,
  MapListing,
  RcnListingStatistics,
  RcnPeriodMonths,
} from "@mieszkania/shared";
import { computeDreamScore, getListingAgePoints } from "@mieszkania/shared";
import { transactionBadges } from "./transaction-badges";
import { withDb } from "../../db";
import { activeRegion } from "../../domain/region";
import { getRelatedCounts, getRelatedListings } from "../duplicates/listing-duplicates";
import {
  hasWarsawStreetCatalog,
  normalizePolish,
  isNonAddressPhrase,
  normalizeStreetName,
  normalizeWarsawStreetAddress,
  normalizeWarsawStreetCandidate,
  splitStreetAndBuilding,
} from "../geography/address-normalization";
import { resolveCataloguedWarsawListingAddress } from "./listing-address-evidence";
import { geocodeListing } from "../geography/geocoding";
import { findWarsawDistrictAtPoint } from "../geography/warsaw-district-boundaries";
import {
  canonicalWarsawNeighborhood,
  inferWarsawNeighborhood,
  isWarsawNeighborhoodLabel,
  sameStreetOrLocation,
} from "../geography/warsaw-neighborhoods";
import { getCommutes, getNeighborhoodInsights } from "../insights/neighborhood-insights";
import {
  getListingImages,
  getListingImagesForListings,
  getMediaResponsePath,
} from "../media/image-repository";
import { getFamilySettings } from "../settings/family-settings";
import { getAiAssessments } from "./ai-assessment-repository";
import { areaWithoutSeparateStorage, inferBuildingDetails } from "./listing-description-facts";
import { extractParkingSpaceCount } from "./parking-count";
import { getSavedPortalBuildingFacts, parsePortalFloor } from "./portal-building-facts";
export { inferBuildingDetails } from "./listing-description-facts";
import { buildEffectiveListingDateSql } from "./listing-recency";
import {
  extractStreetFromLocationTitle,
  inferWarsawDistrictFromLocationTitle,
  inferWarsawDistrictFromAddressDescription,
} from "./listing-title-location";
import { getListingViewing } from "./listing-viewings";
import { getEarlierPublications } from "./earlier-publications";
import { getRcnStatistics } from "../market/rcn-comparison";

const representativeRelistingJoin = `
  left join lateral (
    select relation.* from listing_relistings relation
    join listings previous on previous.id = relation.previous_listing_id
    where relation.current_listing_id = l.id and previous.status = 'removed'
      and previous.hidden_duplicate_of_id is distinct from l.id
      and coalesce(previous.exclusion_reason, '') <> 'manual_rejected'
    order by coalesce(previous.removed_at, previous.last_seen_at) desc,
      relation.detected_at desc, relation.previous_listing_id
    limit 1
  ) lr on true
`;

type ListingRow = {
  source_price_amount?: string | null;
  peerFee?: PeerFee;
  id: string;
  canonical_url: string;
  status: string | null;
  source_name: string | null;
  published_at: string | null;
  first_seen_at: string | null;
  removed_at?: string | null;
  title: string;
  description: string | null;
  city: string;
  district: string | null;
  neighborhood: string | null;
  address_text: string | null;
  latitude: string | null;
  longitude: string | null;
  source_contact_phone: string | null;
  price_amount: string | null;
  price_per_sqm: string | null;
  market_type?: "primary" | "secondary";
  area_sqm: string | null;
  rooms: string | null;
  floor: number | null;
  total_floors: number | null;
  year_built: number | null;
  is_shortlisted: boolean;
  viewing_id: string | null;
  viewing_scheduled_at: string | null;
  viewing_status: "scheduled" | "completed" | "cancelled" | null;
  viewing_notes: string | null;
  manual_contact_name: string | null;
  manual_contact_status: string | null;
  manual_decision_stage: string | null;
  manual_contact_phone: string | null;
  manual_contact_role: string | null;
  manual_negotiated_price_amount: string | null;
  manual_asking_price_override: string | null;
  manual_notes: string | null;
  manual_source_notes: string | null;
  manual_last_contact_at: string | null;
  manual_has_lift_override: boolean | null;
  manual_has_garage_override: boolean | null;
  manual_has_storage_override: boolean | null;
  manual_garage_cost_override: string | null;
  manual_storage_cost_override: string | null;
  manual_exposure_directions_override?: ExposureDirection[] | null;
  potential_relisting_count?: string;
  relisting_previous_listing_id: string | null;
  relisting_previous_price_amount: string | null;
  relisting_relisted_price_amount: string | null;
  snapshot_payload_raw?: Record<string, unknown> | null;
  snapshot_id?: string | null;
  snapshot_version?: string | null;
};

type PriceEventRow = {
  relisting?: boolean;
  source_label?: string | null;
  source_url?: string | null;
  listing_id: string;
  event_type: string;
  previous_price_amount: string | null;
  new_price_amount: string | null;
  changed_at: string;
};

const EFFECTIVE_LISTING_DATE_SQL = buildEffectiveListingDateSql("l");

type SnapshotPayloadRow = {
  payload_raw: Record<string, unknown>;
};

type ListingContactEventRow = {
  id: string;
  listing_id: string;
  event_type: string;
  occurred_at: string;
  title: string | null;
  notes: string | null;
  contact_name: string | null;
  amount: string | null;
  created_at: string;
};

type DashboardContext = {
  stats: DashboardStat[];
  listings: ListingSummary[];
};

type ListingsPage = {
  commutesPending?: number;
  total: number;
  items: ListingSummary[];
};

export async function getDashboardContext(): Promise<DashboardContext> {
  // The frontend loads its paginated offers separately. Dashboard insight cards
  // use only the aggregates, so a second list duplicated image and DB work.
  return { stats: await getDashboardStats(), listings: [] };
}

// Personal negotiated price never overwrites the public portal price or its history.
const EFFECTIVE_PRICE_SQL =
  "coalesce(case when lmo.asking_price_override > 0 then lmo.asking_price_override end, l.price_amount)";
const EFFECTIVE_UNIT_PRICE_SQL = "(" + EFFECTIVE_PRICE_SQL + " / nullif(l.area_sqm, 0))";

export async function getListings(filters: ListingFilters = {}): Promise<ListingSummary[]> {
  const page = await getListingsPageByScope("region", {
    ...filters,
    page: 1,
    pageSize: filters.pageSize ?? 60,
  });
  return page.items;
}

export type ListingsTimingObserver = (phase: string, durationMs: number) => void;
const listingSnapshotCache = createListingSnapshotCache();

export async function getListingsPage(
  filters: ListingFilters = {},
  onTiming?: ListingsTimingObserver,
): Promise<ListingsPage> {
  return getListingsPageByScope("region", filters, onTiming);
}

export async function getMapListings(): Promise<MapListing[]> {
  const settings = await getFamilySettings();
  const minimumVisibleArea = settings.searchContract.minArea;
  const maximumVisiblePrice = settings.searchContract.maxPrice;
  return withDb(async (db) => {
    const result = await db.query<{
      id: string;
      title: string;
      source_label: string | null;
      city: string;
      price_label: string | null;
      advertised_price: string | null;
      has_negotiated_price: boolean;
      district: string | null;
      neighborhood: string | null;
      latitude: string;
      longitude: string;
      is_shortlisted: boolean;
      previous_price_amount: string | null;
      new_price_amount: string | null;
      rooms: string | null;
      published_at: string | null;
      first_seen_at: string | null;
      address_text: string | null;
      area_sqm: string | null;
      has_photo: boolean;
    }>(
      `
      select
        l.id,
        l.title,
        s.name as source_label,
        l.city,
        ${EFFECTIVE_PRICE_SQL}::text as price_label,
        l.price_amount::text as advertised_price,
        coalesce(lmo.asking_price_override > 0, false) as has_negotiated_price,
        l.district,
        l.neighborhood,
        l.address_text,
        l.area_sqm::text as area_sqm,
        l.latitude::text,
        l.longitude::text,
        l.is_shortlisted,
        l.rooms::text as rooms,
        l.published_at::text as published_at,
        l.first_seen_at::text as first_seen_at,
        pe.previous_price_amount::text as previous_price_amount,
        pe.new_price_amount::text as new_price_amount,
        exists (select 1 from listing_images li where li.listing_id = l.id) as has_photo
      from listings l
      join sources s on s.id = l.source_id
      left join listing_manual_overrides lmo on lmo.listing_id = l.id
      left join (${changedListingsSql("select id from listings where status='active' and hidden_duplicate_of_id is null")}) pe on pe.listing_id=l.id
      where l.status = 'active'
        and l.hidden_duplicate_of_id is null
        and l.latitude is not null
        and l.longitude is not null
        and coalesce(l.rooms, 0) <> 2
        and l.city = any($1::text[])
        and (${EFFECTIVE_PRICE_SQL} is null or ${EFFECTIVE_PRICE_SQL} <= ${maximumVisiblePrice})
        and (l.area_sqm is null or l.area_sqm >= ${minimumVisibleArea})
      order by ${EFFECTIVE_LISTING_DATE_SQL} desc nulls last, l.created_at desc
    `,
      [[settings.searchContract.city]],
    );

    return result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      sourceLabel: row.source_label ?? undefined,
      city: row.city,
      priceLabel: row.price_label
        ? `${Number(row.price_label).toLocaleString("pl-PL")} zł`
        : "Brak ceny",
      priceSource: row.has_negotiated_price ? ("negotiated" as const) : ("advertised" as const),
      advertisedPriceLabel:
        row.has_negotiated_price && row.advertised_price
          ? formatCurrency(Number(row.advertised_price))
          : undefined,
      areaLabel: row.area_sqm
        ? `${Number(row.area_sqm).toLocaleString("pl-PL", { maximumFractionDigits: 2 })} m2`
        : "Brak metrażu",
      district: row.district ?? "Brak dzielnicy",
      neighborhood: row.neighborhood ?? undefined,
      addressText: row.address_text ?? undefined,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude),
      isShortlisted: row.is_shortlisted,
      roomsCount: row.rooms ? Number(row.rooms) : undefined,
      publishedAt: row.published_at ?? undefined,
      firstSeenAt: row.first_seen_at ?? undefined,
      hasPhoto: row.has_photo,
      priceChangePercent: getPriceChangePercent(row),
    }));
  });
}

export async function getRecentCollectedListings(): Promise<ListingSummary[]> {
  const page = await getListingsPageByScope("region", {
    page: 1,
    pageSize: 60,
  });
  return page.items;
}

export async function updateListingShortlist(listingId: string, shortlisted: boolean) {
  return withDb(async (db) => {
    const result = await db.query<{ is_shortlisted: boolean }>(
      `
        update listings
        set is_shortlisted = $2,
            updated_at = now()
        where id = $1
        returning is_shortlisted
      `,
      [listingId, shortlisted],
    );

    return result.rows[0]?.is_shortlisted ?? null;
  });
}

export async function updateListingManualData(
  listingId: string,
  input: {
    contactStatus?: ListingContactStatus;
    decisionStage?: ListingDecisionStage;
    contactName?: string;
    contactPhone?: string;
    contactRole?: string;
    negotiatedPriceAmount?: number;
    askingPriceOverride?: number;
    notes?: string;
    sourceNotes?: string;
    lastContactAt?: string;
    hasLiftOverride?: boolean;
    hasGarageOverride?: boolean;
    hasStorageOverride?: boolean;
    garageCostOverride?: number;
    storageCostOverride?: number;
    exposureDirectionsOverride?: ExposureDirection[];
  },
) {
  return withDb(async (db) => {
    const contactStatus = normalizeListingContactStatus(input.contactStatus);
    const decisionStage = normalizeListingDecisionStage(input.decisionStage);
    const updated = await db.query<{ id: string }>(
      `
        insert into listing_manual_overrides (
          listing_id,
          contact_status,
          decision_stage,
          contact_name,
          contact_phone,
          contact_role,
          negotiated_price_amount,
          asking_price_override,
          notes,
          source_notes,
          last_contact_at,
          has_lift_override,
          has_garage_override,
          has_storage_override,
          garage_cost_override,
          storage_cost_override,
          exposure_directions_override,
          updated_at
        )
        select
          l.id,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          $9,
          $10,
          $11,
          $12,
          $13,
          $14,
          $15,
          $16,
          $17::text[],
          now()
        from listings l
        where l.id = $1
        on conflict (listing_id)
        do update set
          contact_status = excluded.contact_status,
          decision_stage = excluded.decision_stage,
          contact_name = excluded.contact_name,
          contact_phone = excluded.contact_phone,
          contact_role = excluded.contact_role,
          negotiated_price_amount = excluded.negotiated_price_amount,
          asking_price_override = excluded.asking_price_override,
          notes = excluded.notes,
          source_notes = excluded.source_notes,
          last_contact_at = excluded.last_contact_at,
          has_lift_override = excluded.has_lift_override,
          has_garage_override = excluded.has_garage_override,
          has_storage_override = excluded.has_storage_override,
          garage_cost_override = excluded.garage_cost_override,
          storage_cost_override = excluded.storage_cost_override,
          exposure_directions_override = case when $18::boolean then excluded.exposure_directions_override else listing_manual_overrides.exposure_directions_override end,
          updated_at = now()
        returning listing_id as id
      `,
      [
        listingId,
        contactStatus,
        decisionStage,
        normalizeNullableText(input.contactName),
        normalizeNullableText(input.contactPhone),
        normalizeNullableText(input.contactRole),
        normalizeNullableNumber(input.negotiatedPriceAmount),
        normalizeNullableNumber(input.askingPriceOverride),
        normalizeNullableText(input.notes),
        normalizeNullableText(input.sourceNotes),
        normalizeNullableTimestamp(input.lastContactAt),
        typeof input.hasLiftOverride === "boolean" ? input.hasLiftOverride : null,
        typeof input.hasGarageOverride === "boolean" ? input.hasGarageOverride : null,
        typeof input.hasStorageOverride === "boolean" ? input.hasStorageOverride : null,
        normalizeNullableNumber(input.garageCostOverride),
        normalizeNullableNumber(input.storageCostOverride),
        input.exposureDirectionsOverride?.length ? input.exposureDirectionsOverride : null,
        Object.hasOwn(input, "exposureDirectionsOverride"),
      ],
    );

    if (!updated.rows[0]) {
      return null;
    }

    invalidateMarketStatsCache();
    return getListingDetail(listingId);
  });
}

export async function addListingContactEvent(
  listingId: string,
  input: {
    eventType?: ListingContactEventType;
    occurredAt?: string;
    title?: string;
    notes?: string;
    contactName?: string;
    amount?: number;
  },
) {
  return withDb(async (db) => {
    const eventType = normalizeListingContactEventType(input.eventType);
    const occurredAt = normalizeNullableTimestamp(input.occurredAt);

    if (!eventType || !occurredAt) {
      return null;
    }

    const inserted = await db.query<{ id: string }>(
      `
        insert into listing_contact_events (
          listing_id,
          event_type,
          occurred_at,
          title,
          notes,
          contact_name,
          amount
        )
        select
          l.id,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7
        from listings l
        where l.id = $1
        returning id
      `,
      [
        listingId,
        eventType,
        occurredAt,
        normalizeNullableText(input.title),
        normalizeNullableText(input.notes),
        normalizeNullableText(input.contactName),
        normalizeNullableNumber(input.amount),
      ],
    );

    if (!inserted.rows[0]) {
      return null;
    }

    return getListingDetail(listingId);
  });
}

type PeerFee = { amount: number; source: NonNullable<ListingDetail["maintenanceFeeSource"]> };

export function ownFee(description: string | null, payload?: Record<string, unknown> | null) {
  const structured = extractFeaturesFromPayload(payload ?? undefined).find(
    (f) => f.key === "fees",
  )?.value;
  return readMonthlyFee(structured, description ?? "");
}

export function needsPeerFee(description: string | null, payload?: Record<string, unknown> | null) {
  // A stated range or rate per m² belongs to this listing even when it cannot be
  // placed in a monthly-total bucket.
  if (extractFeaturesFromPayload(payload ?? undefined).some((f) => f.key === "fees")) return false;
  const text = cleanPortalDescription(decodeListingText(description ?? ""));
  if (/bezczynszow|brak czynszu administracyjnego|bez czynszu/i.test(text)) return false;
  if (
    /\bczynsz[^.!?\n]{0,80}?\d[\d .,]*(?:\s*(?:zł|pln))?\s*(?:[-–—]|do)\s*\d|\bczynsz[^.!?\n]{0,60}?\d[\d ,.]*\s*(?:zł|pln)\s*(?:\/\s*(?:m[²2]|rok)|rocznie)/iu.test(
      text,
    )
  )
    return false;
  return readMonthlyFee(undefined, text) == null;
}

export async function linkedFees(db: Pick<Pool, "query">, ids: string[]) {
  const fees = new Map<string, PeerFee>();
  if (!ids.length) return fees;
  const { rows } = await db.query<{
    target: string;
    id: string;
    portal: string;
    status: string;
    description: string | null;
    payload: Record<string, unknown> | null;
  }>(
    `
    select m.listing_id as target, p.id, s.name as portal, p.status, p.description, snap.payload
    from listing_duplicate_group_members m
    join listings focus on focus.id=m.listing_id
    join listing_duplicate_group_members peer using(group_id)
    join listings p on p.id=peer.listing_id and p.source_id<>focus.source_id
      and coalesce(p.exclusion_reason,'') <> 'manual_rejected'
    join sources s on s.id=p.source_id
    left join lateral (select ${marketSnapshotPayloadSql} payload from listing_snapshots
      where listing_id=p.id order by captured_at desc limit 1) snap on true
    where m.listing_id=any($1::uuid[]) order by (p.status='active') desc,p.last_seen_at desc,p.id
  `,
    [ids],
  );
  const conflicts = new Set<string>();
  for (const r of rows) {
    const value = ownFee(r.description, r.payload);
    if (value == null) continue;
    const prev = fees.get(r.target);
    if (!prev)
      fees.set(r.target, {
        amount: value,
        source: { listingId: r.id, portal: r.portal, archived: r.status === "removed" },
      });
    else if (prev.amount !== value) conflicts.add(r.target);
  }
  for (const id of conflicts) fees.delete(id);
  return fees;
}

export async function getListingDetail(listingId: string): Promise<ListingDetail | null> {
  const settings = await getFamilySettings();
  await commuteRouteCache.load();
  return withDb(async (db) => {
    const result = await db.query<ListingRow>(
      `
        select
          l.id,
          l.canonical_url,
          l.status,
          s.name as source_name,
          l.published_at::text,
          l.first_seen_at::text,
          l.title,
          case when l.status = 'removed' and coalesce(l.exclusion_reason, '') <> 'manual_rejected' then l.removed_at end::text as removed_at,
          l.description,
          l.city,
          l.district,
          l.neighborhood,
          l.address_text,
          l.latitude::text,
          l.longitude::text,
          l.source_contact_phone,
          l.price_amount::text,
          l.source_price_amount::text,
          l.price_per_sqm::text,
          l.market_type,
          l.area_sqm::text,
          l.rooms::text,
          l.floor,
          l.total_floors,
          l.year_built,
          l.is_shortlisted,
          lv.id as viewing_id,
          lv.scheduled_at::text as viewing_scheduled_at,
          lv.status as viewing_status,
          lv.notes as viewing_notes,
          lmo.contact_status as manual_contact_status,
          lmo.decision_stage as manual_decision_stage,
          lmo.contact_name as manual_contact_name,
          lmo.contact_phone as manual_contact_phone,
          lmo.contact_role as manual_contact_role,
          lmo.negotiated_price_amount::text as manual_negotiated_price_amount,
          lmo.asking_price_override::text as manual_asking_price_override,
          lmo.notes as manual_notes,
          lmo.source_notes as manual_source_notes,
          lmo.last_contact_at::text as manual_last_contact_at,
          lmo.has_lift_override as manual_has_lift_override,
          lmo.has_garage_override as manual_has_garage_override,
          lmo.has_storage_override as manual_has_storage_override,
          lmo.garage_cost_override::text as manual_garage_cost_override,
          lmo.storage_cost_override::text as manual_storage_cost_override,
          lmo.exposure_directions_override as manual_exposure_directions_override,
          (select count(*) ${visibleRelistingCandidateSql})::text as potential_relisting_count,
          lr.previous_listing_id::text as relisting_previous_listing_id,
          lr.previous_price_amount::text as relisting_previous_price_amount,
          lr.relisted_price_amount::text as relisting_relisted_price_amount,
          ls.payload_raw as snapshot_payload_raw
        from listings l
        join sources s on s.id = l.source_id
        left join listing_viewings lv on lv.listing_id = l.id
        left join listing_manual_overrides lmo on lmo.listing_id = l.id
        ${representativeRelistingJoin}
        left join lateral (
          select payload_raw
          from listing_snapshots
          where listing_id = l.id
          order by captured_at desc
          limit 1
        ) ls on true
        where l.id = $1
        limit 1
      `,
      [listingId],
    );

    const row = result.rows[0] ? decodeListingRow(result.rows[0]) : undefined;
    if (!row) {
      return null;
    }

    const [
      images,
      priceHistoryResult,
      viewing,
      contactHistory,
      relatedListings,
      aiAssessments,
      earlierPublications,
      latestChange,
    ] = await Promise.all([
      getListingImages(row.id),
      db.query<PriceEventRow>(
        `
          select listing_id, event_type, previous_price_amount::text, new_price_amount::text, changed_at::text, source_label, source_url
          from price_events
          where listing_id = $1
          order by changed_at asc
        `,
        [listingId],
      ),
      getListingViewing(listingId),
      listListingContactEvents(db, listingId),
      getRelatedListings(listingId),
      getAiAssessments([listingId]),
      getEarlierPublications(db, listingId),
      db.query<PriceEventRow>(changedListingsSql("select $1::uuid id"), [listingId]),
    ]);

    const resolvedImages = images
      .map((image) => ({
        ...image,
        resolvedUrl:
          image.storageKey && image.localFilePath
            ? getMediaResponsePath(image.storageKey)
            : image.sourceUrl,
      }))
      .filter((image) => Boolean(image.resolvedUrl));
    const imageUrls = resolvedImages.map((image) => image.resolvedUrl);
    const primaryImage = resolvedImages.find((image) => image.isPrimary) ?? resolvedImages[0];
    const snapshotPayload = row.snapshot_payload_raw ?? undefined;
    if (needsPeerFee(row.description, snapshotPayload))
      row.peerFee = (await linkedFees(db, [listingId])).get(listingId);
    const sourceContactPhone =
      normalizePhone(row.source_contact_phone) ??
      extractSourceContactPhoneFromPayload(snapshotPayload ?? undefined) ??
      undefined;
    const detail = mapListingSummary(
      { ...row, snapshot_payload_raw: snapshotPayload },
      latestChange.rows[0],
      null,
      images.length,
      primaryImage?.resolvedUrl,
      imageUrls,
      undefined,
    );
    const discrepancies = descriptionDiscrepancies(
      detail,
      row.description ?? "",
      row.source_price_amount == null ? undefined : Number(row.source_price_amount),
    );
    if (
      detail.city === "Warszawa" &&
      detail.coordinateAccuracy === "exact" &&
      detail.latitude &&
      detail.longitude
    ) {
      const districtAtPin = await findWarsawDistrictAtPoint(detail.latitude, detail.longitude, db);
      if (districtAtPin && detail.district && districtAtPin !== detail.district) {
        detail.coordinateAccuracy = "approximate";
        discrepancies.push(
          `Dzielnica w danych oferty: ${detail.district}. Pinezka na mapie: ${districtAtPin}. Potwierdź położenie mieszkania.`,
        );
      }
    }
    const rcn = (await getRcnStatistics(db, [rcnListing(detail, row)])).get(listingId);
    detail.rcnReference = rcn?.reference;
    commuteRouteCache.prepare([detail], settings.workplaces);
    detail.scoringCommutes = commuteRouteCache.read(detail, settings.workplaces);
    return {
      ...detail,
      earlierPublications,
      removedAt: row.removed_at ? new Date(row.removed_at).toISOString() : undefined,
      publishedAt: row.published_at ? new Date(row.published_at).toISOString() : undefined,
      firstSeenAt: row.first_seen_at ? new Date(row.first_seen_at).toISOString() : undefined,
      descriptionDiscrepancies: discrepancies,
      aiAssessment: aiAssessments.get(listingId),
      canonicalUrl: row.canonical_url,
      sourceContactPhone,
      floorPlanImageUrls: resolvedImages
        .filter((image) => image.caption === "Rzut")
        .map((image) => image.resolvedUrl),
      sourceLabel: row.source_name ?? undefined,
      description: row.description ?? undefined,
      rooms: row.rooms ? Number(row.rooms) : undefined,
      floor: detail.floor,
      totalFloors: detail.totalFloors,
      yearBuilt: detail.yearBuilt,
      features: extractFeatures({
        description: row.description ?? "",
        addressText: row.address_text ?? undefined,
        snapshotPayload,
        purchaseCosts: extractAdditionalPurchaseCosts(
          row.description ?? "",
          apartmentPriceFromBundle(
            row.price_amount ? Number(row.price_amount) : undefined,
            row.description ?? "",
          ),
        ),
      }),
      rcnTransactions: [],
      rcnComparison: rcn?.comparison,
      priceHistory: priceHistoryResult.rows.map((event) => ({
        eventType: event.event_type,
        sourceLabel: event.source_label ?? undefined,
        sourceUrl: event.source_url ?? undefined,
        changedAt: new Date(event.changed_at).toISOString(),
        previousPriceAmount: event.previous_price_amount
          ? Number(event.previous_price_amount)
          : undefined,
        newPriceAmount: event.new_price_amount ? Number(event.new_price_amount) : undefined,
      })),
      viewing: viewing ?? undefined,
      commutes: [],
      amenities: [],
      manual: {
        exposureDirectionsOverride: row.manual_exposure_directions_override ?? undefined,
        contactStatus: parseListingContactStatus(row.manual_contact_status),
        decisionStage: parseListingDecisionStage(row.manual_decision_stage),
        contactName: row.manual_contact_name ?? undefined,
        contactPhone:
          normalizePhone(row.manual_contact_phone) ?? row.manual_contact_phone ?? undefined,
        contactRole: row.manual_contact_role ?? undefined,
        negotiatedPriceAmount: row.manual_negotiated_price_amount
          ? Number(row.manual_negotiated_price_amount)
          : undefined,
        askingPriceOverride: row.manual_asking_price_override
          ? Number(row.manual_asking_price_override)
          : undefined,
        notes: row.manual_notes ?? undefined,
        sourceNotes: row.manual_source_notes ?? undefined,
        lastContactAt: row.manual_last_contact_at ?? undefined,
        hasLiftOverride: row.manual_has_lift_override ?? undefined,
        hasGarageOverride: row.manual_has_garage_override ?? undefined,
        hasStorageOverride: row.manual_has_storage_override ?? undefined,
        garageCostOverride: row.manual_garage_cost_override
          ? Number(row.manual_garage_cost_override)
          : undefined,
        storageCostOverride: row.manual_storage_cost_override
          ? Number(row.manual_storage_cost_override)
          : undefined,
      },
      contactHistory,
      relatedListings,
    };
  });
}

export async function deleteListingRecord(listingId: string) {
  return withDb(async (db) => {
    const client = await db.connect();
    try {
      await client.query("begin");
      await client.query(
        `delete from listing_duplicate_group_members where listing_id = $1::uuid`,
        [listingId],
      );
      await client.query(
        `delete from listing_duplicate_reviews where listing_id_left = $1::uuid or listing_id_right = $1::uuid`,
        [listingId],
      );
      await client.query(
        `delete from listing_duplicate_groups g where not exists (select 1 from listing_duplicate_group_members gm where gm.group_id = g.id)`,
      );
      const result = await client.query<{ id: string }>(
        `delete from listings where id = $1::uuid returning id`,
        [listingId],
      );
      await client.query("commit");
      return { deleted: Boolean(result.rows[0]?.id), id: result.rows[0]?.id ?? listingId };
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  });
}

export async function purgeInvalidSourceListing(input: {
  sourceKey: string;
  externalId: string;
  queueItemId: string;
}) {
  return withDb(async (db) => {
    const listing = await db.query<{ id: string }>(
      `select l.id from listings l join sources s on s.id = l.source_id where s.key = $1 and l.external_id = $2`,
      [input.sourceKey, input.externalId],
    );
    if (listing.rows[0]?.id) await deleteListingRecord(listing.rows[0].id);
    await db.query(`delete from listing_import_queue where id = $1`, [input.queueItemId]);
    return { purged: Boolean(listing.rows[0]?.id), listingId: listing.rows[0]?.id };
  });
}

export async function dismissListingRecord(listingId: string) {
  return withDb(async (db) => {
    const result = await db.query<{ id: string }>(
      `
        update listings
        set status = 'removed',
            exclusion_reason = 'manual_rejected',
            removed_at = now(),
            updated_at = now()
        where id = $1::uuid
        returning id
      `,
      [listingId],
    );
    return { dismissed: Boolean(result.rows[0]?.id), id: result.rows[0]?.id ?? listingId };
  });
}

export async function archiveListingRecord(listingId: string) {
  return withDb(async (db) => {
    const result = await db.query<{ id: string }>(
      `
        update listings
        set status = 'removed',
            exclusion_reason = 'source_archived',
            removed_at = coalesce(removed_at, now()),
            updated_at = now()
        where id = $1::uuid
        returning id
      `,
      [listingId],
    );
    return { archived: Boolean(result.rows[0]?.id), id: result.rows[0]?.id ?? listingId };
  });
}

export async function archiveListingsWithArchivedNotice() {
  return withDb(async (db) => {
    const result = await db.query<{ id: string }>(
      `
        update listings
        set status = 'removed',
            exclusion_reason = 'source_archived',
            removed_at = coalesce(removed_at, now()),
            updated_at = now()
        where status <> 'removed'
          and (
            title ilike '%ogłoszenie archiwalne%'
            or title ilike '%ogloszenie archiwalne%'
            or description ilike '%ogłoszenie archiwalne%'
            or description ilike '%ogloszenie archiwalne%'
          )
        returning id
      `,
    );
    return { archived: result.rowCount ?? 0 };
  });
}

async function getListingLocation(listingId: string) {
  return withDb(async (db) => {
    const result = await db.query<Pick<ListingRow, "latitude" | "longitude">>(
      `
        select
          l.latitude::text,
          l.longitude::text
        from listings l
        where l.id = $1
        limit 1
      `,
      [listingId],
    );

    return result.rows[0] ?? null;
  });
}

export async function getListingCommutes(listingId: string) {
  const row = await getListingLocation(listingId);
  if (!row) return null;
  return getCommutes(
    row.latitude ? Number(row.latitude) : undefined,
    row.longitude ? Number(row.longitude) : undefined,
    await getFamilySettings(),
  );
}

export async function getListingInsights(listingId: string, force = false) {
  const row = await getListingLocation(listingId);
  if (!row) return null;
  const settings = await getFamilySettings();
  return getNeighborhoodInsights({
    listingId,
    latitude: row.latitude ? Number(row.latitude) : undefined,
    longitude: row.longitude ? Number(row.longitude) : undefined,
    settings,
    force,
  });
}

async function getListingsPageByScope(
  scope: "region" | "all",
  filters: ListingFilters,
  onTiming?: ListingsTimingObserver,
): Promise<ListingsPage> {
  let phaseStart = performance.now();
  const measure = (phase: string) => {
    if (!onTiming) return;
    const now = performance.now();
    onTiming(phase, now - phaseStart);
    phaseStart = now;
  };
  const settings = await getFamilySettings();
  measure("settings");
  await commuteRouteCache.load();
  const minimumVisibleArea = settings.searchContract.minArea;
  const maximumVisiblePrice = settings.searchContract.maxPrice;
  return withDb(async (db) => {
    const scopePrice =
      filters.newWithinDays || filters.priceChangedWithinDays
        ? "l.price_amount"
        : EFFECTIVE_PRICE_SQL;
    const allFavorites =
      filters.shortlistedOnly && filters.includeArchivedFavorites && !filters.archivedOnly;
    const clauses = allFavorites
      ? []
      : [
          "1=1",
          filters.archivedOnly
            ? archiveStatusSql(filters.includeMergedActive)
            : "l.status = 'active'",
          "l.hidden_duplicate_of_id is null",
          filters.archivedOnly
            ? "1=1"
            : filters.hiddenOnly
              ? "coalesce(l.rooms, 0) = 2"
              : "coalesce(l.rooms, 0) <> 2",
          filters.archivedOnly
            ? `coalesce(${EFFECTIVE_PRICE_SQL}, 0) > 0`
            : `(${scopePrice} is null or ${scopePrice} <= ${maximumVisiblePrice})`,
          filters.archivedOnly
            ? "coalesce(l.area_sqm, 0) > 0"
            : `(l.area_sqm is null or l.area_sqm >= ${minimumVisibleArea})`,
        ];
    const values: Array<string | number | string[]> = [];
    let paramIndex = 1;

    if (scope === "region" && !filters.includeAllCities && !allFavorites) {
      clauses.push(`l.city = any($${paramIndex}::text[])`);
      values.push([filters.city || settings.searchContract.city]);
      paramIndex += 1;
    }

    if (filters.city) {
      clauses.push(`l.city = $${paramIndex}`);
      values.push(filters.city);
      paramIndex += 1;
    }

    const districts = filters.districts ?? (filters.district ? [filters.district] : []);
    if (districts.length) {
      const districtSql = effectiveDistrictSql();
      const districtClauses: string[] = [];
      if (districts.includes("__none__"))
        districtClauses.push(
          `(nullif(trim(coalesce(${districtSql}, '')), '') is null or lower(trim(${districtSql})) = 'bez dzielnicy')`,
        );
      const named = districts.filter((district) => district !== "__none__");
      if (named.length) {
        districtClauses.push(
          `lower(trim(coalesce(${districtSql}, ''))) = any($${paramIndex}::text[])`,
        );
        values.push(named.map((district) => district.trim().toLowerCase()));
        paramIndex += 1;
      }
      clauses.push(`(${districtClauses.join(" or ")})`);
    }

    if (filters.minPrice) {
      clauses.push(`${EFFECTIVE_PRICE_SQL} >= $${paramIndex}`);
      values.push(filters.minPrice);
      paramIndex += 1;
    }

    if (filters.maxPrice) {
      clauses.push(`${EFFECTIVE_PRICE_SQL} <= $${paramIndex}`);
      values.push(filters.maxPrice);
      paramIndex += 1;
    }

    if (filters.minArea) {
      clauses.push(`coalesce(l.area_sqm, 0) >= $${paramIndex}`);
      values.push(filters.minArea);
      paramIndex += 1;
    }

    if (filters.maxArea) {
      clauses.push(`coalesce(l.area_sqm, 0) <= $${paramIndex}`);
      values.push(filters.maxArea);
      paramIndex += 1;
    }

    if (filters.minYearBuilt) {
      clauses.push(`l.year_built is not null and l.year_built >= $${paramIndex}`);
      values.push(filters.minYearBuilt);
      paramIndex += 1;
    }

    if (filters.maxYearBuilt) {
      clauses.push(`l.year_built is not null and l.year_built <= $${paramIndex}`);
      values.push(filters.maxYearBuilt);
      paramIndex += 1;
    }

    if (filters.minPricePerSqm) {
      clauses.push(`coalesce(${EFFECTIVE_UNIT_PRICE_SQL}, 0) >= $${paramIndex}`);
      values.push(filters.minPricePerSqm);
      paramIndex += 1;
    }

    if (filters.maxPricePerSqm) {
      clauses.push(`coalesce(${EFFECTIVE_UNIT_PRICE_SQL}, 0) <= $${paramIndex}`);
      values.push(filters.maxPricePerSqm);
      paramIndex += 1;
    }

    if (filters.roomsMin) {
      clauses.push(`coalesce(l.rooms, 0) >= $${paramIndex}`);
      values.push(filters.roomsMin);
      paramIndex += 1;
    }

    if (filters.roomsMax) {
      clauses.push(`coalesce(l.rooms, 0) <= $${paramIndex}`);
      values.push(filters.roomsMax);
      paramIndex += 1;
    }

    if (filters.search) {
      const search = buildListingSearch(filters.search, paramIndex);
      if (search.clause) {
        const archivedSearch =
          filters.archivedOnly && filters.includeMergedActive
            ? ` or exists (${mergedArchiveMemberSql} and ${buildListingSearch(filters.search, paramIndex, "archived_member").clause})`
            : "";
        clauses.push(`(${search.clause}${archivedSearch})`);
      }
      values.push(...search.values);
      paramIndex += search.values.length;
    }

    if (filters.shortlistedOnly) {
      clauses.push("l.is_shortlisted = true");
    }

    if (filters.newWithinDays) {
      clauses.push(`l.first_seen_at >= now() - make_interval(days => $${paramIndex++}::int)`);
      values.push(filters.newWithinDays);
    }
    if (filters.priceChangedOnly || filters.priceChangedWithinDays) {
      const days = filters.priceChangedWithinDays ? `$${paramIndex++}::int` : undefined;
      const changes = changedListingsSql(
        `select l.id from listings l left join listing_manual_overrides lmo on lmo.listing_id=l.id
         where ${clauses.join(" and ")}`,
        days,
      );
      clauses.push(`l.id in (select listing_id from (${changes}) changed)`);
      if (filters.priceChangedWithinDays) values.push(filters.priceChangedWithinDays);
    }

    const totalResult = await db.query<{ total: string }>(
      `
        select count(*)::text as total
        from listings l
        left join listing_manual_overrides lmo on lmo.listing_id = l.id
        where ${clauses.join(" and ")}
      `,
      values,
    );

    measure("count-query-and-filters");
    const total = Number(totalResult.rows[0]?.total ?? "0");
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.max(1, Math.min(filters.pageSize ?? 30, 5000));
    const offset = (page - 1) * pageSize;
    const isDreamSort = filters.sort === "dream_desc";
    const orderBy = buildListingOrderBy(isDreamSort ? "newest" : filters.sort);
    const dbLimit = isDreamSort ? Math.max(total, 1) : pageSize;
    const dbOffset = isDreamSort ? 0 : offset;
    const pagedValues = [...values, dbLimit, dbOffset];

    const listingsResult = await db.query<ListingRow>(
      `
        select
          l.id,
          l.canonical_url,
          l.status,
          s.name as source_name,
          l.published_at::text,
          l.first_seen_at::text,
          l.title,
          l.description,
          l.city,
          l.district,
          l.neighborhood,
          l.address_text,
          l.latitude::text,
          l.longitude::text,
          l.source_contact_phone,
          l.price_amount::text,
          l.price_per_sqm::text,
          l.market_type,
          l.area_sqm::text,
          l.rooms::text,
          l.floor,
          l.total_floors,
          l.year_built,
          l.is_shortlisted,
          lv.id as viewing_id,
          lv.scheduled_at::text as viewing_scheduled_at,
          lv.status as viewing_status,
          lv.notes as viewing_notes,
          lmo.contact_status as manual_contact_status,
          lmo.decision_stage as manual_decision_stage,
          lmo.contact_name as manual_contact_name,
          lmo.contact_phone as manual_contact_phone,
          lmo.contact_role as manual_contact_role,
          lmo.negotiated_price_amount::text as manual_negotiated_price_amount,
          lmo.asking_price_override::text as manual_asking_price_override,
          lmo.notes as manual_notes,
          lmo.source_notes as manual_source_notes,
          lmo.last_contact_at::text as manual_last_contact_at,
          lmo.has_lift_override as manual_has_lift_override,
          lmo.has_garage_override as manual_has_garage_override,
          lmo.has_storage_override as manual_has_storage_override
          ,lmo.garage_cost_override::text as manual_garage_cost_override
          ,lmo.storage_cost_override::text as manual_storage_cost_override
          ,lmo.exposure_directions_override as manual_exposure_directions_override
          ,(select count(*) ${visibleRelistingCandidateSql})::text as potential_relisting_count
          ,lr.previous_listing_id::text as relisting_previous_listing_id
          ,lr.previous_price_amount::text as relisting_previous_price_amount
          ,lr.relisted_price_amount::text as relisting_relisted_price_amount
          ,ls.id as snapshot_id
          ,ls.row_version as snapshot_version
        from listings l
        join sources s on s.id = l.source_id
        left join listing_viewings lv on lv.listing_id = l.id
        left join listing_manual_overrides lmo on lmo.listing_id = l.id
        ${representativeRelistingJoin}
        left join lateral (
          select id, xmin::text as row_version
          from listing_snapshots
          where listing_id = l.id
          order by captured_at desc limit 1
        ) ls on true
        where ${clauses.join(" and ")}
        order by ${orderBy}
        limit $${paramIndex}
        offset $${paramIndex + 1}
      `,
      pagedValues,
    );

    measure("candidates-query");
    const payloads = await listingSnapshotCache.load(listingsResult.rows, async (ids) => {
      const result = await db.query<{
        id: string;
        version: string;
        payload: Record<string, unknown>;
      }>(
        `select id, xmin::text as version, ${listingSnapshotPayloadSql} as payload
         from listing_snapshots where id = any($1::uuid[])`,
        [ids],
      );
      return result.rows;
    });
    for (const row of listingsResult.rows) {
      if (row.snapshot_id) row.snapshot_payload_raw = payloads.get(row.snapshot_id);
    }
    measure("snapshot-payloads");
    const missingFees = listingsResult.rows.filter((r) =>
      needsPeerFee(r.description, r.snapshot_payload_raw),
    );
    const inherited = await linkedFees(
      db,
      missingFees.map((r) => r.id),
    );
    for (const r of missingFees) r.peerFee = inherited.get(r.id);
    // Score all candidates before pagination, but enrich only the visible page.
    // Photos do not influence the matching score; fetching them for every
    // candidate can exhaust the database pool on a larger local collection.
    let pageRows = listingsResult.rows.map(decodeListingRow);
    measure("decode-rows");
    // Price changes must be available before global scoring and pagination.
    const priceEventsResult = await db.query<PriceEventRow>(
      changedListingsSql("select unnest($1::uuid[]) id"),
      [pageRows.map((row) => row.id)],
    );
    const latestPriceEvents = new Map(priceEventsResult.rows.map((row) => [row.listing_id, row]));
    measure("price-events-query");
    const dreamScores = new Map<string, number>();
    commuteRouteCache.prepare(
      pageRows.map((row) => ({
        latitude: row.latitude == null ? undefined : Number(row.latitude),
        longitude: row.longitude == null ? undefined : Number(row.longitude),
      })),
      settings.workplaces,
    );
    if (isDreamSort) {
      await dreamScoreCache.load();
      const preferencesSignature = JSON.stringify([
        settings.dreamProfile,
        settings.workplaces,
        settings.financing,
        new Date().getFullYear(),
      ]);
      for (const row of pageRows) {
        dreamScores.set(
          row.id,
          getCachedDreamScore(row, settings, preferencesSignature, latestPriceEvents.get(row.id)),
        );
      }
      pageRows = [...pageRows]
        .sort(
          (left, right) =>
            dreamScores.get(right.id)! - dreamScores.get(left.id)! ||
            left.id.localeCompare(right.id),
        )
        .slice(offset, offset + pageSize);
      await dreamScoreCache.save();
    }
    measure("score-and-sort");
    const listingIds = pageRows.map((row) => row.id);
    const [relatedCounts, imagesByListingId] = await Promise.all([
      getRelatedCounts(listingIds),
      getListingImagesForListings(listingIds),
    ]);

    const aiAssessments = await getAiAssessments(pageRows.map((row) => row.id));
    measure("media-related-and-ai");
    const items = pageRows.map((row, index) => {
      const images = imagesByListingId.get(row.id) ?? [];
      const resolvedImages = images
        .map((image) => ({
          ...image,
          resolvedUrl:
            image.storageKey && image.localFilePath
              ? getMediaResponsePath(image.storageKey)
              : image.sourceUrl,
        }))
        .filter((image) => Boolean(image.resolvedUrl));
      const primaryImage = resolvedImages.find((image) => image.isPrimary) ?? resolvedImages[0];
      const thumbnailUrl = primaryImage?.resolvedUrl;
      const imageUrls = resolvedImages.map((image) => image.resolvedUrl);

      const item = mapListingSummary(
        row,
        latestPriceEvents.get(row.id),
        null,
        images.length,
        thumbnailUrl,
        imageUrls,
        undefined,
        relatedCounts.get(row.id) ?? 0,
        0,
      );
      const assessment = aiAssessments.get(row.id);
      item.scoringCommutes = commuteRouteCache.read(item, settings.workplaces);
      if (assessment) {
        const { score, coverage, confidence, evaluatedAt } = assessment;
        item.aiAssessment = { score, coverage, confidence, evaluatedAt };
      }
      return isDreamSort ? { ...item, dreamScore: dreamScores.get(row.id) } : item;
    });

    const rcnListings = items.map((item, index) => rcnListing(item, pageRows[index]));
    const statistics = await getRcnStatistics(db, rcnListings, undefined, filters.rcnScope);
    for (const item of items) item.rcnReference = statistics.get(item.id)?.reference;
    measure("page-summaries");
    return { total, items, commutesPending: commuteRouteCache.pending };
  });
}

async function getDashboardStats(): Promise<DashboardStat[]> {
  const settings = await getFamilySettings();
  const minimumVisibleArea = settings.searchContract.minArea;
  const maximumVisiblePrice = settings.searchContract.maxPrice;
  return withDb(async (db) => {
    const [
      activeListingsResult,
      newListingsResult,
      priceChangedListingsResult,
      averageWarsawPricePerSqmResult,
      baselineResults,
    ] = await Promise.all([
      db.query<{ count: string }>(
        `
          select count(*)::text as count
          from listings
          where status = 'active'
            and city = any($1::text[])
            and hidden_duplicate_of_id is null
            and coalesce(rooms, 0) <> 2
            and (price_amount is null or price_amount <= ${maximumVisiblePrice})
            and (area_sqm is null or area_sqm >= ${minimumVisibleArea})
        `,
        [[settings.searchContract.city]],
      ),
      db.query<DashboardPeriodCounts>(dashboardNewListingsSql, [
        settings.searchContract.city,
        maximumVisiblePrice,
        minimumVisibleArea,
      ]),
      db.query<{ days7: string; days30: string; days60: string }>(dashboardPriceChangesSql, [
        settings.searchContract.city,
        maximumVisiblePrice,
        minimumVisibleArea,
      ]),
      db.query<{ average: string | null }>(
        `
          select round(avg(price_amount / nullif(area_sqm, 0)))::text as average
          from listings
          where status = 'active'
            and lower(city) = 'warszawa'
            and hidden_duplicate_of_id is null
            and coalesce(rooms, 0) <> 2
            and price_amount > 0
            and price_amount <= ${maximumVisiblePrice}
            and area_sqm >= ${minimumVisibleArea}
        `,
      ),
      Promise.all(
        dashboardPeriods.map(async (days) => {
          const result = await db.query<DashboardBaseline>(dashboardBaselineSql, [
            settings.searchContract.city,
            maximumVisiblePrice,
            minimumVisibleArea,
            days,
          ]);
          return result.rows[0];
        }),
      ),
    ]);

    const currentActiveCount = Number(activeListingsResult.rows[0]?.count ?? 0);
    const currentAveragePricePerSqm = Number(averageWarsawPricePerSqmResult.rows[0]?.average ?? 0);
    const statsByPeriod = dashboardPeriods.map((days, index): DashboardStat[] => {
      const baseline = baselineResults[index];
      const activeTrend = baseline?.has_history
        ? formatPeriodDelta(currentActiveCount - Number(baseline.active_count ?? 0), "ofert", days)
        : `historia krótsza niż ${days} dni`;
      const averageTrend =
        baseline?.has_history && baseline.average !== null
          ? formatPeriodDelta(currentAveragePricePerSqm - Number(baseline.average), "zł/m²", days)
          : `brak porównania sprzed ${days} dni`;
      const key = `days${days}` as keyof DashboardPeriodCounts;
      return [
        {
          label: "Aktywne oferty",
          value: formatInteger(String(currentActiveCount)),
          description: `aktywne, niezdublowane oferty w zakresie poszukiwań, z porównaniem do stanu sprzed ${days} dni`,
          trend: activeTrend,
        },
        {
          label: `Nowe / ${days} dni`,
          listingWindow: "newWithinDays",
          value: formatInteger(newListingsResult.rows[0]?.[key] ?? "0"),
          description: `aktywne, niezdublowane oferty pierwszy raz znalezione w ostatnich ${days} dniach`,
        },
        {
          label: `Zmiany cen / ${days} dni`,
          listingWindow: "priceChangedWithinDays",
          value: formatInteger(priceChangedListingsResult.rows[0]?.[key] ?? "0"),
          description: `aktywne, niezdublowane oferty, których cena zmieniła się w ostatnich ${days} dniach`,
        },
        {
          label: "Średnia cena / m²",
          value: `${formatInteger(String(currentAveragePricePerSqm))} zł`,
          description: `aktywne, niezdublowane oferty z Warszawy, z porównaniem do stanu sprzed ${days} dni`,
          trend: averageTrend,
        },
      ];
    });
    return statsByPeriod[0].map((stat, index) => ({
      ...stat,
      periodValues: {
        7: statsByPeriod[0][index],
        30: statsByPeriod[1][index],
        60: statsByPeriod[2][index],
      },
    }));
  });
}

async function hydrateListingCoordinatesInPlace(
  db: Parameters<typeof withDb>[0] extends (db: infer T) => Promise<unknown> ? T : never,
  row: ListingRow,
) {
  if (row.latitude && row.longitude) {
    return;
  }

  const payloadCoordinates = extractCoordinatesFromPayload(row.snapshot_payload_raw ?? undefined);
  if (
    payloadCoordinates &&
    (row.city.toLowerCase() !== "warszawa" || isNearWarsaw(payloadCoordinates))
  ) {
    const pointDistrict =
      row.city.toLowerCase() === "warszawa"
        ? await findWarsawDistrictAtPoint(
            payloadCoordinates.latitude,
            payloadCoordinates.longitude,
            db,
          )
        : null;
    await db.query(
      `
        update listings
        set latitude = $2,
            longitude = $3,
            district = case when $4 is not null then $4 else district end,
            updated_at = now()
        where id = $1
      `,
      [row.id, payloadCoordinates.latitude, payloadCoordinates.longitude, pointDistrict],
    );

    row.latitude = String(payloadCoordinates.latitude);
    row.longitude = String(payloadCoordinates.longitude);
    if (pointDistrict) row.district = pointDistrict;
    return;
  }

  const {
    district: resolvedDistrict,
    neighborhood: resolvedNeighborhood,
    street: resolvedStreet,
    addressText: resolvedAddressText,
  } = resolveListingLocation(row);
  const geocoded = await geocodeListing({
    city: row.city,
    district: resolvedDistrict !== "Bez dzielnicy" ? resolvedDistrict : undefined,
    neighborhood: resolvedNeighborhood,
    street: resolvedStreet,
    addressText: resolvedAddressText,
  });

  if (!geocoded) {
    return;
  }

  const pointDistrict =
    row.city.toLowerCase() === "warszawa"
      ? await findWarsawDistrictAtPoint(geocoded.latitude, geocoded.longitude, db)
      : null;

  await db.query(
    `
      update listings
      set latitude = $2,
          longitude = $3,
          district = case when $4 is not null then $4 else district end,
          updated_at = now()
      where id = $1
    `,
    [row.id, geocoded.latitude, geocoded.longitude, pointDistrict],
  );

  row.latitude = String(geocoded.latitude);
  row.longitude = String(geocoded.longitude);
  if (pointDistrict) row.district = pointDistrict;
}

function extractCoordinatesFromPayload(snapshotPayload?: Record<string, unknown>) {
  if (!snapshotPayload) {
    return null;
  }

  const nextData = getRecordAtPath(snapshotPayload, ["nextData"]);
  const productNode = findProductNode(getRecordAtPath(snapshotPayload, ["jsonLd"]));
  const geoNode = getRecordAtPath(productNode, ["geo"]);
  const embeddedPoint = getRecordAtPath(
    nextData,
    ["props", "pageProps", "ad", "location", "coordinates"],
  );
  return (
    parseCoordinatePair(geoNode?.latitude, geoNode?.longitude) ??
    parseCoordinatePair(embeddedPoint?.latitude, embeddedPoint?.longitude) ??
    null
  );
}

function extractSourceContactPhoneFromPayload(snapshotPayload?: Record<string, unknown>) {
  if (!snapshotPayload) {
    return null;
  }

  const nextData = getRecordAtPath(snapshotPayload, ["nextData"]);
  const productNode = findProductNode(getRecordAtPath(snapshotPayload, ["jsonLd"]));
  const html = firstString(
    readString(snapshotPayload, "html"),
    readString(snapshotPayload, "primaryHtml"),
  );
  return firstString(
    extractTopContactPhoneFromHtml(html),
    extractSerializedAgentPhoneFromHtml(html),
    normalizePhone(readString(nextData, "props", "pageProps", "ad", "contact", "phone")),
    normalizePhone(readString(nextData, "props", "pageProps", "ad", "contact", "telephone")),
    normalizePhone(readString(nextData, "props", "pageProps", "ad", "advertiser", "phone")),
    normalizePhone(readString(nextData, "props", "pageProps", "ad", "advertiser", "telephone")),
    normalizePhone(readString(productNode, "telephone")),
    normalizePhone(readString(getRecordAtPath(productNode, ["seller"]), "telephone")),
    normalizePhone(
      readString(
        getRecordAtPath(getRecordAtPath(productNode, ["offers"]), ["seller"]),
        "telephone",
      ),
    ),
    extractPhoneFromHtml(html),
  );
}

function decodeListingRow(row: ListingRow): ListingRow {
  return {
    ...row,
    title: decodeListingText(row.title),
    description: row.description
      ? cleanPortalDescription(decodeListingText(row.description))
      : row.description,
    city: decodeListingText(row.city),
    district: row.district ? decodeListingText(row.district) : row.district,
    neighborhood: row.neighborhood ? decodeListingText(row.neighborhood) : row.neighborhood,
    address_text: row.address_text ? decodeListingText(row.address_text) : row.address_text,
  };
}

export async function getListingRcnStatistics(
  listingId: string,
  months: RcnPeriodMonths,
): Promise<RcnListingStatistics | null> {
  return withDb(async (db) => {
    const { rows } = await db.query<
      ListingLocationRow &
        Pick<
          ListingRow,
          | "id"
          | "market_type"
          | "area_sqm"
          | "price_amount"
          | "manual_asking_price_override"
          | "latitude"
          | "longitude"
        >
    >(
      `select l.id, l.city, l.district, l.neighborhood, l.address_text, l.title, l.description,
              l.canonical_url, l.market_type, l.area_sqm::text, l.price_amount::text,
              l.latitude::text, l.longitude::text,
              lmo.asking_price_override::text as manual_asking_price_override
       from listings l
       left join listing_manual_overrides lmo on lmo.listing_id=l.id
       where l.id=$1`,
      [listingId],
    );
    const row = rows[0];
    if (!row) return null;
    const { street } = resolveListingLocation(row);
    const listing = rcnListing(
      {
        id: row.id,
        city: row.city,
        street,
        latitude: row.latitude ? Number(row.latitude) : undefined,
        longitude: row.longitude ? Number(row.longitude) : undefined,
        coordinateAccuracy: inferCoordinateAccuracy(row, street),
      },
      row,
    );
    return (await getRcnStatistics(db, [listing], months)).get(listingId) ?? {};
  });
}

function rcnListing(
  item: Pick<
    ListingSummary,
    "id" | "city" | "street" | "latitude" | "longitude" | "coordinateAccuracy"
  >,
  row: Pick<
    ListingRow,
    "market_type" | "area_sqm" | "price_amount" | "manual_asking_price_override"
  >,
) {
  const personalPrice = Number(row.manual_asking_price_override);
  const advertised = Number(row.price_amount);
  return {
    id: item.id,
    city: item.city,
    street: item.street,
    latitude: item.latitude,
    longitude: item.longitude,
    coordinateAccuracy: item.coordinateAccuracy,
    areaSqm: Number(row.area_sqm),
    market: row.market_type,
    offerPrice: personalPrice > 0 ? personalPrice : advertised > 0 ? advertised : undefined,
  };
}

function mapListingSummary(
  row: ListingRow,
  latestEvent: PriceEventRow | undefined,
  _rcnBenchmark: null,
  imageCount: number,
  thumbnailUrl?: string,
  imageUrls: string[] = [],
  rankingScore?: number,
  relatedCount = 0,
  potentialDuplicateCount = 0,
): ListingSummary {
  const usesRelistingChange = latestEvent?.relisting;
  const contactStatus = parseListingContactStatus(row.manual_contact_status);
  const decisionStage = parseListingDecisionStage(row.manual_decision_stage);
  const description = row.description ?? "";
  const advertisedPriceAmount =
    apartmentPriceFromBundle(
      row.price_amount ? Number(row.price_amount) : undefined,
      description,
    ) ?? null;
  const personalPrice = Number(row.manual_asking_price_override);
  const priceSource = personalPrice > 0 ? ("negotiated" as const) : ("advertised" as const);
  const priceAmount = priceSource === "negotiated" ? personalPrice : advertisedPriceAmount;
  const areaSqm =
    areaWithoutSeparateStorage(
      row.area_sqm ? Number(row.area_sqm) : undefined,
      row.description ?? undefined,
    ) ?? 0;
  const pricePerSqm =
    priceAmount && areaSqm > 0
      ? priceAmount / areaSqm
      : row.price_per_sqm
        ? Number(row.price_per_sqm)
        : null;
  const priceChangePercent = getPriceChangePercent(latestEvent);
  const rcnDeltaLabel = "";
  const {
    district: resolvedDistrict,
    neighborhood: resolvedNeighborhood,
    street: resolvedStreet,
    addressText: resolvedAddressText,
  } = resolveListingLocation(row);
  const detectedCosts = extractAdditionalPurchaseCosts(
    description,
    advertisedPriceAmount ?? undefined,
  );
  const extractedFeatures = extractFeatures({
    description,
    addressText: resolvedAddressText,
    snapshotPayload: row.snapshot_payload_raw ?? undefined,
    purchaseCosts: detectedCosts,
  });
  const commercialInfo = inferCommercialInfo(
    [row.title, row.description].filter(Boolean).join(" "),
    row.snapshot_payload_raw ?? undefined,
  );
  const inferredBuildingDetails = inferBuildingDetails(row.description ?? "");
  const portalBuildingDetails = getSavedPortalBuildingFacts(row.snapshot_payload_raw);
  const manualBadges = buildManualBadges(row);
  if (row.status === "removed") {
    manualBadges.unshift("Archiwalna");
  }
  const manualSummary = buildManualSummary(row);
  const amenities = resolveListingAmenities(
    extractedFeatures,
    { lift: row.manual_has_lift_override, garage: row.manual_has_garage_override },
    row.description ?? "",
  );
  const hasOutdoorParking = extractedFeatures.some(
    (feature) => feature.key === "outdoor_parking" || feature.key === "estate_parking",
  );
  const detectedStorage = extractedFeatures.some((feature) => feature.key === "storage");
  // A correction made after calling the seller is more reliable than portal text.
  const hasGarage = amenities.garage === true;
  const hasStorage = row.manual_has_storage_override ?? detectedStorage;
  const access = readAmenityAccess(row.description ?? "");
  const hasLift = amenities.lift === true;
  const hasBalcony = extractedFeatures.some(
    (feature) => feature.key === "balcony" || feature.key === "terrace" || feature.key === "garden",
  );
  const hasAirConditioning = extractedFeatures.some(
    (feature) => feature.key === "air_conditioning",
  );
  const amenityBadges = buildAmenityBadges(extractedFeatures).filter(
    (badge) =>
      (row.manual_has_lift_override !== true || badge !== "Brak windy") &&
      (row.manual_has_garage_override !== true || badge !== "Brak miejsca postojowego"),
  );
  if (row.manual_has_garage_override === true && !amenityBadges.includes("Garaż"))
    amenityBadges.push("Garaż");
  if (row.manual_has_lift_override === false && !amenityBadges.includes("Brak windy"))
    amenityBadges.push("Brak windy");
  const hasGarageOverride = row.manual_garage_cost_override != null;
  const hasStorageOverride = row.manual_storage_cost_override != null;
  const garageCost = hasGarageOverride
    ? Number(row.manual_garage_cost_override)
    : detectedCosts.garage;
  const storageCost = hasStorageOverride
    ? Number(row.manual_storage_cost_override)
    : detectedCosts.storage;
  const bundle =
    hasGarageOverride || hasStorageOverride ? undefined : detectedCosts.garageAndStorage;
  const additionalPurchaseCosts =
    Object.keys(detectedCosts).length || hasGarageOverride || hasStorageOverride
      ? {
          garage: garageCost,
          optionalExtras: detectedCosts.optionalExtras,
          warnings: detectedCosts.warnings,
          parkingCount: hasGarageOverride ? undefined : detectedCosts.parkingCount,
          parkingUnitPrice: hasGarageOverride ? undefined : detectedCosts.parkingUnitPrice,
          storage: storageCost,
          garageAndStorage: bundle,
          garden: detectedCosts.garden,
          garageIncluded: hasGarageOverride ? garageCost === 0 : detectedCosts.garageIncluded,
          storageIncluded: hasStorageOverride ? storageCost === 0 : detectedCosts.storageIncluded,
          total: (bundle ?? (garageCost ?? 0) + (storageCost ?? 0)) + (detectedCosts.garden ?? 0),
        }
      : undefined;
  const previousRelistingPrice = row.relisting_previous_price_amount
    ? Number(row.relisting_previous_price_amount)
    : undefined;
  const relistedPrice = row.relisting_relisted_price_amount
    ? Number(row.relisting_relisted_price_amount)
    : undefined;
  const relisting = row.relisting_previous_listing_id
    ? {
        previousListingId: row.relisting_previous_listing_id,
        previousPriceAmount: previousRelistingPrice,
        relistedPriceAmount: relistedPrice,
        priceChange:
          previousRelistingPrice !== undefined && relistedPrice !== undefined
            ? relistedPrice > previousRelistingPrice
              ? ("higher" as const)
              : relistedPrice < previousRelistingPrice
                ? ("lower" as const)
                : ("same" as const)
            : ("same" as const),
      }
    : undefined;

  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    exposureDirectionsOverride: row.manual_exposure_directions_override ?? undefined,
    canonicalUrl: row.canonical_url,
    sourceLabel: row.source_name ?? undefined,
    isActive: row.status === "active",
    publishedAt: row.published_at ?? undefined,
    firstSeenAt: row.first_seen_at ?? undefined,
    city: row.city,
    district: resolvedDistrict,
    neighborhood: resolvedNeighborhood,
    street: resolvedStreet,
    addressText: resolvedAddressText,
    priceLabel: priceAmount ? formatCurrency(priceAmount) : "Brak ceny",
    priceSource,
    advertisedPriceLabel: advertisedPriceAmount ? formatCurrency(advertisedPriceAmount) : undefined,
    areaLabel: `${areaSqm.toFixed(2).replace(/(\.\d)0$/, "$1")} m2`,
    pricePerSqmLabel: pricePerSqm
      ? `${formatInteger(String(Math.round(pricePerSqm)))} PLN/m2`
      : undefined,
    roomsCount: row.rooms ? Number(row.rooms) : undefined,
    floor:
      portalBuildingDetails.floor ??
      (row.source_name === "Adresowo" ? inferredBuildingDetails.floor : undefined) ??
      parsePortalFloor(row.floor) ??
      inferredBuildingDetails.floor ??
      undefined,
    totalFloors:
      portalBuildingDetails.totalFloors ??
      row.total_floors ??
      inferredBuildingDetails.totalFloors ??
      undefined,
    yearBuilt: row.year_built ?? inferredBuildingDetails.yearBuilt ?? undefined,
    hasGarage,
    hasOutdoorParking,
    hasStorage,
    garageTenure: hasGarage ? access.garageTenure : undefined,
    storageTenure: hasStorage ? access.storageTenure : undefined,
    garageNearby: hasGarage && access.garageNearby,
    hasStreetParking: extractedFeatures.some((feature) => feature.key === "street_parking"),
    hasLift,
    hasBalcony,
    hasAirConditioning,
    amenityEvidence: {
      garage: amenities.garage,
      lift: amenities.lift,
      storage: row.manual_has_storage_override ?? (detectedStorage ? true : undefined),
      outdoorParking: hasOutdoorParking
        ? true
        : hasNoAssignedParking(row.description ?? "")
          ? false
          : undefined,
      balcony: hasBalcony
        ? true
        : /\b(?:bez|brak)\s+(?:balkonu|balkonow|tarasu)\b/.test(
              normalizePolish(row.description ?? ""),
            )
          ? false
          : undefined,
    },
    finishQuality: extractedFeatures.some(
      (feature) =>
        feature.key === "finish_quality" &&
        /do wykonczenia|dewelopersk|to_finish|to_completion/.test(normalizePolish(feature.value)),
    )
      ? "to_finish"
      : inferFinishQuality(row.description),
    maintenanceFeeLabel: row.peerFee
      ? `${row.peerFee.amount.toLocaleString("pl-PL")} PLN`
      : (
          extractedFeatures.find((f) => f.key === "fees" && f.source === "payload") ??
          extractedFeatures.find((f) => f.key === "fees")
        )?.value,
    maintenanceFeeSource: row.peerFee?.source,
    additionalPurchaseCosts,
    totalAcquisitionPrice:
      priceAmount && additionalPurchaseCosts
        ? priceAmount + additionalPurchaseCosts.total
        : undefined,
    totalAcquisitionPricePerSqm:
      priceAmount && additionalPurchaseCosts && Number.isFinite(areaSqm) && areaSqm > 0
        ? (priceAmount + additionalPurchaseCosts.total) / areaSqm
        : undefined,
    rcnDeltaLabel,
    priceChangePercent,
    relisting,
    potentialRelistingCount: Number(row.potential_relisting_count ?? 0),
    summary: usesRelistingChange
      ? `Ponownie wystawione z ${priceChangePercent < 0 ? "niższą" : "wyższą"} ceną względem poprzedniego ogłoszenia.${manualSummary ? ` ${manualSummary}.` : ""}`
      : buildListingSummary(row, latestEvent, imageCount, manualSummary),
    thumbnailUrl,
    imageCount,
    imageUrls,
    badges: buildListingBadges({
      commercialBadges: [
        ...transactionBadges(row.title, row.description),
        ...commercialInfo.badges,
      ],
      amenityBadges,
      manualBadges,
      relatedCount,
      potentialDuplicateCount,
      potentialRelistingCount: Number(row.potential_relisting_count ?? 0),
    }),
    latitude: row.latitude ? Number(row.latitude) : undefined,
    longitude: row.longitude ? Number(row.longitude) : undefined,
    coordinateAccuracy: inferCoordinateAccuracy(row, resolvedStreet),
    isShortlisted: row.is_shortlisted,
    contactStatus,
    decisionStage,
    rankingScore,
    relatedCount,
    potentialDuplicateCount,
    viewingScheduledAt: row.viewing_scheduled_at ?? undefined,
    viewingStatus: row.viewing_status ?? undefined,
  };
}

export function inferFinishQuality(description?: string | null): "ready" | "to_finish" | "unknown" {
  const normalized = normalizePolish(description ?? "");
  if (
    /\b(?:sprzedawan\w* w stanie deweloperskim|stan mieszkania:\s*deweloperski)\b/.test(normalized)
  )
    return "to_finish";
  if (
    /((?:opcj\w*|mozliwosc)\s+wykonczenia\s+pod\s+klucz|do (?:generalnego |kapitalnego )?remontu|do wykonczenia|stan deweloperski|niemal gotow\w* do odbioru|gotow\w* do odbioru)/.test(
      normalized,
    )
  ) {
    return "to_finish";
  }
  if (
    /(po remoncie|po generalnym remoncie|nie wymaga (?:remontu|odswiez\w*)|wysoki standard|wykonczon|gotowe do zamieszkania|premium|najwyzszej klasy material\w*|(?:za)?projekt\w* przez (?:renomowan\w* )?architekt)/.test(
      normalized,
    )
  ) {
    return "ready";
  }
  return "unknown";
}

export function resolveListingAmenities(
  features: ListingFeature[],
  manual: { lift?: boolean | null; garage?: boolean | null } = {},
  description = "",
) {
  const has = (key: string) => features.some((feature) => feature.key === key);
  const portalGarage = features.some(
    (feature) => feature.key === "garage" && feature.source === "payload",
  );
  const noGarage = /\b(?:bez|brak|nie\s+ma|nie\s+posiada)\s+garazu\b/.test(
    normalizePolish(description),
  );
  return {
    lift: manual.lift ?? (has("no_lift") ? false : has("lift") ? true : undefined),
    garage:
      manual.garage ??
      (hasNoAssignedParking(description)
        ? false
        : portalGarage
          ? true
          : noGarage || has("no_garage")
            ? false
            : has("garage") || has("garage_price")
              ? true
              : undefined),
  };
}

function buildListingBadges(input: {
  commercialBadges: string[];
  amenityBadges: string[];
  manualBadges: string[];
  relatedCount: number;
  potentialDuplicateCount: number;
  potentialRelistingCount: number;
}) {
  const badges = [...input.commercialBadges, ...input.amenityBadges, ...input.manualBadges];
  if (input.potentialRelistingCount > 0)
    badges.push(`Potencjalnie w archiwum ${input.potentialRelistingCount}`);

  if (input.relatedCount > 0) {
    badges.push(`Powiązane ${input.relatedCount + 1} portale`);
  } else if (input.potentialDuplicateCount > 0) {
    badges.push(
      input.potentialDuplicateCount > 1
        ? `Potencjalne duplikaty ${input.potentialDuplicateCount}`
        : "Potencjalny duplikat",
    );
  }

  return badges;
}

export function buildAmenityBadges(features: ListingFeature[]) {
  const byKey = new Map(features.map((feature) => [feature.key, feature]));
  const badges: string[] = [];
  const garage = byKey.get("garage");
  const ownedParking = byKey.get("owned_parking");
  const estateParking = byKey.get("estate_parking");
  const outdoorParking = byKey.get("outdoor_parking");
  const noLift = byKey.get("no_lift");
  const developerStandard = byKey.get("developer_standard");
  if (garage)
    badges.push(
      garage.value === "rental"
        ? "Garaż — najem"
        : garage.value === "purchase_option"
          ? "Garaż — możliwość zakupu"
          : garage.value === "platform"
            ? "Miejsce na platformie"
            : Number(garage.value) > 1
              ? `${garage.value} miejsca w garażu`
              : "Garaż",
    );
  else if (ownedParking)
    badges.push(
      Number(ownedParking.value) > 1
        ? `${ownedParking.value} prywatne miejsca postojowe`
        : "Prywatne miejsce postojowe",
    );
  if (estateParking)
    badges.push(
      Number(estateParking.value) > 1
        ? `${estateParking.value} miejsca postojowe na osiedlu`
        : "Miejsce postojowe na terenie osiedla",
    );
  else if (outdoorParking)
    badges.push(
      Number(outdoorParking.value) > 1
        ? `${outdoorParking.value} naziemne miejsca postojowe`
        : "Naziemne miejsce postojowe",
    );
  if (!garage && !ownedParking && !estateParking && !outdoorParking)
    badges.push(
      features.some((feature) => feature.key === "no_assigned_parking")
        ? "Brak miejsca postojowego"
        : features.some((feature) => feature.key === "no_garage")
          ? "Brak garażu"
          : "Brak danych o parkingu",
    );
  if (noLift) badges.push("Brak windy");
  if (byKey.get("storage")?.value === "rental") badges.push("Komórka — najem");
  if (byKey.has("garage_nearby")) badges.push("Garaż w pobliżu");
  if (byKey.has("street_parking")) badges.push("Parking miejski / przy ulicy");
  if (developerStandard) badges.push("Stan deweloperski");
  return badges;
}

type ListingLocationRow = Pick<
  ListingRow,
  "city" | "district" | "neighborhood" | "title" | "description" | "address_text" | "canonical_url"
>;

function resolveListingLocation(row: ListingLocationRow) {
  const verified = resolveCataloguedWarsawListingAddress({ ...row, addressText: row.address_text });
  const district = verified?.district ?? resolveDistrict(row);
  const neighborhood = verified?.neighborhood ?? resolveNeighborhood(row, district);
  if (verified || (normalizePolish(row.city) === "warszawa" && hasWarsawStreetCatalog())) {
    const street = verified?.street;
    return {
      district,
      neighborhood,
      street,
      addressText: compactAddressText(
        street ?? neighborhood ?? (district === "Bez dzielnicy" ? undefined : district),
        row.city,
      ),
    };
  }
  const street = resolveStreet(row, { district, neighborhood });
  return {
    district,
    neighborhood,
    street,
    addressText: resolveAddressText(row, street, district, neighborhood),
  };
}

function resolveDistrict(row: ListingLocationRow) {
  const explicitDistrict = inferWarsawDistrictFromAddressDescription(row.description);
  if (explicitDistrict) return explicitDistrict;
  const districtFromTitle = inferWarsawDistrictFromLocationTitle(row.title);
  if (districtFromTitle) {
    return districtFromTitle;
  }

  if (row.district && row.district !== "Bez dzielnicy") {
    return row.district;
  }

  const haystack = normalizePolish(
    [row.neighborhood, row.address_text, row.description, row.title].filter(Boolean).join(" "),
  );
  const districtInflections: Array<[RegExp, string]> = [
    [/\b(?:praga|pradze|prage|pragi)\s*(?:polnoc|polnocy|polnocna)\b/i, "Praga-Północ"],
    [/\b(?:praga|pradze|prage|pragi)\s*(?:poludnie|poludniu|poludniowa)\b/i, "Praga-Południe"],
    [/\bmokotow(?:ie|u|em)?\b/i, "Mokotów"],
    [/\bwoli|wole\b/i, "Wola"],
    [/\bzoliborzu|zoliborza\b/i, "Żoliborz"],
    [/\bursynowie|ursynowa\b/i, "Ursynów"],
    [/\bsrodmiesciu|srodmiescia\b/i, "Śródmieście"],
  ];

  const districtAliases: Array<[string, string]> = [
    ["bemowo", "Bemowo"],
    ["bialoleka", "Białołęka"],
    ["bielany", "Bielany"],
    ["mokotow", "Mokotów"],
    ["ochota", "Ochota"],
    ["praga polnoc", "Praga-Północ"],
    ["praga poludnie", "Praga-Południe"],
    ["srodmiescie", "Śródmieście"],
    ["targowek", "Targówek"],
    ["ursus", "Ursus"],
    ["ursynow", "Ursynów"],
    ["wawer", "Wawer"],
    ["wesola", "Wesoła"],
    ["wilanow", "Wilanów"],
    ["wlochy", "Włochy"],
    ["wola", "Wola"],
    ["zoliborz", "Żoliborz"],
  ];

  for (const [needle, district] of districtAliases) {
    if (haystack.includes(needle)) {
      return district;
    }
  }

  for (const [pattern, district] of districtInflections) {
    if (pattern.test(haystack)) return district;
  }

  const neighborhoodToDistrict: Array<[string, string]> = [
    ["stara praga", "Praga-Północ"],
    ["nowa praga", "Praga-Północ"],
    ["szmulowizna", "Praga-Północ"],
    ["szmulowiźnie", "Praga-Północ"],
    ["pelcowizna", "Praga-Północ"],
    ["pelcowiźnie", "Praga-Północ"],
    ["goclaw", "Praga-Południe"],
    ["grochow", "Praga-Południe"],
    ["saska kepa", "Praga-Południe"],
    ["saskiej kepie", "Praga-Południe"],
    ["grochowie", "Praga-Południe"],
    ["kamionek", "Praga-Południe"],
    ["kamionku", "Praga-Południe"],
    ["kamionka", "Praga-Południe"],
    ["goclawiu", "Praga-Południe"],
    ["grochowie", "Praga-Południe"],
    ["saskiej kepie", "Praga-Południe"],
    ["sluzewiec", "Mokotów"],
    ["sluzew", "Mokotów"],
    ["sadyba", "Mokotów"],
    ["stegny", "Mokotów"],
    ["stary mokotow", "Mokotów"],
    ["wierzbno", "Mokotów"],
    ["wierzbnie", "Mokotów"],
    ["wygledow", "Mokotów"],
    ["siekierki", "Mokotów"],
    ["siekierkach", "Mokotów"],
    ["okecie", "Włochy"],
    ["chrzanow", "Bemowo"],
    ["chrzanowie", "Bemowo"],
    ["jelonki", "Bemowo"],
    ["jelonkach", "Bemowo"],
    ["gorce", "Bemowo"],
    ["gorczach", "Bemowo"],
    ["skorosze", "Ursus"],
    ["skoroszach", "Ursus"],
    ["niedzwiadek", "Ursus"],
    ["stara milosna", "Wesoła"],
    ["miasteczko wilanow", "Wilanów"],
    ["miasteczku wilanow", "Wilanów"],
    ["powsin", "Wilanów"],
    ["powsinie", "Wilanów"],
    ["zawady", "Wilanów"],
    ["kabaty", "Ursynów"],
    ["natolin", "Ursynów"],
    ["natolinie", "Ursynów"],
    ["kabat", "Ursynów"],
    ["starym mokotowie", "Mokotów"],
    ["sluzewcu", "Mokotów"],
    ["powislu", "Śródmieście"],
    ["muranowie", "Śródmieście"],
    ["odolnach", "Wola"],
    ["imielin", "Ursynów"],
    ["imielinie", "Ursynów"],
    ["stoklosy", "Ursynów"],
    ["stoklosach", "Ursynów"],
    ["sady zoliborskie", "Żoliborz"],
    ["marymont", "Żoliborz"],
    ["marymoncie", "Żoliborz"],
    ["stare bielany", "Bielany"],
    ["starych bielanach", "Bielany"],
    ["mlociny", "Bielany"],
    ["mlocinach", "Bielany"],
    ["powisle", "Śródmieście"],
    ["muranow", "Śródmieście"],
    ["stare miasto", "Śródmieście"],
    ["mirow", "Wola"],
    ["mirowie", "Wola"],
    ["ulrychow", "Wola"],
    ["ulrychowie", "Wola"],
    ["odolany", "Wola"],
    ["odolanach", "Wola"],
    ["czyste", "Wola"],
  ];

  for (const [needle, district] of neighborhoodToDistrict) {
    if (haystack.includes(needle)) {
      return district;
    }
  }

  const streetToDistrict: Array<[RegExp, string]> = [
    [/\bpanienska\b/i, "Praga-Północ"],
    [/\btowarowa\b/i, "Wola"],
    [/\bpostepu\b/i, "Mokotów"],
  ];

  for (const [pattern, district] of streetToDistrict) {
    if (pattern.test(haystack)) {
      return district;
    }
  }

  return "Bez dzielnicy";
}

function resolveNeighborhood(row: ListingLocationRow, district = resolveDistrict(row)) {
  const cleaned = cleanLocationText(row.neighborhood);
  if (row.city.toLowerCase() !== "warszawa")
    return !cleaned || cleaned === district ? undefined : cleaned;

  const neighborhood =
    canonicalWarsawNeighborhood(cleaned, district) ??
    inferWarsawNeighborhood(
      [row.title, row.description, row.address_text].filter(Boolean).join(" "),
      district,
    );
  return neighborhood && normalizePolish(neighborhood) !== normalizePolish(district)
    ? neighborhood
    : undefined;
}

function resolveStreet(
  row: ListingLocationRow,
  location: { district: string; neighborhood?: string },
) {
  const { district, neighborhood } = location;
  if (row.city.toLowerCase() === "warszawa") {
    const canonicalAddress = normalizeWarsawStreetAddress(row.address_text);
    const namedStreet = canonicalAddress?.replace(/\s+\d.*$/, "");
    if (canonicalAddress && namedStreet && explicitlyNamesStreet(row.description, namedStreet))
      return canonicalAddress;
    if (namedStreet) {
      for (const match of (row.description ?? "").matchAll(
        /\bul\.\s*([A-ZŁŚŻŹĆÓĘĄŃ][\p{L}-]+)\s+\d/gu,
      )) {
        const candidate = normalizeWarsawStreetCandidate(match[1]);
        if (
          candidate &&
          candidate.length >= 5 &&
          namedStreet.length === candidate.length + 1 &&
          [...namedStreet].some(
            (_, i) => namedStreet.slice(0, i) + namedStreet.slice(i + 1) === candidate,
          )
        )
          return candidate;
      }
    }
    if (!canonicalAddress && neighborhood && explicitlyNamesStreet(row.description, neighborhood))
      return neighborhood;
    if (
      canonicalAddress &&
      !isWarsawNeighborhoodLabel(canonicalAddress, district) &&
      !sameStreetOrLocation(canonicalAddress, neighborhood)
    )
      return canonicalAddress;
  }
  const fromAddress = cleanLocationText(
    extractStreet(row.address_text ?? undefined, row.description ?? undefined),
  );
  if (fromAddress) {
    if (row.city.toLowerCase() !== "warszawa") return fromAddress;
    const normalizedStreet = normalizeWarsawStreetCandidate(fromAddress);
    if (
      normalizedStreet &&
      !isWarsawNeighborhoodLabel(normalizedStreet, district) &&
      !sameStreetOrLocation(normalizedStreet, neighborhood)
    )
      return normalizedStreet;
  }

  const fallback =
    extractStreetFromLocationTitle(row.title, district, row.city) ??
    extractStreetFromUrl(row.canonical_url, district);
  if (
    row.city === "Warszawa" &&
    (!fallback ||
      isWarsawNeighborhoodLabel(fallback, district) ||
      sameStreetOrLocation(fallback, neighborhood))
  ) {
    const match = row.description?.match(
      /\b(?:budynku|mieszkanie|nieruchomość|położon[eyąa]|zlokalizowan[eyąa]|znajduje się)[^.!?;\n]{0,55}?\bprzy\s+(?:ulicy|ul\.|al\.)\s+([A-ZŁŚŻŹĆÓĘĄŃ][\p{L}-]+(?:\s+[A-ZŁŚŻŹĆÓĘĄŃ][\p{L}-]+){0,2})/u,
    );
    if (match) {
      const street = normalizeWarsawStreetCandidate(match[1]);
      if (street) return street;
    }
  }
  return isWarsawNeighborhoodLabel(fallback, district) ||
    sameStreetOrLocation(fallback, neighborhood)
    ? undefined
    : fallback;
}

function explicitlyNamesStreet(description: string | null | undefined, street: string) {
  const text = normalizePolish(description ?? "");
  const name = normalizePolish(street);
  return [...text.matchAll(/\b(?:ul\.|ulicy|ulica)\s+([\p{L}\d -]+)/gu)].some(
    (match) => match[1] === name || match[1].startsWith(name + " "),
  );
}

function resolveAddressText(
  row: ListingLocationRow,
  street?: string,
  district?: string,
  neighborhood?: string,
) {
  if (row.city.toLowerCase() === "warszawa") {
    const canonicalAddress = normalizeWarsawStreetAddress(row.address_text);
    if (
      street &&
      canonicalAddress &&
      street !== canonicalAddress &&
      explicitlyNamesStreet(row.description, street)
    )
      return compactAddressText(street, row.city);
    if (canonicalAddress && !sameStreetOrLocation(canonicalAddress, neighborhood))
      return compactAddressText(canonicalAddress, row.city);
  }
  const existingAddress = cleanAddressText(row.address_text);
  if (
    existingAddress &&
    (!street || normalizePolish(existingAddress).includes(normalizePolish(street)))
  ) {
    return existingAddress;
  }

  if (existingAddress && street) {
    return compactAddressText(
      street,
      existingAddress,
      normalizePolish(existingAddress).includes(normalizePolish(row.city)) ? undefined : row.city,
    );
  }

  return compactAddressText(
    street,
    neighborhood && neighborhood !== district
      ? neighborhood
      : district && district !== "Bez dzielnicy"
        ? district
        : undefined,
    row.city,
  );
}

function cleanAddressText(value?: string | null) {
  if (!value || isGenericLocationLabel(value) || isNonAddressPhrase(value.split(",", 1)[0])) {
    return undefined;
  }

  const cleanedParts = value
    .split(",")
    .map((part) => cleanLocationText(part))
    .filter((part): part is string => Boolean(part));

  return cleanedParts.length > 0 ? cleanedParts.join(", ") : undefined;
}

function cleanLocationText(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  if (!trimmed || isGenericLocationLabel(trimmed) || isNonAddressPhrase(trimmed)) {
    return undefined;
  }

  return trimmed;
}

function isGenericLocationLabel(value?: string | null) {
  if (!value) {
    return false;
  }

  const normalized = normalizePolish(value);
  return [
    "mieszkania na sprzedaz",
    "mieszkanie na sprzedaz",
    "nieruchomosci",
    "ogloszenia",
    "gratka pl",
    "sprzedaz",
    "mieszkania",
  ].some((generic) => normalized === generic || normalized.includes(generic));
}

function extractStreetFromUrl(url: string, district: string) {
  const match = url.match(/\/nieruchomosci\/([^/?#]+)\/ob\//i);
  const slug = match?.[1];
  if (!slug) {
    return undefined;
  }

  const ignored = new Set([
    "mieszkanie",
    "mieszkania",
    "warszawa",
    ...normalizePolish(district).split(" "),
  ]);
  const words = slug.split("-").filter((word) => word && !ignored.has(word));

  if (words.length === 0) {
    return undefined;
  }

  return titleCasePolish(words.join(" "));
}

function compactAddressText(...parts: Array<string | null | undefined>) {
  const filtered = parts
    .map((part) => cleanLocationText(part))
    .filter((part): part is string => Boolean(part));
  return filtered.length > 0 ? filtered.join(", ") : undefined;
}

function titleCasePolish(value: string) {
  return value
    .split(" ")
    .map((word) => (word ? `${word[0].toLocaleUpperCase("pl-PL")}${word.slice(1)}` : word))
    .join(" ");
}

function inferCoordinateAccuracy(
  row: Pick<ListingRow, "city" | "latitude" | "longitude">,
  street?: string,
): "exact" | "approximate" | undefined {
  if (!row.latitude || !row.longitude) {
    return undefined;
  }

  const latitude = Number(row.latitude);
  const longitude = Number(row.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return undefined;
  }

  const streetLevel =
    normalizePolish(row.city) === "warszawa" &&
    (!street || !splitStreetAndBuilding(street)?.building);
  return streetLevel || isKnownApproximateWarsawPoint(latitude, longitude)
    ? "approximate"
    : "exact";
}

function isKnownApproximateWarsawPoint(latitude: number, longitude: number) {
  const points = [
    [52.1719, 20.9989],
    [52.1749, 20.9993],
    [52.2382, 20.9134],
    [52.3202, 21.0106],
    [52.2921, 20.9347],
    [52.1937, 21.034],
    [52.2122, 20.9727],
    [52.2601, 21.0292],
    [52.238, 21.0838],
    [52.2319, 21.0067],
    [52.2751, 21.0587],
    [52.1952, 20.8842],
    [52.141, 21.0323],
    [52.2084, 21.1604],
    [52.254, 21.2241],
    [52.1637, 21.0876],
    [52.1862, 20.9489],
    [52.2326, 20.9521],
    [52.268, 20.9864],
  ];

  return points.some(
    ([pointLatitude, pointLongitude]) =>
      Math.abs(latitude - pointLatitude) < 0.00001 &&
      Math.abs(longitude - pointLongitude) < 0.00001,
  );
}

function buildListingSummary(
  row: ListingRow,
  latestEvent: PriceEventRow | undefined,
  imageCount: number,
  manualSummary?: string,
) {
  const imageFragment =
    imageCount > 0 ? ` Zapisane zdjęcia: ${imageCount}.` : " Zdjęcia nie zostały jeszcze pobrane.";
  const manualFragment = manualSummary ? ` ${manualSummary}.` : "";

  if (row.status === "removed") {
    return `Oferta archiwalna. Ogłoszenie jest oznaczone jako nieaktualne.${imageFragment}${manualFragment}`;
  }

  if (!latestEvent) {
    return `Nowa oferta. Liczba pokoi: ${row.rooms ?? "brak danych"}. Brak jeszcze historii zmian.${imageFragment}${manualFragment}`;
  }

  if (latestEvent.event_type === "price_drop") {
    return `Wykryto spadek ceny. Ostatnia zmiana oferty została zapisana w historii.${imageFragment}${manualFragment}`;
  }

  if (latestEvent.event_type === "price_increase") {
    return `Cena wzrosła od poprzedniego sprawdzenia.${imageFragment}${manualFragment}`;
  }

  return `Oferta aktywna i monitorowana. Szczegóły ostatniego sprawdzenia znajdziesz w historii.${imageFragment}${manualFragment}`;
}

function buildManualBadges(row: ListingRow) {
  const badges: string[] = [];
  const contactStatus = parseListingContactStatus(row.manual_contact_status);
  const decisionStage = parseListingDecisionStage(row.manual_decision_stage);
  const askingOverride = row.manual_asking_price_override
    ? Number(row.manual_asking_price_override)
    : undefined;
  const negotiated = row.manual_negotiated_price_amount
    ? Number(row.manual_negotiated_price_amount)
    : undefined;

  if (decisionStage) {
    badges.push(decisionStageLabel(decisionStage));
  }

  if (contactStatus) {
    badges.push(contactStatusLabel(contactStatus));
  }

  if (askingOverride) {
    badges.push(`Po rozmowie ${formatCurrency(askingOverride)}`);
  }

  if (negotiated) {
    badges.push(`Do utargu ${formatCurrency(negotiated)}`);
  }

  return badges;
}

function buildManualSummary(row: ListingRow) {
  const parts: string[] = [];
  const decisionStage = parseListingDecisionStage(row.manual_decision_stage);
  const contactStatus = parseListingContactStatus(row.manual_contact_status);
  const contactName = row.manual_contact_name ?? undefined;
  const negotiated = row.manual_negotiated_price_amount
    ? Number(row.manual_negotiated_price_amount)
    : undefined;

  if (decisionStage) {
    parts.push(`etap: ${decisionStageLabel(decisionStage)}`);
  }

  if (contactStatus) {
    parts.push(contactStatusLabel(contactStatus));
  }

  if (contactName) {
    parts.push(`kontakt: ${contactName}`);
  }

  if (negotiated) {
    parts.push(`cel negocjacji ${formatCurrency(negotiated)}`);
  }

  return parts.join(", ");
}

function contactStatusLabel(status: ListingContactStatus) {
  return (
    {
      new: "Nowa",
      contacted: "Po kontakcie",
      negotiating: "W negocjacji",
      viewing_scheduled: "Ogladanie umowione",
      rejected: "Odrzucone",
      closed: "Zamkniete",
    } satisfies Record<ListingContactStatus, string>
  )[status];
}

function decisionStageLabel(stage: ListingDecisionStage) {
  return (
    {
      new: "Nowa oferta",
      to_call: "Do telefonu",
      after_call: "Po rozmowie",
      to_viewing: "Do oglądania",
      after_viewing: "Po oglądaniu",
      to_offer: "Do oferty",
      rejected: "Odrzucona",
      bought: "Kupiona",
    } satisfies Record<ListingDecisionStage, string>
  )[stage];
}

export function extractFeatures(input: {
  description: string;
  addressText?: string;
  snapshotPayload?: Record<string, unknown>;
  purchaseCosts?: PurchaseCosts;
}): ListingFeature[] {
  const features: ListingFeature[] = [];
  const descriptionNormalized = normalizePolish(input.description);
  const hasExistingFeature = (pattern: RegExp) =>
    [...descriptionNormalized.matchAll(new RegExp(pattern.source, "g"))].some(
      (match) =>
        getDescriptionMentionStatus(descriptionNormalized, match.index!, match[0].length) ===
        "present",
    );
  // Structured portal details are authoritative; use the description only when
  // the portal did not provide an explicit lift value.
  const explicitlyWithoutLift =
    /\b(?:bez|brak|nie\s+ma|nie\s+posiada)\s+(?:windy|windzie|dzwigu)\b/.test(
      descriptionNormalized,
    );
  const payloadFeatures = extractFeaturesFromPayload(input.snapshotPayload);
  const structuredWithoutLift = payloadFeatures.some((feature) => feature.key === "no_lift");
  const structuredWithLift = payloadFeatures.some((feature) => feature.key === "lift");
  const parsedCosts = input.purchaseCosts ?? extractAdditionalPurchaseCosts(input.description);
  const parkingCost =
    parsedCosts.garage === undefined
      ? null
      : `${wholeNumberFormatter.format(parsedCosts.garage)} PLN`;
  const garagePrice = /garaz|podziemn/.test(descriptionNormalized) ? parkingCost : null;
  const parkingPrice = garagePrice ? null : parkingCost;
  const monthlyFeeAmount = readMonthlyFee(undefined, input.description);
  const maintenanceFee =
    monthlyFeeAmount === null ? null : `${wholeNumberFormatter.format(monthlyFeeAmount)} PLN`;
  const street = extractStreet(input.addressText, input.description);
  const amenities = inferAmenities(input.description);
  const developerStandardMatches = [
    ...descriptionNormalized.matchAll(
      /\b(?:(?:opcj\w*|mozliwosc)\s+wykonczenia\s+pod\s+klucz|stan(?:ie|u|em)?\s+dewelopersk\w*|dewelopersk\w*\s+stan\w*|surowy\s+dewelop\w*|bezposrednio\s+od\s+deweloper\w*|(?:lokal|mieszkanie|apartament)\s+(?:jest\s+)?gotow\w*\s+do\s+wykonczenia)\b/g,
    ),
  ];
  const hasDeveloperStandard = developerStandardMatches.some((match) => {
    const index = match.index ?? 0;
    const before = descriptionNormalized.slice(Math.max(0, index - 32), index);
    const context = descriptionNormalized.slice(Math.max(0, index - 100), index + 700);
    const describesPastDeveloperStage =
      /doprowadz\w*\s+do\s+stanu?\s+dewelopersk\w*/.test(context) &&
      /(?:kompleksowo\s+(?:wy)?remont\w*|mozna\s+zamieszkac\s+od\s+razu|gotow\w*\s+do\s+(?:zamieszkania|wprowadzenia))/.test(
        context,
      );
    if (describesPastDeveloperStage) return false;
    return !/\b(?:nie\s+jest|nie\s+bedzie|nie)\s+(?:w\s+)?$/.test(before);
  });

  if (street) {
    features.push({ key: "street", label: "Ulica", value: street, source: "derived" });
  }

  if (garagePrice) {
    features.push({
      key: "garage_price",
      label: "Cena garażu",
      value: garagePrice,
      source: "description",
    });
  }

  if (parkingPrice) {
    features.push({
      key: "parking_price",
      label: "Cena miejsca parkingowego",
      value: parkingPrice,
      source: "description",
    });
  }

  if (maintenanceFee) {
    features.push({
      key: "fees",
      label: "Czynsz / opłaty",
      value: maintenanceFee,
      source: "description",
    });
  }

  if (amenities.garage) {
    features.push({
      key: "garage",
      label: "Garaż",
      value: String(amenities.garageCount ?? amenities.garage),
      source: "description",
    });
  } else if (amenities.ownedParkingCount) {
    features.push({
      key: "owned_parking",
      label: "Prywatne miejsce postojowe",
      value: String(amenities.ownedParkingCount),
      source: "description",
    });
  }

  if (amenities.estateParking) {
    features.push({
      key: "estate_parking",
      label: "Miejsce postojowe na terenie osiedla",
      value: String(amenities.parkingCount ?? "tak"),
      source: "description",
    });
  } else if (amenities.outdoorParking) {
    features.push({
      key: "outdoor_parking",
      label: "Naziemne miejsce postojowe",
      value: String(amenities.parkingCount ?? "tak"),
      source: "description",
    });
  }

  if (amenities.storage) {
    features.push({
      key: "storage",
      label: amenities.storage === "basement" ? "Piwnica" : "Komórka lokatorska",
      value: amenities.storage,
      source: "description",
    });
  }

  if (
    hasExistingFeature(/\b(?:ogrzewan\w*\s+pod(?:l|ł)ogow\w*|pod(?:l|ł)ogow\w*\s+ogrzewan\w*)\b/)
  ) {
    features.push({
      key: "underfloor_heating",
      label: "Ogrzewanie podłogowe",
      value: "tak",
      source: "description",
    });
  }

  if (
    hasExistingFeature(
      /\b(?:(?:(?:za)?projekt\w*|zaaranz\w*|urzadz\w*)\s+przez\s+(?:renomowan\w*\s+)?architekt\w*|architekt\w*\s+(?:zaprojektow\w*|projektow\w*|zaaranz\w*))\b/,
    )
  ) {
    features.push({
      key: "architect_designed",
      label: "Projekt architekta",
      value: "tak",
      source: "description",
    });
  }

  if (amenities.balcony)
    features.push({
      key: "balcony",
      label: "Balkon / loggia",
      value: String(amenities.balconyCount ?? "tak"),
      source: "description",
    });
  if (amenities.terrace)
    features.push({ key: "terrace", label: "Taras", value: "tak", source: "description" });
  if (amenities.garden)
    features.push({ key: "garden", label: "Ogródek", value: "tak", source: "description" });
  if (amenities.woodenFloor)
    features.push({
      key: "wooden_floor",
      label: "Drewniane podłogi",
      value: "tak",
      source: "description",
    });
  if (amenities.airConditioning)
    features.push({
      key: "air_conditioning",
      label: "Klimatyzacja",
      value: "tak",
      source: "description",
    });
  if (hasDeveloperStandard)
    features.push({
      key: "developer_standard",
      label: "Stan deweloperski",
      value: "tak",
      source: "description",
    });

  const liftMentions = [
    ...descriptionNormalized.matchAll(/\b(?:wind(?:a|y|zie|e|ami)|dzwig\w*)\b/g),
  ];
  const hasExistingLift = liftMentions.some(
    (match) =>
      getDescriptionMentionStatus(descriptionNormalized, match.index!, match[0].length) ===
      "present",
  );
  const hasAbsentLift =
    explicitlyWithoutLift ||
    liftMentions.some(
      (match) =>
        getDescriptionMentionStatus(descriptionNormalized, match.index!, match[0].length) ===
        "absent",
    );
  if (!structuredWithoutLift && hasExistingLift) {
    features.push({ key: "lift", label: "Winda", value: "tak", source: "description" });
  }
  if (hasAbsentLift && !structuredWithLift && !hasExistingLift) {
    features.push({ key: "no_lift", label: "Brak windy", value: "tak", source: "description" });
  }

  const withoutLift =
    structuredWithoutLift || (hasAbsentLift && !structuredWithLift && !hasExistingLift);
  const withoutParking = hasNoAssignedParking(input.description);
  const access = readAmenityAccess(input.description);
  if (!withoutParking && access.garageTenure && /garaz|podziemn/.test(descriptionNormalized)) {
    for (let i = features.length - 1; i >= 0; i--)
      if (features[i].key === "garage") features.splice(i, 1);
    features.push({
      key: "garage",
      label: "Garaż",
      value: access.garageTenure,
      source: "description",
    });
    if (access.garageNearby)
      features.push({
        key: "garage_nearby",
        label: "Położenie garażu",
        value: "W pobliżu, poza budynkiem mieszkania",
        source: "description",
      });
  }
  if (access.storageTenure) {
    for (let i = features.length - 1; i >= 0; i--)
      if (features[i].key === "storage") features.splice(i, 1);
    features.push({
      key: "storage",
      label: "Komórka / piwnica",
      value: "rental",
      source: "description",
    });
  }
  const withoutGarage =
    !payloadFeatures.some((feature) => feature.key === "garage") &&
    ((hasStreetParking(input.description) &&
      !features.some((feature) => feature.key === "garage" || feature.key === "garage_price")) ||
      /\b(?:bez|brak|nie\s+(?:ma|posiada))\s+garazu\b|\bgaraz\w*\s*[:—–-]\s*(?:brak|nie)\b/.test(
        descriptionNormalized,
      ));
  if (hasStreetParking(input.description))
    features.push({
      key: "street_parking",
      label: "Parkowanie",
      value: "Parking miejski / przy ulicy",
      source: "description",
    });
  if (withoutParking || withoutGarage)
    features.push({
      key: "no_garage",
      label: "Brak garażu",
      value: "tak",
      source: "description",
    });
  if (withoutParking)
    features.push({
      key: "no_assigned_parking",
      label: "Brak miejsca postojowego",
      value: "tak",
      source: "description",
    });
  return dedupeFeatures(
    [
      ...payloadFeatures.filter((feature) => !(access.garageTenure && feature.key === "garage")),
      ...features,
    ].filter(
      (feature) =>
        (!withoutGarage || !["garage", "garage_price"].includes(feature.key)) &&
        (!withoutParking ||
          ![
            "garage",
            "garage_price",
            "parking_price",
            "owned_parking",
            "estate_parking",
            "outdoor_parking",
          ].includes(feature.key)) &&
        (withoutLift
          ? feature.key !== "lift"
          : structuredWithLift
            ? feature.key !== "no_lift"
            : true),
    ),
  );
}

function inferAmenities(description: string) {
  const text = normalizePolish(description).replace(
    /\bzlot\w*\s+taras\w*|\bogrodk\w*\s+dzialkow\w*|\btaras\s+dostepny\s+dla\s+mieszkancow\b/g,
    " ",
  );
  const garagePattern =
    /\b(?:gara(?:z|ż)\w*|miejsc(?:e|a|u|em|ach|ami)?\s+(?:postojow\w*|parkingow\w*|gara(?:z|ż)ow\w*)|miejsc(?:e|a|u|em|ach|ami)?\s+w\s+parking\w*\s+podziemn\w*|stanowisk(?:o|a|u|iem|ach|ami)\s+(?:postojow\w*|parkingow\w*|gara(?:z|ż)ow\w*))\b/g;
  const storagePattern =
    /\b(?:piwnic(?:a|y|e|ach|ami)?|komork(?:a|i|e|ach|ami)?(?:\s+lokatorsk(?:a|iej|e|ich)?)?|schowek|box\s+lokatorski)\b/g;
  const estateParkingPattern =
    /\b(?:\d+\s+)?miejsc(?:e|a|u|em|ach|ami)?\s+(?:postojow\w*|parkingow\w*)\s+(?:dla\s+mieszkanc\w*\s+)?(?:na|w)\s+terenie\s+(?:osiedl\w*|posesj\w*)/g;
  const outdoorParkingPattern =
    /\b(?:(?:(?:\d+|jedn\w*|dw\w*|trzy|cztery)\s+)?(?:naziemn\w*|zewnetrzn\w*)\s+miejsc(?:e|a|u|em|ach|ami)?\s+(?:postojow\w*|parkingow\w*)|(?:(?:\d+|jedn\w*|dw\w*|trzy|cztery)\s+)?miejsc(?:e|a|u|em|ach|ami)?\s+(?:postojow\w*|parkingow\w*)\s+(?:naziemn\w*|zewnetrzn\w*|przed\s+budynk\w*|na\s+posesj\w*|na\s+podwork\w*))/g;
  const ownedParkingPattern =
    /\bprzynalez\w*[^.!?;]{0,90}?(?:\d+|jedn\w*|dw\w*|trzy|cztery)\s+prywatn\w*\s+miejsc(?:e|a|u|em|ach|ami)?\s+(?:postojow\w*|parkingow\w*)/g;
  const balconyPattern = /\b(?:balkon\w*|loggi\w*)\b/g;
  const terracePattern = /\btaras\w*\b/g;
  const gardenPattern =
    /\b(?:ogrod(?:ek|ka|kiem|ku|ki|kow|kach)|ogrodek|ogrodkiem|ogrodku|zielon\w*\s+taras\w*)\b/g;
  const woodenFloorPattern =
    /\b(?:drewnian\w*\s+(?:pod(?:l|ł)og\w*|parkiet\w*)|pod(?:l|ł)og\w*[^.!?;]{0,70}?(?:(?:egzotyczn\w*\s+)?drewn\w*|dab\w*\s+wedzon\w*)|egzotyczn\w*\s+drewn\w*(?:\s+merbau\w*)?|debow\w*\s+desk\w*|parkiet\w*|des(?:ka|ki|ce|ek)\s+pod(?:l|ł)ogow\w*)\b/g;
  const airConditioningPattern = /\b(?:klimatyzacj\w*|klimatyzowan\w*)\b/g;
  const isGuestOnly = (match: RegExpMatchArray) =>
    /\bdla\s+gosci\b/.test(
      (text
        .slice(0, match.index ?? 0)
        .split(/[.!?;\n]/)
        .at(-1) ?? "") +
        text
          .slice(match.index ?? 0, (match.index ?? 0) + match[0].length + 45)
          .split(/[.!?;\n]/)[0],
    );
  const isPublicParking = (match: RegExpMatchArray) => {
    const before =
      text
        .slice(0, match.index)
        .split(/[.!?;\n|]/)
        .at(-1) ?? "";
    const after = text.slice(match.index! + match[0].length).split(/[.!?;\n|]/)[0];
    const context = before + match[0] + after;
    return (
      hasStreetParking(context) &&
      !/\b(?:przynalez\w*|prywatn\w*|osiedl\w*|szlaban\w*|dokup\w*|odkup\w*)\b/.test(context)
    );
  };
  const garageMatches = [...text.matchAll(garagePattern)].filter(
    (match) => !isGuestOnly(match) && !isPublicParking(match),
  );
  const storageMatches = [...text.matchAll(storagePattern)];
  const estateParkingMatches = [...text.matchAll(estateParkingPattern)].filter(
    (match) => !isGuestOnly(match) && !isPublicParking(match),
  );
  const outdoorParkingMatches = [...text.matchAll(outdoorParkingPattern)].filter(
    (match) => !isGuestOnly(match) && !isPublicParking(match),
  );
  const ownedParkingMatches = [...text.matchAll(ownedParkingPattern)];
  const balconyMatches = [...text.matchAll(balconyPattern)];
  const terraceMatches = [...text.matchAll(terracePattern)];
  const gardenMatches = [...text.matchAll(gardenPattern)];
  const woodenFloorMatches = [...text.matchAll(woodenFloorPattern)];
  const airConditioningMatches = [...text.matchAll(airConditioningPattern)];
  const hasPositiveGarage = garageMatches.some(
    (match) => !isUnavailableAmenity(text, match.index ?? 0, match[0].length),
  );
  const hasStorage = storageMatches.some(
    (match) => !isUnavailableAmenity(text, match.index ?? 0, match[0].length),
  );
  const hasEstateParking = estateParkingMatches.some(
    (match) => !isUnavailableAmenity(text, match.index ?? 0, match[0].length),
  );
  const hasOutdoorParking = outdoorParkingMatches.some(
    (match) => !isUnavailableAmenity(text, match.index ?? 0, match[0].length),
  );
  const purchaseParking = garageMatches.filter(
    (match) =>
      !isUnavailableAmenity(text, match.index ?? 0, match[0].length) &&
      /\b(?:zakup|dokup)\w*\b/.test(text.slice(Math.max(0, (match.index ?? 0) - 85), match.index)),
  );
  const ownedParkingCount = inferMentionCount(text, [...ownedParkingMatches, ...purchaseParking]);
  const parkingCount = inferMentionCount(text, [
    ...estateParkingMatches,
    ...outdoorParkingMatches,
    ...garageMatches,
  ]);
  const balconyCount = inferMentionCount(text, balconyMatches);
  const storage = hasStorage
    ? storageMatches.some(
        (match) =>
          match[0].startsWith("piwnic") &&
          !isUnavailableAmenity(text, match.index ?? 0, match[0].length),
      )
      ? "basement"
      : "storage_unit"
    : undefined;
  const commonAmenities = {
    estateParking: hasEstateParking,
    storage,
    balcony: balconyMatches.some(
      (match) => !isUnavailableAmenity(text, match.index ?? 0, match[0].length),
    ),
    terrace: terraceMatches.some(
      (match) => !isUnavailableAmenity(text, match.index ?? 0, match[0].length),
    ),
    garden: gardenMatches.some(
      (match) => !isUnavailableAmenity(text, match.index ?? 0, match[0].length),
    ),
    woodenFloor: woodenFloorMatches.some((match) => {
      const prefix =
        text
          .slice(Math.max(0, (match.index ?? 0) - 60), match.index)
          .split(/[.!?;\n]/)
          .at(-1) ?? "";
      return (
        !isUnavailableAmenity(text, match.index ?? 0, match[0].length) &&
        !/imitacj\w*|imituj\w*|laminowan\w*|fornir\w*|fornirowan\w*|drewnopodobn\w*|winylow\w*/.test(
          match[0],
        ) &&
        !/\b(?:imitacj\w*|imituj\w*|planowan\w*)\b[^,]{0,60}$/.test(prefix)
      );
    }),
    airConditioning: airConditioningMatches.some(
      (match) =>
        !isUnavailableAmenity(text, match.index ?? 0, match[0].length) &&
        !isOnlyAirConditioningOption(text, match.index ?? 0),
    ),
    ownedParkingCount,
    parkingCount,
    balconyCount,
  };
  const explicitOutdoorParking = [
    ...text.matchAll(
      /\bparking\w*\s+(?:za\s+szlaban\w*|(?:pod|przed|przy)\s+(?:blok\w*|budynk\w*|dom\w*)|zewnetrzn\w*|naziemn\w*)/g,
    ),
  ].some(
    (match) =>
      !isUnavailableAmenity(text, match.index ?? 0, match[0].length) &&
      !isGuestOnly(match) &&
      !isPublicParking(match),
  );
  if (!hasPositiveGarage && !ownedParkingCount)
    return {
      garage: undefined,
      outdoorParking: hasOutdoorParking || explicitOutdoorParking ? "yes" : undefined,
      ...commonAmenities,
    };

  const garageIsRental = garageMatches.some((match) => {
    const context = text.slice(
      Math.max(0, (match.index ?? 0) - 48),
      (match.index ?? 0) + match[0].length + 72,
    );
    return /(?:na\s+wynajem|do\s+wynajecia|wynajem|mozliwosc\s+wynaj)/.test(context);
  });
  const isPlatform = [
    ...text.matchAll(/(?:platform(?:a|ie|y)|miejsce\s+zalezne|parking\s+zalezny)/g),
  ].some((match) => {
    const before = text.slice(Math.max(0, (match.index ?? 0) - 60), match.index);
    const after = text.slice(
      (match.index ?? 0) + match[0].length,
      (match.index ?? 0) + match[0].length + 35,
    );
    return (
      !isUnavailableAmenity(text, match.index ?? 0, match[0].length) &&
      !/\b(?:nie(?:\s+jest|\s+sa)?\s+na|bez|zamiast|nie\s+na\s+zadnej)\s*$/.test(before) &&
      !/^\s*(?:nie\s+(?:ma|wystepuje)|brak)/.test(after)
    );
  });
  const hasActualGarage =
    garageMatches.some(
      (match) =>
        !isUnavailableAmenity(text, match.index ?? 0, match[0].length) &&
        /(?:garaz|podziemn)/.test(
          match[0] +
            text
              .slice(
                (match.index ?? 0) + match[0].length,
                (match.index ?? 0) + match[0].length + 45,
              )
              .split(/[.!?;]/)[0],
        ),
    ) || isPlatform;
  return {
    garage: hasActualGarage
      ? garageIsRental
        ? "rental"
        : isPlatform
          ? "platform"
          : "yes"
      : undefined,
    garageCount: hasActualGarage ? (parkingCount ?? ownedParkingCount) : undefined,
    outdoorParking:
      !isPlatform &&
      (explicitOutdoorParking || hasOutdoorParking || (!hasActualGarage && !ownedParkingCount))
        ? "yes"
        : undefined,
    ...commonAmenities,
  };
}

function isOnlyAirConditioningOption(text: string, index: number) {
  const context = text.slice(Math.max(0, index - 90), index + 90);
  return (
    /(?:przygotowan\w*|rozprowadzon\w*|wyprowadzon\w*)\s+(?:instalacj\w*\s+)?(?:pod|do)\s+klimatyzacj\w*/.test(
      context,
    ) ||
    /(?:instalacj\w*|przylacz\w*)\s+pod\s+klimatyzacj\w*/.test(context) ||
    /(?:opcj\w*|mozliwosc)\s+(?:wykonania\s+|instalacji\s+|zamontowania\s+|montazu\s+)?klimatyzacj\w*/.test(
      context,
    ) ||
    /klimatyzacj\w*[^.!?;]{0,55}(?:do\s+montazu|mozna\s+zamontowac|opcjonaln\w*)/.test(context)
  );
}

function inferMentionCount(text: string, matches: RegExpMatchArray[]) {
  const words: Record<string, number> = {
    jeden: 1,
    jedno: 1,
    jedna: 1,
    dwa: 2,
    dwie: 2,
    trzy: 3,
    cztery: 4,
    piec: 5,
  };
  let best: number | undefined;
  for (const match of matches) {
    const index = match.index ?? 0;
    const isParking = /miejsc|stanowisk/.test(match[0]);
    const withPrefix = text.slice(
      Math.max(0, index - (isParking ? 90 : 16)),
      index + match[0].length,
    );
    const countMatch = withPrefix.match(
      /(?:^|\s)(\d+|jeden|jedno|jedna|dwa|dwie|trzy|cztery|piec)\s+(?:(?:naziemn|prywatn)\w*\s+)?(?:miejsc\w*|balkon\w*)/,
    );
    const count =
      (isParking ? extractParkingSpaceCount(withPrefix) : undefined) ??
      (countMatch?.[1] ? Number(countMatch[1]) || words[countMatch[1]] : undefined);
    if (count && (!best || count > best)) best = count;
  }
  return best;
}

function isUnavailableAmenity(text: string, index: number, length: number) {
  const status = getDescriptionMentionStatus(text, index, length);
  // A concrete space offered for purchase is available even when buying it is optional.
  if (
    status === "possible" &&
    /^(?:garaz|miejsc|stanowisk)/.test(text.slice(index)) &&
    /\b(?:zakupu|dokupienia)\b[^.!?;]{0,80}$/.test(text.slice(Math.max(0, index - 110), index))
  )
    return false;
  return status !== "present";
}

export function extractFeaturesFromPayload(payload?: Record<string, unknown>): ListingFeature[] {
  if (!payload) {
    return [];
  }

  const nextData = getRecordAtPath(payload, ["nextData"]);
  const jsonLd = getRecordAtPath(payload, ["jsonLd"]);
  const ad = getRecordAtPath(nextData, ["props", "pageProps", "ad"]);
  const product = findProductNode(jsonLd);
  const portalFeatures = getRecordAtPath(payload, ["portalFeatures"]);
  const additional = getArrayAtPath(product, ["additionalProperty"]) ?? [];
  const features: ListingFeature[] = [];
  const portalMaintenanceFee = readString(portalFeatures, "fees");
  const portalFinish =
    readString(portalFeatures, "finishQuality") ??
    readString(ad, "attributes", "construction_status");
  if (portalFinish)
    features.push({
      key: "finish_quality",
      label: "Stan wykończenia",
      value: portalFinish,
      source: "payload",
    });
  if (portalMaintenanceFee && isMaintenanceFeeLabel(portalMaintenanceFee)) {
    features.push({ key: "fees", label: "Czynsz", value: portalMaintenanceFee, source: "payload" });
  }
  const portalLift = normalizePolish(readString(portalFeatures, "lift") ?? "");
  if (/^(?:tak|yes|true|1)$/.test(portalLift)) {
    features.push({ key: "lift", label: "Winda", value: "tak", source: "payload" });
  } else if (/^(?:nie|no|false|0)$/.test(portalLift)) {
    features.push({ key: "no_lift", label: "Brak windy", value: "tak", source: "payload" });
  }

  const extras = getArrayAtPath(ad, ["attributes", "extras_types"]) ?? [];
  if (extras.some((item) => item === "lift")) {
    features.push({ key: "lift", label: "Winda", value: "tak", source: "payload" });
  }
  if (extras.some((item) => item === "garage")) {
    features.push({ key: "garage", label: "Garaz", value: "tak", source: "payload" });
  }
  if (extras.some((item) => item === "balcony")) {
    features.push({ key: "balcony", label: "Balkon", value: "tak", source: "payload" });
  }

  for (const item of additional) {
    const record = getRecord(item);
    if (!record) {
      continue;
    }

    const name = readString(record, "name");
    const value = readString(record, "value");
    if (!name || !value) {
      continue;
    }

    const normalized = normalizePolish(name);
    const normalizedValue = normalizePolish(value);
    if (normalized === "winda" && /^(?:tak|yes|true|1)$/.test(normalizedValue)) {
      features.push({ key: "lift", label: "Winda", value: "tak", source: "payload" });
    } else if (normalized === "winda" && /^(?:nie|no|false|0)$/.test(normalizedValue)) {
      features.push({ key: "no_lift", label: "Brak windy", value: "tak", source: "payload" });
    } else if (normalized.includes("stan wykonczenia")) {
      features.push({ key: "finish_quality", label: "Stan wykończenia", value, source: "payload" });
    } else if (normalized.includes("czynsz") && isMaintenanceFeeLabel(value)) {
      features.push({ key: "fees", label: "Czynsz", value, source: "payload" });
    } else if (normalized.includes("pietro")) {
      features.push({ key: "floor", label: "Piętro", value, source: "payload" });
    } else if (normalized.includes("informacje dodatkowe")) {
      features.push({ key: "extras", label: "Informacje dodatkowe", value, source: "payload" });
    } else if (normalized.includes("rodzaj zabudowy")) {
      features.push({ key: "building_type", label: "Rodzaj zabudowy", value, source: "payload" });
    } else if (normalized.includes("rok budowy")) {
      features.push({ key: "year_built", label: "Rok budowy", value, source: "payload" });
    }
  }

  return features;
}

function isMaintenanceFeeLabel(value: string) {
  if (isZeroPortalFee(value)) return false;
  const normalized = normalizePolish(value).trim();
  // Historical snapshots may contain an adjacent field due to malformed HTML extraction.
  return (
    /^(?:bezczynszowe|bezczynszowy|bez czynszu)$/.test(normalized) ||
    /^(?:(?:ok\.?|okolo|od)\s*)?\d[\d\s.,–-]*(?:(?:zl|pln)\b.*)?$/.test(normalized)
  );
}

function dedupeFeatures(features: ListingFeature[]) {
  const seen = new Set<string>();
  return features.filter((feature) => {
    const key = `${feature.key}:${feature.value}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function extractStreet(addressText?: string, description?: string) {
  const descriptionStreetWithNumber = description
    ?.match(
      /\b(?:na\s+ulicy|przy\s+ulicy|ul\.?|ulica)\s+([A-ZĄĆĘŁŃÓŚŹŻa-ząćęłńóśźż0-9][^,.;\n]{1,80}?\s+\d+[A-Za-z/]*)\b/i,
    )?.[1]
    ?.trim();
  // A number at the end of a transport sentence ("do centrum w 20") is not
  // a building number. Real street-plus-number candidates stay compact.
  if (descriptionStreetWithNumber && descriptionStreetWithNumber.split(/\s+/).length <= 7) {
    return descriptionStreetWithNumber;
  }

  const addressCandidate = addressText?.split(",")[0]?.trim();
  if (addressCandidate) {
    const normalizedAddressCandidate = normalizePolish(addressCandidate);
    const looksLikeNarrativeAddress =
      normalizedAddressCandidate.includes("lezy blisko") ||
      normalizedAddressCandidate.includes("znajduje sie") ||
      normalizedAddressCandidate.includes("stacji") ||
      normalizedAddressCandidate.includes("metro") ||
      normalizedAddressCandidate.includes("skm") ||
      normalizedAddressCandidate.split(" ").length > 6;

    const cleanedAddressCandidate = addressCandidate
      .replace(/^(?:ul\.?|ulica)\s+/i, "")
      .replace(/\s+\d+[A-Za-z/]*$/, "")
      .trim();

    if (
      !looksLikeNarrativeAddress &&
      cleanedAddressCandidate.length >= 3 &&
      !isNonAddressPhrase(cleanedAddressCandidate)
    ) {
      return cleanedAddressCandidate;
    }
  }

  const descriptionMatch = description?.match(
    /\b(?:na\s+ulicy|przy\s+ulicy|ul\.?|ulica)\s+([A-ZĄĆĘŁŃÓŚŹŻ0-9][^,.;\n]{1,80})/i,
  );
  const descriptionCandidate = descriptionMatch?.[1]
    ?.replace(/\s{2,}.*/, "")
    ?.replace(
      /\s+na\s+(?:bialolece|mokotowie|woli|bemowie|ursynowie|wilanowie|targowku|ochocie|bielanach|pradze(?:\s+poludnie|\s+polnoc)?|zoliborzu|wawrze|ursusie|wesolej|wlochach|rembertowie)\b.*$/i,
      "",
    )
    ?.replace(/\s+cze(?:ka|kajÄ…)[^,.;\n]*$/i, "")
    ?.replace(/\s+(?:Prezentowany|Mieszkanie|Lokal|Apartament)\b.*$/i, "")
    ?.trim();

  return descriptionCandidate || undefined;
}

export function inferCommercialInfo(
  description?: string,
  snapshotPayload?: Record<string, unknown>,
) {
  const normalizedDescription = normalizePolish(description ?? "");
  const directByNoIntermediation =
    /nie\s+(?:(?:jestesmy|jestem)\s+zainteresowan\w*\s+posrednictwem|wspolprac\w*\s+z\s+(?:posrednik\w*|agencj\w*|biur\w*))|(?:posrednikom|agencjom|biurom\s+nieruchomosci)\s+(?:serdecznie\s+)?dziekuj\w*|(?:prosze|prosimy)\s+(?:posrednik\w*|agencj\w*)\s+o\s+(?:niekontaktowanie|nie\s+kontaktowanie)/.test(
      normalizedDescription,
    );
  const nextData = getRecordAtPath(snapshotPayload, ["nextData"]);
  const productNode = findProductNode(getRecordAtPath(snapshotPayload, ["jsonLd"]));
  const advertiserHint = firstString(
    readString(getRecordAtPath(nextData, ["props", "pageProps", "ad"]), "advertiserType"),
    readString(getRecordAtPath(nextData, ["props", "pageProps", "ad"]), "advertType"),
    findAdditionalPropertyValue(productNode, "Typ ogłoszeniodawcy"),
  );
  const normalizedAdvertiserHint = normalizePolish(advertiserHint ?? "");
  const explicitlyDirect =
    /bezposrednio\s+od\s+w(?:l|ł)asciciel\w*|sprzedaz\s+bezposrednia|oferta\s+bezposrednia|bez\s+posrednik\w*|od\s+w(?:l|ł)asciciel\w*/.test(
      normalizedDescription,
    );
  const explicitlyPrivate =
    explicitlyDirect ||
    directByNoIntermediation ||
    /sprzedaz prywatna|oferta prywatna|agencjom dziekujemy/.test(normalizedDescription);
  const isPrivate =
    normalizedAdvertiserHint.includes("prywat") ||
    normalizedAdvertiserHint.includes("private") ||
    explicitlyPrivate;
  const isBroker =
    !explicitlyPrivate &&
    (normalizedAdvertiserHint.includes("agency") ||
      normalizedAdvertiserHint.includes("business") ||
      normalizedAdvertiserHint.includes("biuro") ||
      normalizedAdvertiserHint.includes("posred") ||
      /biur(?:o|a)?\s+nieruchomosci|agencja nieruchomosci|posrednik|agent nieruchomosci|oferta\s+wys[lł]ana\s+z\s+programu\s+dla\s+biur\s+nieruchomosci|zapraszamy\s+do\s+kontaktu\s+z\s+hamilton\s+may[^.]{0,180}prezentacj\w*\s+(?:tej\s+)?nieruchomosci/.test(
        normalizedDescription,
      ));
  const noCommissionPattern =
    /\b(?:bez|brak)\s+prowizji\b|\b(?:0(?:[.,]0+)?\s*%|zero)\s+prowizji\b|\bprowizja\s*:?\s*0(?:[.,]0+)?\s*%|\bzerowa\s+prowizja\b|\bkupujacy\s+nie\s+(?:placi|ponosi|pokrywa)(?:\s+kosztow)?\s+prowizji\b/g;
  const noCommission = Array.from(normalizedDescription.matchAll(noCommissionPattern)).some(
    (match) =>
      !/\bnie\s+(?:jest\s+|ma\s+)?$/.test(
        normalizedDescription.slice(Math.max(0, match.index! - 25), match.index),
      ),
  );
  const noCommissionStatement = /nie\s+pobieramy\s+prowizji/.test(normalizedDescription);
  const hasCommission =
    !noCommission &&
    !noCommissionStatement &&
    (/prowizj/.test(normalizedDescription) ||
      /wynagrodzenie biura|wynagrodzenie agencji/.test(normalizedDescription));
  const badges: string[] = [];

  if (noCommission || noCommissionStatement) {
    badges.push("Bez prowizji");
  } else if (hasCommission) {
    badges.push("Z prowizją");
  }

  if (isBroker && !isPrivate) {
    badges.push("Oferta pośrednika");
  } else if (isPrivate && !isBroker) {
    badges.push(
      explicitlyDirect || directByNoIntermediation ? "Oferta bezpośrednia" : "Oferta prywatna",
    );
  }

  return { badges };
}

const currencyFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});
const integerFormatter = new Intl.NumberFormat("pl-PL");
const wholeNumberFormatter = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 });

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function formatInteger(value: string) {
  return integerFormatter.format(Number(value));
}

function formatPeriodDelta(delta: number, unit: string, days: number) {
  if (!Number.isFinite(delta) || delta === 0) return "bez zmian vs 7 dni temu";
  const arrow = delta > 0 ? "↑" : "↓";
  return `${arrow} ${formatInteger(String(Math.abs(Math.round(delta))))} ${unit} vs ${days} dni temu`;
}

function normalizeListingContactStatus(value?: string | null): ListingContactStatus | null {
  if (!value) {
    return null;
  }

  const allowed: ListingContactStatus[] = [
    "new",
    "contacted",
    "negotiating",
    "viewing_scheduled",
    "rejected",
    "closed",
  ];
  return allowed.includes(value as ListingContactStatus) ? (value as ListingContactStatus) : null;
}

function parseListingContactStatus(value?: string | null): ListingContactStatus | undefined {
  return normalizeListingContactStatus(value) ?? undefined;
}

function normalizeListingDecisionStage(value?: string | null): ListingDecisionStage | null {
  if (!value) {
    return null;
  }

  const allowed: ListingDecisionStage[] = [
    "new",
    "to_call",
    "after_call",
    "to_viewing",
    "after_viewing",
    "to_offer",
    "rejected",
    "bought",
  ];
  return allowed.includes(value as ListingDecisionStage) ? (value as ListingDecisionStage) : null;
}

function parseListingDecisionStage(value?: string | null): ListingDecisionStage | undefined {
  return normalizeListingDecisionStage(value) ?? undefined;
}

function normalizeListingContactEventType(value?: string | null): ListingContactEventType | null {
  if (!value) {
    return null;
  }

  const allowed: ListingContactEventType[] = [
    "call",
    "message",
    "email",
    "meeting",
    "viewing_note",
    "negotiation",
    "status_change",
    "other",
  ];
  return allowed.includes(value as ListingContactEventType)
    ? (value as ListingContactEventType)
    : null;
}

function parseListingContactEventType(value?: string | null): ListingContactEventType | undefined {
  return normalizeListingContactEventType(value) ?? undefined;
}

function normalizeNullableText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function normalizeNullableNumber(value?: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function normalizeNullableTimestamp(value?: string) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

async function listListingContactEvents(
  db: Parameters<typeof withDb>[0] extends (db: infer T) => Promise<unknown> ? T : never,
  listingId: string,
): Promise<ListingContactEvent[]> {
  const result = await db.query<ListingContactEventRow>(
    `
      select
        id,
        listing_id,
        event_type,
        occurred_at::text,
        title,
        notes,
        contact_name,
        amount::text,
        created_at::text
      from listing_contact_events
      where listing_id = $1
      order by occurred_at desc, created_at desc
    `,
    [listingId],
  );

  return result.rows.flatMap((row) => {
    const eventType = parseListingContactEventType(row.event_type);
    if (!eventType) {
      return [];
    }

    return [
      {
        id: row.id,
        listingId: row.listing_id,
        eventType,
        occurredAt: row.occurred_at,
        title: row.title ?? undefined,
        notes: row.notes ?? undefined,
        contactName: row.contact_name ?? undefined,
        amount: row.amount ? Number(row.amount) : undefined,
        createdAt: row.created_at,
      },
    ] satisfies ListingContactEvent[];
  });
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildListingOrderBy(sort?: ListingFilters["sort"]) {
  if (sort === "price_per_sqm_asc" || sort === "price_per_sqm_desc") {
    const direction = sort === "price_per_sqm_asc" ? "asc" : "desc";
    return `${EFFECTIVE_UNIT_PRICE_SQL} ${direction} nulls last, ${EFFECTIVE_LISTING_DATE_SQL} desc nulls last, l.created_at desc, l.id asc`;
  }

  if (sort === "oldest") {
    return `${EFFECTIVE_LISTING_DATE_SQL} asc nulls last, l.created_at asc`;
  }

  if (sort === "price_desc") {
    return `${EFFECTIVE_PRICE_SQL} desc nulls last, ${EFFECTIVE_LISTING_DATE_SQL} desc nulls last, l.created_at desc`;
  }

  if (sort === "price_asc") {
    return `${EFFECTIVE_PRICE_SQL} asc nulls last, ${EFFECTIVE_LISTING_DATE_SQL} desc nulls last, l.created_at desc`;
  }

  if (sort === "area_desc") {
    return `coalesce(l.area_sqm, 0) desc, ${EFFECTIVE_LISTING_DATE_SQL} desc nulls last, l.created_at desc`;
  }

  if (sort === "area_asc") {
    return `coalesce(l.area_sqm, 0) asc, ${EFFECTIVE_LISTING_DATE_SQL} desc nulls last, l.created_at desc`;
  }

  return `${EFFECTIVE_LISTING_DATE_SQL} desc nulls last, l.created_at desc`;
}

// Cache only the expensive text/feature interpretation, never database results.
// Row content, preferences and calendar year are part of the key, so changes
// are reflected on the next request without waiting for a TTL.
const dreamScoreCache = createPersistentScoreCache(join(storageRoot, "cache", "dream-scores.json"));
function getCachedDreamScore(
  row: ListingRow,
  settings: FamilySettings,
  preferencesSignature: string,
  latestEvent?: PriceEventRow,
) {
  const signature = scoreSignature(
    JSON.stringify([
      row,
      latestEvent,
      preferencesSignature,
      getListingAgePoints(row.first_seen_at ?? row.published_at),
      commuteRouteCache.read(
        {
          latitude: row.latitude == null ? undefined : Number(row.latitude),
          longitude: row.longitude == null ? undefined : Number(row.longitude),
        },
        settings.workplaces,
      ),
    ]),
  );
  const cached = dreamScoreCache.get(row.id);
  if (cached?.signature === signature) return cached.score;
  const summary = mapListingSummary(row, latestEvent, null, 0);
  summary.scoringCommutes = commuteRouteCache.read(summary, settings.workplaces);
  const score = computeDreamScore(
    summary,
    settings.dreamProfile,
    settings.workplaces,
    undefined,
    settings.financing,
  );
  dreamScoreCache.set(row.id, { signature, score });
  return score;
}

type JsonRecord = Record<string, unknown>;

function getRecordAtPath(value: unknown, path: string[]) {
  let current: unknown = value;
  for (const segment of path) {
    if (!current || typeof current !== "object" || Array.isArray(current)) {
      return null;
    }
    current = (current as JsonRecord)[segment];
  }
  return current && typeof current === "object" && !Array.isArray(current)
    ? (current as JsonRecord)
    : null;
}

function getArrayAtPath(value: unknown, path: string[]) {
  let current: unknown = value;
  for (const segment of path) {
    if (!current || typeof current !== "object" || Array.isArray(current)) {
      return null;
    }
    current = (current as JsonRecord)[segment];
  }
  return Array.isArray(current) ? current : null;
}

function getRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as JsonRecord) : null;
}

function readString(value: unknown, ...path: string[]) {
  let current: unknown = value;
  for (const segment of path) {
    if (!current || typeof current !== "object" || Array.isArray(current)) {
      return null;
    }
    current = (current as JsonRecord)[segment];
  }
  return typeof current === "string" ? current.trim() : null;
}

function readNumber(value: unknown, ...path: string[]) {
  let current: unknown = value;
  for (const segment of path) {
    if (!current || typeof current !== "object" || Array.isArray(current)) {
      return null;
    }
    current = (current as JsonRecord)[segment];
  }

  if (typeof current === "number" && Number.isFinite(current)) {
    return current;
  }

  if (typeof current === "string") {
    const normalized = Number(
      current
        .replace(/[^\d.,-]/g, "")
        .replace(/\./g, "")
        .replace(",", "."),
    );
    return Number.isFinite(normalized) ? normalized : null;
  }

  return null;
}

function firstString(...values: Array<string | null | undefined>) {
  return values.find((value) => typeof value === "string" && value.trim().length > 0) ?? null;
}

function firstNumber(...values: Array<number | null | undefined>) {
  return values.find((value) => typeof value === "number" && Number.isFinite(value)) ?? null;
}

function normalizePhone(value?: string | null) {
  if (!value) {
    return null;
  }

  if (value.includes("...")) {
    return null;
  }

  const normalized = value
    .replace(/&nbsp;/gi, " ")
    .replace(/[^\d+()\-\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const digits = normalized.replace(/\D/g, "");
  return digits.length >= 7 ? formatPhoneDigits(digits) : null;
}

function formatPhoneDigits(value: string) {
  const digits = value.startsWith("48") && value.length === 11 ? value.slice(2) : value;
  if (digits.length === 9 && isPolishMobileNumber(digits)) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }

  if (digits.length === 9) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7)}`;
  }

  if (digits.length === 8) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }

  return digits;
}

function isPolishMobileNumber(value: string) {
  return /^(?:4[5-9]|5\d|6\d|7[2389]|8[08])/.test(value);
}

function extractPhoneFromHtml(html?: string | null) {
  if (!html) {
    return null;
  }

  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ");
  const match = text.match(/\+48[\s-]*\d{3}[\s-]*\d{3}[\s-]*\d{3}|\b\d{3}[\s-]*\d{3}[\s-]*\d{3}\b/);
  return normalizePhone(match?.[0] ?? null);
}

function extractTopContactPhoneFromHtml(html?: string | null) {
  if (!html) {
    return null;
  }

  const topContactMatch = html.match(
    /(?:topContactPersonName|details-contact__name)[\s\S]{0,2000}?(?:data-cy=["']phoneContactNumber["'][^>]*>|class=["'][^"']*phone-contact__number[^"']*["'][^>]*>)([\s\S]{5,80}?)<\//i,
  );
  return normalizePhone(topContactMatch?.[1]?.replace(/<[^>]+>/g, " ") ?? null);
}

function extractSerializedAgentPhoneFromHtml(html?: string | null) {
  if (!html) {
    return null;
  }

  const agentPayloadMatch = html.match(/"person"\s*:\s*\d+[\s\S]{0,3000}?"AGENT"/i);
  const phones = Array.from(agentPayloadMatch?.[0].matchAll(/"(\+?\d[\d\s-]{6,16})"/g) ?? [])
    .map((match) => normalizePhone(match[1]))
    .filter((value): value is string => Boolean(value));
  return phones.at(-1) ?? null;
}

function findAdditionalPropertyValue(productNode: JsonRecord | null, name: string) {
  const properties = getArrayAtPath(productNode, ["additionalProperty"]) ?? [];

  for (const property of properties) {
    const record = getRecord(property);
    if (!record) {
      continue;
    }

    if (readString(record, "name") === name) {
      return readString(record, "value");
    }
  }

  return null;
}

function findProductNode(value: unknown) {
  const graph = getArrayAtPath(value, ["@graph"]);
  if (graph) {
    for (const item of graph) {
      const record = getRecord(item);
      const type = record?.["@type"];
      const types = Array.isArray(type) ? type : [type];
      if (
        types.some((entry) => typeof entry === "string" && ["Product", "Apartment"].includes(entry))
      ) {
        return record;
      }
    }
  }
  return getRecord(value);
}
