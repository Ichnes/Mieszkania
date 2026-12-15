import type { ExposureDirection } from "./sun-exposure.js";
import type { AiAssessment, AiAssessmentSummary } from "./ai-assessment.js";
export * from "./ai-assessment.js";
export type DashboardStat = {
  listingWindow?: "newWithinDays" | "priceChangedWithinDays";
  label: string;
  value: string;
  description: string;
  trend?: string;
  periodValues?: Record<
    7 | 30 | 60,
    Pick<DashboardStat, "label" | "value" | "description" | "trend">
  >;
};

export type MarketSegment = {
  label: string;
  count: number;
  sharePercent: number;
  pricedListings: number;
  sufficientSample: boolean;
  medianPricePerSqm: number | null;
  lowerQuartilePricePerSqm: number | null;
  upperQuartilePricePerSqm: number | null;
};

export {
  compareListings,
  cuts as buyerPriceCuts,
  exposure as buyerExposure,
  trend as buyerTrend,
  median as buyerMedian,
} from "./buyer-analysis";
export type { OfferComparison, Observation as BuyerObservation } from "./buyer-analysis";
export * from "./market-pressure";
export type AvailablePressureReading = {
  days: number;
  score: number;
  preliminary: boolean;
  coverage: number;
  active: number;
  points: (number | null)[];
};
export type MarketStatsResponse = {
  buyerMarket?: {
    today: number;
    observations: import("./buyer-market").BuyerObservation[];
    shorterPressure?: Record<string, AvailablePressureReading>;
    monthlyPressure?: Record<string, { day: number; score: number; preliminary: boolean }[]>;
    pressureFrames?: import("./market-pressure").PressureFrame[];
  };
  minimumSampleSize?: number;
  scope?: {
    city: string;
    minArea: number;
    maxArea?: number;
    minPrice: number;
    maxPrice: number;
    roomsMin: number;
  };
  signals?: {
    active: number;
    oldestObserved: number;
    observationDays: number;
    repeatedCuts: number;
    discounted: number;
    relistingDiscounted?: number;
    medianCutAmount: number | null;
    medianCutPercent: number | null;
    freshLast48Hours: number;
    pressureDistricts: Array<{
      district: string;
      active: number;
      discounted: number;
      sharePercent: number;
    }>;
  };
  totals: {
    active: number;
    archived: number;
    averagePricePerSqm: number;
    medianPricePerSqm: number;
    averageArea: number;
    newLast7Days: number;
    archivedLast30Days: number;
  };
  periodDays: 30 | 60 | 90 | 180;
  comparison: {
    newListings: number;
    previousNewListings: number;
    newListingsChangePercent: number | null;
    archivedListings: number;
    previousArchivedListings: number;
    archivedListingsChangePercent: number | null;
    medianNewPricePerSqm: number | null;
    previousMedianNewPricePerSqm: number | null;
    medianPriceChangePercent: number | null;
    priceDrops: number;
    priceDropSharePercent: number;
    medianDaysOnMarket: number | null;
  };
  districts: Array<{
    district: string;
    active: number;
    archived: number;
    averagePricePerSqm: number;
    medianPricePerSqm: number;
    pricedListings: number;
    averageArea: number;
    archiveRate: number;
    priceDrops: number;
    priceIncreases: number;
    newLast7Days: number;
    newInPeriod: number;
    archivedInPeriod: number;
    medianDaysOnMarket: number | null;
    geometry?: unknown;
    neighborhoods: Array<{ neighborhood: string; active: number; averagePricePerSqm: number }>;
  }>;
  activity: Array<{
    week: string;
    newListings: number;
    archivedListings: number;
    medianPricePerSqm: number | null;
    averagePricePerSqm: number | null;
    activeMedianPricePerSqm?: number | null;
  }>;
  priceDistribution: Array<{ label: string; count: number; sharePercent: number }>;
  segments: {
    rooms: MarketSegment[];
    areas: MarketSegment[];
    buildingAge: MarketSegment[];
    sources: MarketSegment[];
    marketTypes: MarketSegment[];
    finishing?: MarketSegment[];
    monthlyFees?: MarketSegment[];
  };
};

export type ParcelGeometry =
  | { type: "Polygon"; coordinates: Array<Array<[number, number]>> }
  | { type: "MultiPolygon"; coordinates: Array<Array<Array<[number, number]>>> };

export type ParcelContextResponse = {
  status: "available" | "missing_location" | "not_found";
  provider: "ULDK GUGiK";
  latitude?: number;
  longitude?: number;
  checkedAt?: string;
  isStale?: boolean;
  parcel?: {
    id: string;
    number?: string;
    commune?: string;
    region?: string;
    datasource?: string;
    geometry: ParcelGeometry;
    geoportalUrl: string;
    urbanRegistryUrl: string;
  };
};

export type PlanningActSummary = {
  id: number;
  title: string;
  planType: string;
  planTypeLabel: string;
  status?: string;
  publishDate?: string;
  validFrom?: string;
  validTo?: string;
  commune?: string;
  district?: string;
  detailsUrl: string;
};

export type ImmediateSurroundingsFinding = {
  osmKey: string;
  category:
    | "industry"
    | "construction"
    | "waste"
    | "power"
    | "fuel"
    | "railway"
    | "major_road"
    | "nightlife"
    | "civic";
  label: string;
  name: string;
  distanceMeters: number;
  severity: "attention" | "information";
  detail: string;
  osmUrl: string;
};

export type ImmediateSurroundingsAnalysis = {
  status: "available" | "unavailable";
  radiusMeters: number;
  checkedAt?: string;
  assessment: "clear" | "attention" | "unknown";
  findings: ImmediateSurroundingsFinding[];
  mapUrl: string;
};

export type PlanningContextResponse = {
  status: "available" | "not_found" | "unavailable" | "missing_parcel";
  provider: "Rejestr Urbanistyczny";
  parcelId?: string;
  checkedAt?: string;
  isStale?: boolean;
  acts: PlanningActSummary[];
  message?: string;
  registryUrl: string;
  immediateSurroundings?: ImmediateSurroundingsAnalysis;
};

export { warsawMetropolitanRegion } from "./region";
export type { SupportedRegion } from "./region";

export type CommuteSummary = {
  key: string;
  label: string;
  durationMinutes?: number;
  distanceKm?: number;
};

export type NearbyAmenitySummary = {
  key: string;
  label: string;
  count: number;
  nearestDistanceMeters?: number;
  within500m?: number;
  within1000m?: number;
  nearestPlaces?: Array<{
    name: string;
    distanceMeters: number;
    latitude: number;
    longitude: number;
  }>;
};

export type PlannedFacilitySummary = {
  osmKey: string;
  categoryKey: string;
  categoryLabel: string;
  name: string;
  distanceMeters: number;
  latitude: number;
  longitude: number;
  stage: "proposed" | "construction";
};

export type AmenityAnalysis = {
  status: "available" | "unavailable" | "missing_location";
  source: "OpenStreetMap";
  radiusMeters: number;
  checkedAt?: string;
  mapUrl?: string;
  partial?: boolean;
  stale?: boolean;
  message?: string;
  plannedFacilities: PlannedFacilitySummary[];
};

export type ListingFeature = {
  key: string;
  label: string;
  value: string;
  source?: "payload" | "description" | "derived";
};

export type ListingContactStatus =
  | "new"
  | "contacted"
  | "negotiating"
  | "viewing_scheduled"
  | "rejected"
  | "closed";
export type ListingDecisionStage =
  | "new"
  | "to_call"
  | "after_call"
  | "to_viewing"
  | "after_viewing"
  | "to_offer"
  | "rejected"
  | "bought";
export type ListingContactEventType =
  | "call"
  | "message"
  | "email"
  | "meeting"
  | "viewing_note"
  | "negotiation"
  | "status_change"
  | "other";

export type SearchContract = {
  city: string;
  districts?: string[];
  minPrice: number;
  maxPrice: number;
  minArea: number;
  roomsMin: number;
};

export type DreamListingProfile = {
  label: string;
  preferredDistricts: string[];
  minArea: number;
  maxArea: number;
  minRooms: number;
  maxPrice: number;
  maxPricePerSqm: number;
  maxMetroDistanceMeters: number;
  requiresGarage: boolean;
  prefersBalcony: boolean;
};

export const defaultDownPayment = 430_000;

export type FamilySettings = {
  financing?: { downPayment: number; maxMonthlyPayment?: number };
  workplaces: Array<{
    key: string;
    label: string;
    address: string;
    workMode?: "onsite" | "remote";
    latitude?: number;
    longitude?: number;
  }>;
  searchContract: SearchContract;
  dreamProfile: DreamListingProfile;
};

export type ListingViewingStatus = "scheduled" | "completed" | "cancelled";

export type ListingViewing = {
  id: string;
  listingId: string;
  scheduledAt: string;
  status: ListingViewingStatus;
  notes?: string;
};

export type ListingContactEvent = {
  id: string;
  listingId: string;
  eventType: ListingContactEventType;
  occurredAt: string;
  title?: string;
  notes?: string;
  contactName?: string;
  amount?: number;
  createdAt: string;
};

import type { RcnListingComparison, RcnListingReference, RcnScope } from "./rcn-comparison.js";
export * from "./rcn-comparison.js";

export type ListingSummary = {
  scoringCommutes?: Array<{
    key: string;
    destinationLatitude?: number;
    destinationLongitude?: number;
    durationMinutes?: number;
    distanceKm?: number;
  }>;
  exposureDirectionsOverride?: ExposureDirection[];
  id: string;
  title: string;
  description?: string;
  canonicalUrl?: string;
  sourceLabel?: string;
  isActive?: boolean;
  publishedAt?: string;
  firstSeenAt?: string;
  city: string;
  district: string;
  neighborhood?: string;
  street?: string;
  addressText?: string;
  priceLabel: string;
  /** Effective personal price; public price history and market statistics remain advertised. */
  priceSource?: "advertised" | "negotiated";
  advertisedPriceLabel?: string;
  areaLabel: string;
  pricePerSqmLabel?: string;
  roomsCount?: number;
  floor?: number;
  totalFloors?: number;
  yearBuilt?: number;
  hasGarage?: boolean;
  hasOutdoorParking?: boolean;
  hasStorage?: boolean;
  hasLift?: boolean;
  hasBalcony?: boolean;
  hasAirConditioning?: boolean;
  /** Explicit evidence; missing values mean unknown, including legacy false flags. */
  amenityEvidence?: {
    garage?: boolean;
    lift?: boolean;
    storage?: boolean;
    outdoorParking?: boolean;
    balcony?: boolean;
  };
  garageTenure?: "rental" | "purchase_option";
  storageTenure?: "rental";
  garageNearby?: boolean;
  hasStreetParking?: boolean;
  finishQuality?: "ready" | "to_finish" | "unknown";
  maintenanceFeeLabel?: string;
  maintenanceFeeSource?: { listingId: string; portal: string; archived: boolean };
  additionalPurchaseCosts?: {
    optionalExtras?: string[];
    warnings?: string[];
    parkingCount?: number;
    parkingUnitPrice?: number;
    garage?: number;
    storage?: number;
    garageAndStorage?: number;
    garden?: number;
    garageIncluded?: boolean;
    storageIncluded?: boolean;
    total: number;
  };
  totalAcquisitionPrice?: number;
  totalAcquisitionPricePerSqm?: number;
  rcnDeltaLabel: string;
  rcnReference?: RcnListingReference;
  priceChangePercent: number;
  relisting?: {
    previousListingId: string;
    previousPriceAmount?: number;
    relistedPriceAmount?: number;
    priceChange: "same" | "higher" | "lower";
  };
  summary: string;
  thumbnailUrl?: string;
  imageCount: number;
  imageUrls: string[];
  badges: string[];
  latitude?: number;
  longitude?: number;
  coordinateAccuracy?: "exact" | "approximate";
  isShortlisted: boolean;
  contactStatus?: ListingContactStatus;
  decisionStage?: ListingDecisionStage;
  rankingScore?: number;
  dreamScore?: number;
  aiAssessment?: AiAssessmentSummary;
  viewingScheduledAt?: string;
  viewingStatus?: ListingViewingStatus;
  relatedCount?: number;
  potentialDuplicateCount?: number;
  potentialRelistingCount?: number;
};

export type MapListing = Pick<
  ListingSummary,
  | "id"
  | "title"
  | "sourceLabel"
  | "city"
  | "district"
  | "neighborhood"
  | "addressText"
  | "priceLabel"
  | "priceSource"
  | "advertisedPriceLabel"
  | "areaLabel"
  | "roomsCount"
  | "publishedAt"
  | "firstSeenAt"
  | "priceChangePercent"
  | "isShortlisted"
> & {
  latitude: number;
  longitude: number;
  hasPhoto: boolean;
};

export type RelatedListingSummary = {
  sourceContactPhone?: string;
  isActive?: boolean;
  primaryListingId?: string;
  id: string;
  title: string;
  canonicalUrl?: string;
  sourceLabel?: string;
  priceLabel: string;
  areaLabel: string;
  relationNote?: string;
};

export type ListingRelistingHistory = RelistedListingMatch & {
  archiveCopies: RelatedListingSummary[];
  reviewable: boolean;
};

export type RcnComparableTransaction = {
  id: string;
  transactionDate: string;
  street?: string;
  areaSqm: number;
  priceAmount: number;
  pricePerSqm: number;
  distanceMeters: number;
  marketType: "primary" | "secondary";
};

export { getDreamDescriptionFacts } from "./dream-description.js";
export {
  getDescriptionMentionStatus,
  type DescriptionMentionStatus,
} from "./description-context.js";

export type ListingDetail = ListingSummary & {
  removedAt?: string;
  earlierPublications?: Array<{
    id: string;
    source: string;
    knownSince: string;
    dateOrigin: "portal" | "first_seen";
    firstRecordedAt?: string;
    firstRecordedPrice?: number;
    removedAt?: string;
  }>;
  descriptionDiscrepancies?: string[];
  aiAssessment?: AiAssessment;
  floorPlanImageUrls?: string[];
  canonicalUrl?: string;
  sourceContactPhone?: string;
  description?: string;
  rooms?: number;
  floor?: number;
  totalFloors?: number;
  yearBuilt?: number;
  features: ListingFeature[];
  rcnTransactions: RcnComparableTransaction[];
  rcnComparison?: RcnListingComparison;
  priceHistory: Array<{
    sourceLabel?: string;
    sourceUrl?: string;
    eventType: string;
    changedAt: string;
    previousPriceAmount?: number;
    newPriceAmount?: number;
  }>;
  viewing?: ListingViewing;
  commutes: CommuteSummary[];
  amenities: NearbyAmenitySummary[];
  amenityAnalysis?: AmenityAnalysis;
  manual: {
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
    /** Ręczne korekty mają pierwszeństwo przed automatycznym odczytem ogłoszenia. */
    hasLiftOverride?: boolean;
    hasGarageOverride?: boolean;
    hasStorageOverride?: boolean;
    exposureDirectionsOverride?: ExposureDirection[];
    garageCostOverride?: number;
    storageCostOverride?: number;
  };
  contactHistory: ListingContactEvent[];
  relatedListings: RelatedListingSummary[];
};

export type DuplicateReviewStatus = "pending" | "same_listing" | "different_listing";

export type DuplicateListingPreview = {
  thumbnailUrl?: string;
  thumbnailUrls?: string[];
  thumbnailSharedFromIndex?: number;
  id: string;
  title: string;
  canonicalUrl?: string;
  sourceLabel?: string;
  city: string;
  district: string;
  neighborhood?: string;
  street?: string;
  addressText?: string;
  priceLabel: string;
  areaLabel: string;
  pricePerSqmLabel?: string;
  roomsLabel?: string;
  floor?: number;
  sourcePriceLabel?: string;
  listingStatus?: string;
  badges: string[];
  relatedCount?: number;
};

export type DuplicateCandidate = {
  pairKey: string;
  confidenceScore: number;
  reasons: string[];
  status: DuplicateReviewStatus;
  addressConflict?: boolean;
  primaryPreview?: { id: string; title: string; sourceLabel: string; addedCount: number };
  left: DuplicateListingPreview;
  right: DuplicateListingPreview;
};

export type DuplicateCandidatesResponse = {
  total: number;
  items: DuplicateCandidate[];
};

export type DuplicateGroupOverview = {
  groupId: string;
  primaryListingId: string;
  primaryTitle: string;
  conflicts: string[];
  members: Array<{
    id: string;
    title: string;
    sourceLabel: string;
    canonicalUrl?: string;
    thumbnailUrl?: string;
    thumbnailUrls?: string[];
    thumbnailSharedFromIndex?: number;
    priceLabel: string;
    sourcePriceLabel?: string;
    areaLabel: string;
    addressText?: string;
    listingStatus?: string;
    floor?: number;
    rooms?: number;
    isPrimary: boolean;
  }>;
};

export type DuplicateGroupQuery = {
  page: number;
  sort: string;
  search: string;
  source: string;
  onlyConflicts: boolean;
};

export type DuplicateGroupsResponse = {
  items: DuplicateGroupOverview[];
  total: number;
  totalMembers: number;
  totalCopies: number;
  sources: string[];
  page: number;
};

export type RelistingSort = "newest" | "oldest" | "confidence" | "price_change" | "price_drop";

export type RelistedListingPreview = {
  firstSeenAt?: string;
  isActive?: boolean;
  id: string;
  title: string;
  sourceLabel: string;
  canonicalUrl?: string;
  priceAmount?: number;
  eventAt: string;
  addressText?: string;
  areaSqm?: number;
  rooms?: number;
  floor?: number;
  thumbnailUrls?: string[];
  thumbnailSharedFromIndex?: number;
};

export type RelistedListingMatch = {
  reviewable?: boolean;
  manuallyConfirmed?: boolean;
  previous: RelistedListingPreview;
  current: RelistedListingPreview;
  priceDifferenceAmount?: number;
  priceDifferencePercent?: number;
  confidenceScore: number;
  reasons: string[];
};

export type RelistedListingsResponse = {
  groups?: RelistedListingMatch[][];
  groupCount?: number;
  matched: number;
  items: RelistedListingMatch[];
  potentialCount: number;
  potentialItems: RelistedListingMatch[];
};

export type RelistedListingsScanResponse = RelistedListingsResponse & {
  checkedActive: number;
  checkedArchived: number;
};

export type ListingCard = ListingSummary;

export type AlertSummary = {
  id: string;
  name: string;
  city: string;
  district?: string;
  trigger: string;
  deliveryChannel: "email" | "telegram" | "web";
  status: "active" | "paused";
  listingId?: string;
  severity?: "high" | "medium" | "low";
};

export type DashboardResponse = {
  market: string;
  stats: DashboardStat[];
  listings: ListingSummary[];
};

export type ListingsResponse = {
  commutesPending?: number;
  total: number;
  items: ListingSummary[];
};

export type AlertsResponse = {
  total: number;
  items: AlertSummary[];
};

export type CollectorRunResponse = {
  listingId: string;
  snapshotId: string;
  action: "created" | "updated" | "unchanged";
  parsed: {
    externalId: string;
    title: string;
    city: string;
    district?: string;
    neighborhood?: string;
    imageCount: number;
  };
  archivedArtifacts: {
    basePath: string;
    rawHtmlPath: string;
    parsedJsonPath: string;
  };
  mediaResults: Array<{
    assetId: string;
    status: string;
    outputPath?: string;
    reason?: string;
  }>;
};

export type RcnImportResponse = {
  scope: string;
  checkedPowiatCount: number;
  importedTransactions: number;
  enrichedAddresses?: number;
  powiats: Array<{
    key: string;
    label: string;
    wfsCapabilitiesUrl: string;
    status: "planned" | "checked" | "imported" | "failed";
    featureTypes?: string[];
    importedCount?: number;
    error?: string;
  }>;
};

export type OtodomDiscoverAllResponse = {
  city: string;
  startPage: number;
  scannedPages: number;
  discovered: number;
  queued: number;
  stoppedBecause: "empty_batches" | "max_pages" | "error";
  error?: string;
};

export type OtodomQueueProcessResponse = {
  claimed: number;
  completed: number;
  failed: number;
  deferred?: number;
  pausedUntil?: string;
  failures: Array<{
    externalId: string;
    url: string;
    error: string;
  }>;
};

export type OtodomQueueStatusResponse = {
  sourceKey: string;
  counts: Record<"pending" | "processing" | "completed" | "failed", number>;
  pendingNew: number;
  pendingPriceUpdates: number;
  processingActivity?: {
    refreshes: number;
    imports: number;
    exampleTitle?: string;
    exampleExternalId?: string;
  };
  readyPending?: number;
  delayedPending?: number;
  nextAttemptAt?: string;
  recentFailures: Array<{
    external_id: string;
    canonical_url: string;
    last_error: string | null;
  }>;
};

export type PortalQueueStatusesResponse = {
  portals: Array<
    | {
        sourceKey: string;
        available: true;
        status: OtodomQueueStatusResponse;
        lastSuccessfulAt: string;
      }
    | { sourceKey: string; available: false; lastSuccessfulAt?: string }
  >;
};

export type OtodomRunAllResponse = {
  discoverAll: OtodomDiscoverAllResponse;
  processedRounds: number;
  totalClaimed: number;
  totalCompleted: number;
  totalFailed: number;
  finalQueueStatus: OtodomQueueStatusResponse;
  stoppedBecause: "queue_empty" | "max_rounds" | "no_progress";
};

export type MediaBackfillResponse = {
  requested: number;
  downloaded: number;
  failed: number;
  skipped: number;
  results: Array<{
    assetId: string;
    status: string;
    outputPath?: string;
    reason?: string;
  }>;
};

export type RecentOffersResponse = {
  total: number;
  items: ListingSummary[];
};

export type UpcomingViewingsResponse = {
  total: number;
  items: Array<{
    id: string;
    listingId: string;
    listingTitle: string;
    scheduledAt: string;
    status: ListingViewingStatus;
    city: string;
    district?: string;
    addressText?: string;
    notes?: string;
  }>;
};

export type ListingFilters = {
  rcnScope?: RcnScope;
  city?: string;
  district?: string;
  districts?: string[];
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  minYearBuilt?: number;
  maxYearBuilt?: number;
  minPricePerSqm?: number;
  maxPricePerSqm?: number;
  roomsMin?: number;
  roomsMax?: number;
  search?: string;
  shortlistedOnly?: boolean;
  includeArchivedFavorites?: boolean;
  priceChangedOnly?: boolean;
  newWithinDays?: 7 | 30 | 60;
  priceChangedWithinDays?: 7 | 30 | 60;
  archivedOnly?: boolean;
  includeMergedActive?: boolean;
  hiddenOnly?: boolean;
  includeAllCities?: boolean;
  page?: number;
  pageSize?: number;
  sort?:
    | "newest"
    | "oldest"
    | "price_desc"
    | "price_asc"
    | "price_per_sqm_desc"
    | "price_per_sqm_asc"
    | "area_desc"
    | "area_asc"
    | "dream_desc";
};

export function createDefaultSearchContract(): SearchContract {
  return {
    city: "Warszawa",
    minPrice: 900000,
    maxPrice: 2200000,
    minArea: 56,
    roomsMin: 3,
  };
}

export function createDefaultDreamListingProfile(): DreamListingProfile {
  return {
    label: "Mieszkanie docelowe",
    preferredDistricts: [
      "Mokotów",
      "Żoliborz",
      "Saska Kępa",
      "Ochota",
      "Praga-Północ",
      "Wola",
      "Śródmieście",
      "Ursynów",
      "Wilanów",
    ],
    minArea: 70,
    maxArea: 110,
    minRooms: 3,
    maxPrice: 1800000,
    maxPricePerSqm: 22000,
    maxMetroDistanceMeters: 1200,
    requiresGarage: true,
    prefersBalcony: true,
  };
}

export type MetroStation = {
  name: string;
  latitude: number;
  longitude: number;
};

export const warsawMetroStations: MetroStation[] = [
  { name: "Kabaty", latitude: 52.1309, longitude: 21.0651 },
  { name: "Natolin", latitude: 52.1411, longitude: 21.0566 },
  { name: "Imielin", latitude: 52.1493, longitude: 21.0454 },
  { name: "Stokłosy", latitude: 52.1561, longitude: 21.0347 },
  { name: "Ursynów", latitude: 52.1618, longitude: 21.0279 },
  { name: "Służew", latitude: 52.1727, longitude: 21.026 },
  { name: "Wilanowska", latitude: 52.1817, longitude: 21.0225 },
  { name: "Wierzbno", latitude: 52.1895, longitude: 21.0177 },
  { name: "Racławicka", latitude: 52.1984, longitude: 21.012 },
  { name: "Pole Mokotowskie", latitude: 52.2088, longitude: 21.0078 },
  { name: "Politechnika", latitude: 52.2175, longitude: 21.015 },
  { name: "Centrum", latitude: 52.23, longitude: 21.0107 },
  { name: "Świętokrzyska", latitude: 52.235, longitude: 21.0089 },
  { name: "Ratusz Arsenał", latitude: 52.2441, longitude: 21.001 },
  { name: "Dworzec Gdański", latitude: 52.2577, longitude: 20.9946 },
  { name: "Plac Wilsona", latitude: 52.2691, longitude: 20.9846 },
  { name: "Marymont", latitude: 52.2719, longitude: 20.9729 },
  { name: "Słodowiec", latitude: 52.2767, longitude: 20.9602 },
  { name: "Stare Bielany", latitude: 52.2815, longitude: 20.9494 },
  { name: "Wawrzyszew", latitude: 52.2868, longitude: 20.9398 },
  { name: "Młociny", latitude: 52.2907, longitude: 20.929 },
  { name: "Bemowo", latitude: 52.2372, longitude: 20.9131 },
  { name: "Ulrychów", latitude: 52.2404, longitude: 20.929 },
  { name: "Księcia Janusza", latitude: 52.2394, longitude: 20.9434 },
  { name: "Młynów", latitude: 52.2379, longitude: 20.9608 },
  { name: "Płocka", latitude: 52.233, longitude: 20.9669 },
  { name: "Rondo Daszyńskiego", latitude: 52.2303, longitude: 20.9847 },
  { name: "Rondo ONZ", latitude: 52.2331, longitude: 20.9988 },
  { name: "Nowy Świat-Uniwersytet", latitude: 52.2368, longitude: 21.0179 },
  { name: "Centrum Nauki Kopernik", latitude: 52.2393, longitude: 21.0302 },
  { name: "Stadion Narodowy", latitude: 52.2466, longitude: 21.0436 },
  { name: "Dworzec Wileński", latitude: 52.2548, longitude: 21.0356 },
  { name: "Szwedzka", latitude: 52.2634, longitude: 21.044 },
  { name: "Targówek Mieszkaniowy", latitude: 52.269, longitude: 21.051 },
  { name: "Trocka", latitude: 52.2756, longitude: 21.055 },
  { name: "Zacisze", latitude: 52.2832, longitude: 21.0648 },
  { name: "Kondratowicza", latitude: 52.2919, longitude: 21.0488 },
  { name: "Bródno", latitude: 52.2953, longitude: 21.0297 },
];

export function distanceMetersBetween(
  latitude: number,
  longitude: number,
  targetLatitude: number,
  targetLongitude: number,
) {
  const earthRadius = 6371000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(targetLatitude - latitude);
  const dLon = toRadians(targetLongitude - longitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(latitude)) *
      Math.cos(toRadians(targetLatitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadius * c;
}

export function findNearestWarsawMetroStation(latitude?: number, longitude?: number) {
  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return null;
  }

  return (
    warsawMetroStations
      .map((station) => ({
        ...station,
        distanceMeters: Math.round(
          distanceMetersBetween(latitude, longitude, station.latitude, station.longitude),
        ),
      }))
      .sort((left, right) => left.distanceMeters - right.distanceMeters)[0] ?? null
  );
}

export function createDefaultFamilySettings(): FamilySettings {
  return {
    financing: { downPayment: defaultDownPayment },
    workplaces: [],
    searchContract: createDefaultSearchContract(),
    dreamProfile: createDefaultDreamListingProfile(),
  };
}

export const sampleStats: DashboardStat[] = [
  {
    label: "Aktywne oferty",
    value: "1 284",
    description: "po normalizacji i deduplikacji w miescie pilotażowym",
  },
  {
    label: "Zmiany cen / 7 dni",
    value: "173",
    description: "snapshoty wykryte przez warstwe monitoringu",
  },
  {
    label: "Średnia cena / m²",
    value: "18 420 zł",
    description: "średnia cena ofertowa w aktywnych ofertach",
  },
];

export const sampleListings: ListingCard[] = [
  {
    id: "listing-1",
    title: "Mokotow, 3 pokoje, blisko metra",
    city: "Warszawa",
    district: "Mokotow",
    priceLabel: "1 185 000 PLN",
    areaLabel: "62.4 m2",
    pricePerSqmLabel: "18 990 PLN/m2",
    rcnDeltaLabel: "+8.7% vs RCN",
    priceChangePercent: -4.2,
    summary: "Cena spadla drugi raz w ciagu 12 dni. Oferta nadal powyzej mediany transakcyjnej.",
    imageCount: 2,
    imageUrls: [],
    badges: [],
    isShortlisted: true,
    rankingScore: 74,
  },
  {
    id: "listing-2",
    title: "Praga Poludnie, 2 pokoje po remoncie",
    city: "Warszawa",
    district: "Praga Poludnie",
    priceLabel: "789 000 PLN",
    areaLabel: "44.9 m2",
    pricePerSqmLabel: "17 573 PLN/m2",
    rcnDeltaLabel: "-2.1% vs RCN",
    priceChangePercent: -6.8,
    summary: "Oferta ponizej mediany RCN. Kandydat do alertu 'okazja'.",
    imageCount: 1,
    imageUrls: [],
    badges: [],
    isShortlisted: false,
    rankingScore: 68,
  },
  {
    id: "listing-3",
    title: "Wola, 4 pokoje, inwestycja deweloperska",
    city: "Warszawa",
    district: "Wola",
    priceLabel: "1 420 000 PLN",
    areaLabel: "71.1 m2",
    pricePerSqmLabel: "19 972 PLN/m2",
    rcnDeltaLabel: "+1.9% vs RCN",
    priceChangePercent: 0,
    summary: "Nowa oferta wprowadzona do watchlisty. Brak jeszcze historii zmian.",
    imageCount: 1,
    imageUrls: [],
    badges: [],
    isShortlisted: false,
    rankingScore: 63,
  },
];

export const sampleAlerts: AlertSummary[] = [
  {
    id: "alert-1",
    name: "Mokotow do 1.2 mln",
    city: "Warszawa",
    district: "Mokotow",
    trigger: "Spadek ceny o min. 3% lub nowa oferta 2-3 pokoje",
    deliveryChannel: "telegram",
    status: "active",
  },
  {
    id: "alert-2",
    name: "Oferty ponizej mediany RCN",
    city: "Warszawa",
    trigger: "Cena ofertowa co najmniej 2% ponizej mediany transakcyjnej",
    deliveryChannel: "email",
    status: "active",
  },
];
export {
  computeDreamScore,
  computeDreamEvaluation,
  getPriceDropPoints,
  getListingAgePoints,
} from "./dream-score.js";
export {
  getSunExposure,
  pragaDistrictNamePattern,
  type ExposureDirection,
} from "./sun-exposure.js";
export {
  exposureDirections,
  normalizeExposureDirections,
  hasExposureFilter,
  matchesExposureFilter,
} from "./exposure-filter.js";
export {
  hasApartmentGroundFloor,
  getBuildingYearPoints,
  getFloorPoints,
  getExposureEvaluation,
} from "./dream-building.js";
export type { DecisionNote, DecisionNoteKind, DecisionReminder } from "./decision-notes";
