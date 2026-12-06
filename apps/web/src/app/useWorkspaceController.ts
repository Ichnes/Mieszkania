import { loadWorkspaceBootstrap } from "./bootstrap";
import { useRemoteSection } from "./useRemoteSection";
import { useScrollSession } from "./useScrollSession";
import { hasActiveMarketFilters } from "../features/statistics/types";
import { hasExposureFilter } from "@mieszkania/shared";
import { apiFetch } from "../shared/lib/http";
import { useStatisticsPreferences } from "../features/statistics/useStatisticsPreferences";
import type {
  CollectorRunResponse,
  DashboardResponse,
  DuplicateCandidate,
  DuplicateCandidatesResponse,
  DuplicateGroupQuery,
  DuplicateGroupsResponse,
  FamilySettings,
  ListingContactEventType,
  ListingDetail,
  ListingFilters,
  ListingsResponse,
  ListingSummary,
  MapListing,
  MarketStatsResponse,
  UpcomingViewingsResponse,
} from "@mieszkania/shared";
import { useEffect, useRef, useState } from "react";
import { resolveCompareListings } from "../features/compare/lib/selection";
import { useComparison } from "../features/compare/useComparison";
import { createLatestRequest } from "../shared/lib/latest-request";
import { isGratkaUrl, resolveCollectorEndpoint } from "../features/imports/lib/portals";
import { getNextQueueAttemptAt } from "../features/imports/lib/queue";
import { startQueueMonitor } from "../features/imports/lib/queue-monitor";
import { useImportController } from "../features/imports/useImportController";
import { applyDreamProfile } from "../features/listings/lib/dream-profile";
import { getOfferStep } from "../features/listings/lib/offer-navigation";
import { createCandidateCache } from "../features/duplicates/candidate-cache";
import { saveDuplicateReview } from "../features/duplicates/review";
import { buildListingInsights } from "../features/listings/lib/insights";
import { listingHref } from "../features/listings/lib/links";
import { MortgageDraft } from "../features/mortgage/types";
import { MarketStatsFilters } from "../features/statistics/types";
import { apiBaseUrl } from "../shared/lib/api";
import { useAppRoute } from "./routes";
import {
  createListingsQuery,
  listingsPerPage,
  readListingsSession,
  writeListingsSession,
} from "./session";
import { ListingSortKey, LoadState } from "./types";

export function useWorkspaceController() {
  const [initialRequests] = useState(createLatestRequest);
  const [initialListingsSession] = useState(readListingsSession);
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const { activeTab, setActiveTab, location, navigate } = useAppRoute();
  const overviewEnabled = state.status === "ready" && activeTab === "dashboard";
  const dashboardSection = useRemoteSection<DashboardResponse>(
    "/api/dashboard",
    overviewEnabled,
    "Nie udało się pobrać podsumowania bazy. Poprzednie dane, jeśli są widoczne, mogą być nieaktualne.",
  );
  const viewingsSection = useRemoteSection<UpcomingViewingsResponse>(
    "/api/viewings/upcoming",
    overviewEnabled,
    "Nie udało się pobrać kalendarza. Poprzednie terminy, jeśli są widoczne, mogą być nieaktualne.",
  );
  const refreshDashboard = dashboardSection.reload;
  const refreshUpcomingViewings = viewingsSection.reload;
  const [hasLoadedListings, setHasLoadedListings] = useState(false);
  const [commutesPending, setCommutesPending] = useState(0);
  const [filters, setFilters] = useState<ListingFilters>(initialListingsSession.filters);
  const [appliedFilters, setAppliedFilters] = useState(initialListingsSession.filters);
  const [appliedListingSort, setAppliedListingSort] = useState(initialListingsSession.listingSort);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [mapListingsError, setMapListingsError] = useState<string | null>(null);
  const [listRequests] = useState(createLatestRequest);
  const [mapRequests] = useState(createLatestRequest);
  const mapListingsRequested = useRef(false);
  const lastListingsQuery = useRef({
    filters: initialListingsSession.filters,
    page: initialListingsSession.currentListingsPage,
    sort: initialListingsSession.listingSort,
  });
  const [filtersPanelCollapsed, setFiltersPanelCollapsed] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = window.localStorage.getItem("mieszkania-theme");
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      /* Storage restrictions must not prevent opening the application. */
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const [listingSort, setListingSort] = useState<ListingSortKey>(
    initialListingsSession.listingSort,
  );
  const [filteredListings, setFilteredListings] = useState<ListingSummary[]>([]);
  const [mapListings, setMapListings] = useState<MapListing[]>([]);
  const [isLoadingMapListings, setIsLoadingMapListings] = useState(false);
  const [isLoadingListings, setIsLoadingListings] = useState(false);
  const [mortgageDraft, setMortgageDraft] = useState<MortgageDraft>({
    principal: 0,
    propertyTotal: 0,
  });
  const [duplicateGroupData, setDuplicateGroupData] = useState<DuplicateGroupsResponse>();
  const [duplicateGroupQuery, setDuplicateGroupQuery] = useState<DuplicateGroupQuery>({
    page: 1,
    sort: "conflicts",
    search: "",
    source: "",
    onlyConflicts: false,
  });
  const [duplicateGroupRequests] = useState(createLatestRequest);
  const [isLoadingDuplicateGroups, setIsLoadingDuplicateGroups] = useState(false);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);
  const [duplicateAction, setDuplicateAction] = useState<string | null>(null);
  const duplicateViewParams = new URLSearchParams(location.search);
  const showingDuplicateGroups =
    activeTab === "duplicates" &&
    duplicateViewParams.get("tab") !== "relistings" &&
    duplicateViewParams.get("view") !== "candidates";
  const [marketStatsError, setMarketStatsError] = useState<string | null>(null);
  const [listingsTotal, setListingsTotal] = useState(0);
  const [currentListingsPage, setCurrentListingsPage] = useState(
    initialListingsSession.currentListingsPage,
  );
  const listingsMainRef = useRef<HTMLDivElement | null>(null);
  const listingRequest = useRef<{ id: string; controller: AbortController } | null>(null);
  const [selectedListing, setSelectedListing] = useState<ListingDetail | null>(null);
  const offerNavigationRequest = useRef<AbortController | null>(null);
  const [isNavigatingOffer, setIsNavigatingOffer] = useState(false);
  const [offerNavigationError, setOfferNavigationError] = useState<string | null>(null);
  const [marketStats, setMarketStats] = useState<MarketStatsResponse | null>(null);
  const [marketStatsLoading, setMarketStatsLoading] = useState(false);
  const [buyerStatsStatus, setBuyerStatsStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const {
    marketStatsFilters,
    setMarketStatsFilters,
    marketStatsDraftFilters,
    setMarketStatsDraftFilters,
    marketStatsPeriod,
    setMarketStatsPeriod,
  } = useStatisticsPreferences();
  const [marketStatsBaseline, setMarketStatsBaseline] = useState<MarketStatsResponse | null>(null);
  const [selectedListingDuplicateCandidates, setSelectedListingDuplicateCandidates] = useState<
    DuplicateCandidate[]
  >([]);
  const [listingOpenError, setListingOpenError] = useState<string | null>(null);
  const [isOpeningListing, setIsOpeningListing] = useState(false);
  const [isLoadingListingInsights, setIsLoadingListingInsights] = useState(false);
  const [isLoadingDuplicateCandidates, setIsLoadingDuplicateCandidates] = useState(false);
  const duplicateCandidatesLoadVersion = useRef(0);
  const [duplicateCandidateCache] = useState(() =>
    createCandidateCache(async (listingId, signal) => {
      const response = await apiFetch(
        `${apiBaseUrl}/api/duplicates/candidates?limit=40&listingId=${encodeURIComponent(listingId)}`,
        { signal },
      );
      if (!response.ok) throw new Error("Nie udało się pobrać kandydatów.");
      return ((await response.json()) as DuplicateCandidatesResponse).items;
    }),
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsSaveError, setSettingsSaveError] = useState<string | null>(null);
  const {
    compareSnapshots,
    setCompareSnapshots,
    compareListingIds,
    setCompareListingIds,
    compareIssues,
    isLoadingCompare,
    comparisonStorageAvailable,
    refreshComparison,
  } = useComparison(state.status === "ready" && activeTab === "compare");
  const [mediaBackfillError, setMediaBackfillError] = useState<string | null>(null);
  const [isRunningAll, setIsRunningAll] = useState(false);
  const [isRunningGratkaAll, setIsRunningGratkaAll] = useState(false);
  const [isUpdatingShortlist, setIsUpdatingShortlist] = useState<string | null>(null);
  const [isDismissingListing, setIsDismissingListing] = useState<string | null>(null);
  const [isArchivingListing, setIsArchivingListing] = useState<string | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isSavingListingManual, setIsSavingListingManual] = useState(false);
  const [isSavingContactEvent, setIsSavingContactEvent] = useState(false);
  const [isBackfillingListingMedia, setIsBackfillingListingMedia] = useState<string | null>(null);
  const [isRefreshingListingData, setIsRefreshingListingData] = useState<string | null>(null);
  const [listingRefreshConfirmation, setListingRefreshConfirmation] = useState<{
    listingId: string;
    refreshedAt: Date;
    action: CollectorRunResponse["action"];
  } | null>(null);
  const [isReviewingDuplicatePair, setIsReviewingDuplicatePair] = useState<string | null>(null);
  const {
    refreshQueueStatus,
    queuePollDelayRef,
    refreshStaleListingStatus,
    isProcessingAllPortals,
    staleListingRefresh,
    queueStatus,
    gratkaQueueStatus,
    olxQueueStatus,
    nieruchomosciOnlineQueueStatus,
    domiportaQueueStatus,
    maxonQueueStatus,
    adresowoQueueStatus,
    morizonQueueStatus,
    combinedQueueCounts,
    isRetryingFailedQueue,
    isRetryingFailedGratkaQueue,
    isRetryingFailedOlxQueue,
    isRetryingFailedNieruchomosciOnlineQueue,
    isRetryingFailedDomiportaQueue,
    isRetryingFailedMaxonQueue,
    isRetryingFailedAdresowoQueue,
    isRetryingFailedMorizonQueue,
    runCollector,
    collectUrl,
    setCollectUrl,
    isCollecting,
    collectError,
    collectResult,
    runBulkCollector,
    bulkCity,
    setBulkCity,
    bulkStartPage,
    setBulkStartPage,
    bulkPages,
    setBulkPages,
    bulkLimit,
    setBulkLimit,
    isBulkCollecting,
    bulkError,
    bulkResult,
    runRcnImport,
    isImportingRcn,
    rcnError,
    rcnResult,
    queueStatusError,
    queueStatusCheckedAt,
    isRefreshingQueueStatus,
    discoverAllCity,
    discoverAllStartPage,
    setDiscoverAllStartPage,
    discoverAllMaxPages,
    setDiscoverAllMaxPages,
    runDiscoverAllPortals,
    isDiscoveringAllPortals,
    queueLimit,
    setQueueLimit,
    runProcessAllPortals,
    isTogglingListingAutomation,
    stopListingAutomation,
    queueNotice,
    queueError,
    queueErrorAction,
    retryAllFailedQueues,
    resetAllProcessingQueues,
    isResettingProcessingQueue,
    enrichListingsFromStreets,
    isEnrichingListingsFromStreets,
    streetEnrichmentResult,
    runDuplicateAutoMerge,
    isRunningDuplicateAutoMerge,
    duplicateAutoMergeResult,
    runRelistingScan,
    isScanningRelistedListings,
    relistingScanResult,
    duplicateAutoMergeError,
    relistingScanError,
    setCollectError,
  } = useImportController({
    refreshDashboard: async () => {
      duplicateCandidateCache.clear();
      await refreshDashboard();
    },
    applyFilters: refreshListings,
    searchCity: state.status === "ready" ? state.settings.searchContract.city : "",
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem("mieszkania-theme", theme);
    } catch {
      /* Session-only theme. */
    }
  }, [theme]);

  useEffect(() => {
    writeListingsSession({
      activeTab,
      filters: appliedFilters,
      listingSort: appliedListingSort,
      currentListingsPage,
    });
  }, [activeTab, appliedFilters, appliedListingSort, currentListingsPage]);

  useEffect(() => {
    if (!commutesPending || activeTab !== "dashboard") return;
    const timer = setInterval(() => void applyFilters(), 15000);
    return () => clearInterval(timer);
  }, [commutesPending, activeTab, appliedFilters, currentListingsPage, appliedListingSort]);
  useScrollSession(state.status === "ready", location.pathname);
  useEffect(() => {
    void loadInitial();
    return () => initialRequests.cancel();
  }, []);

  useEffect(() => {
    if (state.status !== "ready") return;
    syncListingFromUrl();
  }, [state.status, location.pathname, location.search]);

  useEffect(() => {
    if (state.status !== "ready") return;
    // History can change again before React commits a route transition. Cancel
    // or resume immediately using the actual URL, not a stale rendered location.
    const onHistory = () => syncListingFromUrl();
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, [state.status]);

  useEffect(
    () => () => {
      listingRequest.current?.controller.abort();
      offerNavigationRequest.current?.abort();
      duplicateCandidateCache.clear();
      listRequests.cancel();
      mapRequests.cancel();
    },
    [],
  );

  useEffect(() => {
    if (activeTab !== "backfill") return;
    void refreshStaleListingStatus();
    const staleStatusIntervalId = window.setInterval(() => {
      if (!document.hidden) void refreshStaleListingStatus();
    }, 60_000);
    return () => window.clearInterval(staleStatusIntervalId);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "backfill" && !isProcessingAllPortals) return;
    return startQueueMonitor(
      () => refreshQueueStatus("monitor"),
      () => (isProcessingAllPortals ? 3_000 : queuePollDelayRef.current),
    );
  }, [activeTab, isProcessingAllPortals, staleListingRefresh?.automationPaused]);

  useEffect(() => {
    if (state.status !== "ready") return;
    if (activeTab === "dashboard") void applyFilters();
    return () => {
      listRequests.cancel();
      setIsLoadingListings(false);
    };
  }, [state.status, activeTab]);

  useEffect(() => {
    if (activeTab !== "map") return;
    return () => {
      mapListingsRequested.current = false;
      mapRequests.cancel();
      setMapListings([]);
      setMapListingsError(null);
      setIsLoadingMapListings(false);
    };
  }, [activeTab, mapRequests]);

  useEffect(() => {
    if (state.status !== "ready" || !showingDuplicateGroups) return;
    void loadDuplicateGroups();
    return () => duplicateGroupRequests.cancel();
  }, [state.status, showingDuplicateGroups, duplicateGroupQuery]);

  useEffect(() => {
    if (activeTab !== "stats") return;
    setMarketStatsLoading(true);
    setBuyerStatsStatus("loading");
    const params = new URLSearchParams();
    params.set("period", String(marketStatsPeriod));
    if (marketStatsFilters.minYear) params.set("minYear", marketStatsFilters.minYear);
    if (marketStatsFilters.minArea) params.set("minArea", marketStatsFilters.minArea);
    if (marketStatsFilters.maxArea) params.set("maxArea", marketStatsFilters.maxArea);
    if (marketStatsFilters.elevator) params.set("elevator", "true");
    if (marketStatsFilters.garage) params.set("garage", "true");
    if (marketStatsFilters.storage) params.set("storage", "true");
    if (hasExposureFilter(marketStatsFilters.directions))
      params.set("directions", marketStatsFilters.directions.join(","));
    const controller = new AbortController();
    setMarketStatsError(null);
    void loadStatistics();
    return () => controller.abort();

    async function loadStatistics() {
      let data: MarketStatsResponse;
      try {
        const response = await apiFetch(`${apiBaseUrl}/api/market-stats?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Nie udało się pobrać statystyk rynku.");
        data = await response.json();
      } catch {
        if (!controller.signal.aborted) {
          setMarketStatsError("Nie udało się pobrać statystyk rynku.");
          setMarketStatsLoading(false);
        }
        return;
      }
      if (controller.signal.aborted) return;
      setMarketStats(data);
      setMarketStatsLoading(false);
      if (!hasActiveMarketFilters(marketStatsFilters)) setMarketStatsBaseline(data);

      try {
        const response = await apiFetch(`${apiBaseUrl}/api/market-stats/buyer?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Nie udało się pobrać monitora kupującego.");
        const buyerMarket: NonNullable<MarketStatsResponse["buyerMarket"]> = await response.json();
        if (!controller.signal.aborted) {
          setMarketStats({ ...data, buyerMarket });
          setBuyerStatsStatus("ready");
        }
      } catch {
        if (!controller.signal.aborted) setBuyerStatsStatus("error");
      }
    }
  }, [activeTab, marketStatsFilters, marketStatsPeriod]);

  useEffect(() => {
    if (activeTab !== "stats" || !hasActiveMarketFilters(marketStatsFilters)) return;
    const controller = new AbortController();
    setMarketStatsBaseline(null);
    apiFetch(`${apiBaseUrl}/api/market-stats?period=${marketStatsPeriod}`, {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: MarketStatsResponse | null) => {
        if (data && !controller.signal.aborted) setMarketStatsBaseline(data);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [activeTab, marketStatsPeriod, hasActiveMarketFilters(marketStatsFilters)]);

  if (state.status === "loading") {
    return { status: "loading" as const };
  }

  if (state.status === "error") {
    return {
      status: "error" as const,
      message: state.message,
      retry: () => {
        setState({ status: "loading" });
        void loadInitial();
      },
    };
  }

  const { region, settings } = state;
  const dashboard = dashboardSection.data ?? { market: "", stats: [], listings: [] };
  const upcomingViewings = viewingsSection.data ?? { total: 0, items: [] };
  const statsPriceDelta =
    marketStats && marketStatsBaseline
      ? Math.round(
          marketStats.totals.averagePricePerSqm - marketStatsBaseline.totals.averagePricePerSqm,
        )
      : 0;
  const dashboardListings = applyDreamProfile(dashboard.listings, settings);
  const visibleListings = applyDreamProfile(filteredListings, settings);
  const compareListings = applyDreamProfile(
    resolveCompareListings(compareListingIds, compareSnapshots),
    settings,
  );
  const totalListingsPages = Math.max(1, Math.ceil(listingsTotal / listingsPerPage));
  const offerIds = visibleListings.map((listing) => listing.id);
  const offerIndex = selectedListing ? offerIds.indexOf(selectedListing.id) : -1;
  const offerNavigation =
    offerIndex < 0
      ? null
      : {
          previous: getOfferStep(
            offerIds,
            selectedListing!.id,
            currentListingsPage,
            totalListingsPages,
            -1,
          ),
          next: getOfferStep(
            offerIds,
            selectedListing!.id,
            currentListingsPage,
            totalListingsPages,
            1,
          ),
          position: `Oferta ${offerIndex + 1} z ${offerIds.length} · strona ${currentListingsPage} z ${totalListingsPages}`,
          busy: isNavigatingOffer,
          error: offerNavigationError,
        };
  const listingInsights = buildListingInsights(dashboard.stats, dashboardListings);
  const listingSectionTitle = appliedFilters.archivedOnly
    ? appliedFilters.includeMergedActive
      ? appliedFilters.shortlistedOnly
        ? "Ulubione: archiwalne i połączone aktualne"
        : "Archiwalne i połączone aktualne"
      : appliedFilters.shortlistedOnly
        ? "Archiwalne ulubione"
        : "Oferty archiwalne"
    : appliedFilters.hiddenOnly
      ? "Ukryte oferty"
      : appliedFilters.shortlistedOnly
        ? appliedFilters.includeArchivedFavorites
          ? "Wszystkie ulubione · aktywne i archiwalne"
          : "Ulubione oferty"
        : "Wszystkie oferty";
  const portalQueueRows = [
    { name: "Otodom", status: queueStatus },
    { name: "Gratka", status: gratkaQueueStatus },
    { name: "OLX", status: olxQueueStatus },
    { name: "Nieruchomości-online", status: nieruchomosciOnlineQueueStatus },
    { name: "Domiporta", status: domiportaQueueStatus },
    { name: "Maxon", status: maxonQueueStatus },
    { name: "Adresowo", status: adresowoQueueStatus },
    { name: "Morizon", status: morizonQueueStatus },
  ];
  const nextQueueAttemptAt = getNextQueueAttemptAt(...portalQueueRows.map(({ status }) => status));
  const isQueueBusy =
    isRunningAll ||
    isRunningGratkaAll ||
    isProcessingAllPortals ||
    combinedQueueCounts.processing > 0;
  const isRetryingAnyQueue =
    isRetryingFailedQueue ||
    isRetryingFailedGratkaQueue ||
    isRetryingFailedOlxQueue ||
    isRetryingFailedNieruchomosciOnlineQueue ||
    isRetryingFailedDomiportaQueue ||
    isRetryingFailedMaxonQueue ||
    isRetryingFailedAdresowoQueue ||
    isRetryingFailedMorizonQueue;

  return {
    status: "ready" as const,
    setActiveTab,
    setTheme,
    theme,
    setSettingsSaveError,
    setSettingsOpen,
    activeTab,
    region,
    upcomingViewings,
    dashboardSection,
    viewingsSection,
    hasLoadedListings,
    commutesPending,
    listingsTotal,
    dashboardListings,
    listingInsights,
    openListing,
    marketStatsPeriod,
    marketStatsDraftFilters,
    setMarketStatsPeriod,
    setMarketStatsDraftFilters,
    setMarketStats,
    setMarketStatsFilters,
    marketStatsError,
    marketStatsFilters,
    marketStats,
    marketStatsLoading,
    buyerStatsStatus,
    marketStatsBaseline,
    statsPriceDelta,
    compareListings,
    compareIssues,
    isLoadingCompare,
    comparisonStorageAvailable,
    refreshComparison,
    removeFromCompare,
    mortgageDraft,
    duplicateGroupData,
    duplicateGroupQuery,
    setDuplicateGroupQuery,
    duplicateError,
    duplicateAction,
    loadDuplicateGroups,
    isLoadingDuplicateGroups,
    unmergeDuplicate,
    dissolveDuplicateGroup: (groupId: string, memberIds: string[]) =>
      saveDuplicateSeparation(groupId, "dissolve", { groupId, memberIds }),
    confirmDuplicateGroup,
    runCollector,
    collectUrl,
    setCollectUrl,
    isCollecting,
    collectError,
    collectResult,
    runBulkCollector,
    bulkCity,
    setBulkCity,
    bulkStartPage,
    setBulkStartPage,
    bulkPages,
    setBulkPages,
    bulkLimit,
    setBulkLimit,
    isBulkCollecting,
    bulkError,
    bulkResult,
    runRcnImport,
    isImportingRcn,
    rcnError,
    rcnResult,
    isQueueBusy,
    combinedQueueCounts,
    queueStatusError,
    queueStatusCheckedAt,
    staleListingRefresh,
    refreshQueueStatus,
    refreshStaleListingStatus,
    isRefreshingQueueStatus,
    discoverAllCity,
    discoverAllStartPage,
    setDiscoverAllStartPage,
    discoverAllMaxPages,
    setDiscoverAllMaxPages,
    runDiscoverAllPortals,
    isDiscoveringAllPortals,
    nextQueueAttemptAt,
    queueLimit,
    setQueueLimit,
    runProcessAllPortals,
    isTogglingListingAutomation,
    isProcessingAllPortals,
    stopListingAutomation,
    queueNotice,
    queueError,
    queueErrorAction,
    portalQueueRows,
    retryAllFailedQueues,
    isRetryingAnyQueue,
    resetAllProcessingQueues,
    isResettingProcessingQueue,
    enrichListingsFromStreets,
    isEnrichingListingsFromStreets,
    streetEnrichmentResult,
    runDuplicateAutoMerge,
    isRunningDuplicateAutoMerge,
    duplicateAutoMergeResult,
    runRelistingScan,
    isScanningRelistedListings,
    relistingScanResult,
    duplicateAutoMergeError,
    relistingScanError,
    filtersPanelCollapsed,
    mobileFiltersOpen,
    setMobileFiltersOpen,
    listingSectionTitle,
    filters,
    appliedFilters,
    appliedListingSort,
    hasUnappliedFilters:
      createListingsQuery(filters, 1, listingSort) !==
      createListingsQuery(appliedFilters, 1, appliedListingSort),
    listingsError,
    retryListings: () =>
      applyFilters(
        lastListingsQuery.current.filters,
        lastListingsQuery.current.page,
        lastListingsQuery.current.sort,
      ),
    setFilters,
    applyFilters,
    listingSort,
    setListingSort,
    isLoadingListings,
    setFiltersPanelCollapsed,
    listingsMainRef,
    visibleListings,
    toggleShortlist,
    isUpdatingShortlist,
    currentListingsPage,
    totalListingsPages,
    mapListings,
    selectedListing,
    offerNavigation,
    navigateOffer,
    settings,
    isLoadingMapListings,
    mapListingsError,
    loadMapListings,
    selectedListingDuplicateCandidates,
    closeListing,
    setSelectedListing,
    reviewDuplicatePair,
    dismissListing,
    archiveListing,
    compareListingIds,
    toggleCompareListing,
    isDismissingListing,
    isArchivingListing,
    isLoadingDuplicateCandidates,
    isReviewingDuplicatePair,
    saveListingManual,
    saveListingContactEvent,
    scheduleViewing,
    deleteViewing,
    runListingMediaBackfill,
    refreshListingFromSource,
    listingRefreshConfirmation,
    isBackfillingListingMedia,
    isRefreshingListingData,
    isSavingListingManual,
    isSavingContactEvent,
    isLoadingListingInsights,
    loadListingInsights,
    setMortgageDraft,
    listingOpenError,
    isOpeningListing,
    settingsOpen,
    saveSettings,
    isSavingSettings,
    settingsSaveError,
  };

  async function loadInitial() {
    await initialRequests.run(
      (signal) =>
        loadWorkspaceBootstrap((path) =>
          apiFetch(apiBaseUrl + path, {
            signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
          }),
        ),
      {
        start: () => setState({ status: "loading" }),
        success: (data) => setState({ status: "ready", ...data }),
        error: (error) =>
          setState({
            status: "error",
            message:
              error instanceof Error ? error.message : "Nie udało się pobrać ustawień aplikacji.",
          }),
        finish: () => {},
      },
    );
  }

  async function refreshListings() {
    if (activeTab === "dashboard") await applyFilters();
  }

  async function refreshMapListings() {
    if (activeTab === "map" && mapListingsRequested.current) await loadMapListings();
  }

  async function applyFilters(
    nextFilters = appliedFilters,
    nextPage = currentListingsPage,
    nextSort = appliedListingSort,
  ) {
    const shouldScrollToListingTop = nextPage !== currentListingsPage;
    lastListingsQuery.current = { filters: nextFilters, page: nextPage, sort: nextSort };
    await listRequests.run(
      async (signal) => {
        const response = await apiFetch(
          `${apiBaseUrl}/api/listings?${createListingsQuery(nextFilters, nextPage, nextSort)}`,
          { signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]) },
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return (await response.json()) as ListingsResponse;
      },
      {
        start: () => {
          setIsLoadingListings(true);
          setListingsError(null);
        },
        success: (data) => {
          setHasLoadedListings(true);
          setFilteredListings(data.items);
          setListingsTotal(data.total);
          setCommutesPending(data.commutesPending ?? 0);
          setAppliedFilters(nextFilters);
          setAppliedListingSort(nextSort);
          setCurrentListingsPage(nextPage);
          if (shouldScrollToListingTop)
            requestAnimationFrame(() => {
              listingsMainRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            });
        },
        error: () =>
          setListingsError(
            hasLoadedListings
              ? "Nie udało się odświeżyć ofert. Wyniki i licznik pozostają z ostatniego udanego odczytu."
              : "Nie udało się pobrać ofert. Ponów odczyt; brak wyników nie oznacza pustej bazy.",
          ),
        finish: () => setIsLoadingListings(false),
      },
    );
  }

  async function loadMapListings() {
    mapListingsRequested.current = true;
    await mapRequests.run(
      async (signal) => {
        const response = await apiFetch(`${apiBaseUrl}/api/listings/map`, {
          signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return (await response.json()) as MapListing[];
      },
      {
        start: () => {
          setIsLoadingMapListings(true);
          setMapListingsError(null);
        },
        success: setMapListings,
        error: () =>
          setMapListingsError(
            "Nie udało się pobrać ofert na mapę. Widoczne wcześniej oferty mogą być nieaktualne; pusta mapa nie oznacza braku ofert.",
          ),
        finish: () => setIsLoadingMapListings(false),
      },
    );
  }

  async function loadDuplicateGroups() {
    if (!showingDuplicateGroups) return;
    const { page, sort, search, source, onlyConflicts } = duplicateGroupQuery;
    const query = new URLSearchParams({
      summary: "true",
      limit: "20",
      page: String(page),
      sort,
      search,
      source,
      onlyConflicts: String(onlyConflicts),
    });
    return duplicateGroupRequests.run(
      async (signal) => {
        const response = await apiFetch(`${apiBaseUrl}/api/duplicates/groups?${query}`, { signal });
        if (!response.ok) throw new Error("Nie udało się pobrać grup duplikatów.");
        return (await response.json()) as DuplicateGroupsResponse;
      },
      {
        start: () => {
          setIsLoadingDuplicateGroups(true);
          setDuplicateError(null);
        },
        success: setDuplicateGroupData,
        error: (error) =>
          setDuplicateError(error instanceof Error ? error.message : "Błąd odczytu duplikatów."),
        finish: () => setIsLoadingDuplicateGroups(false),
      },
    );
  }

  async function unmergeDuplicate(primaryListingId: string, duplicateListingId: string) {
    return saveDuplicateSeparation(primaryListingId, "unmerge", {
      primaryListingId,
      duplicateListingId,
    });
  }
  async function saveDuplicateSeparation(
    actionId: string,
    operation: "unmerge" | "dissolve",
    body: object,
  ) {
    if (duplicateAction) return false;
    setDuplicateAction(actionId);
    setDuplicateError(null);
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/duplicates/${operation}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === 409)
        throw new Error("Skład grupy zmienił się. Odśwież listę przed rozłączeniem.");
      if (!response.ok)
        throw new Error("Nie udało się rozłączyć ofert. Odśwież grupy i spróbuj ponownie.");
      duplicateCandidateCache.clear();
      await Promise.all([
        loadDuplicateGroups(),
        refreshDashboard(),
        refreshMapListings(),
        applyFilters(appliedFilters, currentListingsPage, appliedListingSort),
        ...(selectedListing ? [openListing(selectedListing.id, false, true)] : []),
      ]);
      return true;
    } catch (error) {
      setDuplicateError(error instanceof Error ? error.message : "Błąd rozłączania.");
      return false;
    } finally {
      setDuplicateAction(null);
    }
  }

  async function confirmDuplicateGroup(primaryListingId: string) {
    if (duplicateAction) return;
    setDuplicateAction(primaryListingId);
    setDuplicateError(null);
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/duplicates/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ primaryListingId }),
      });
      if (!response.ok) throw new Error("Nie udało się zatwierdzić grupy.");
      duplicateCandidateCache.clear();
      await loadDuplicateGroups();
    } catch (error) {
      setDuplicateError(error instanceof Error ? error.message : "Błąd zatwierdzania.");
    } finally {
      setDuplicateAction(null);
    }
  }

  function syncListingFromUrl() {
    const id = new URLSearchParams(window.location.search).get("listing");
    if (id) {
      if (listingRequest.current?.id !== id) void openListing(id, false);
    } else {
      cancelListingRequests();
      setSelectedListing(null);
      setListingOpenError(null);
    }
  }

  function cancelListingRequests() {
    duplicateCandidatesLoadVersion.current += 1;
    offerNavigationRequest.current?.abort();
    offerNavigationRequest.current = null;
    setIsNavigatingOffer(false);
    listingRequest.current?.controller.abort();
    listingRequest.current = null;
    setIsOpeningListing(false);
    setIsLoadingListingInsights(false);
    setIsLoadingDuplicateCandidates(false);
    setSelectedListingDuplicateCandidates([]);
  }

  function closeListing() {
    cancelListingRequests();
    setSelectedListing(null);
    setListingOpenError(null);
    void navigate(listingHref(null));
  }

  async function navigateOffer(direction: -1 | 1) {
    if (!selectedListing || offerNavigationRequest.current) return;
    const step = getOfferStep(
      offerIds,
      selectedListing.id,
      currentListingsPage,
      totalListingsPages,
      direction,
    );
    if (!step) return;
    cancelListingRequests();
    const controller = new AbortController();
    offerNavigationRequest.current = controller;
    const { signal } = controller;
    setIsNavigatingOffer(true);
    setOfferNavigationError(null);
    try {
      let pageData: ListingsResponse | undefined;
      let targetId = step.listingId;
      if (!targetId) {
        const response = await apiFetch(
          `${apiBaseUrl}/api/listings?${createListingsQuery(appliedFilters, step.page, appliedListingSort)}`,
          { signal },
        );
        if (!response.ok) throw new Error("Nie udało się wczytać strony ofert. Spróbuj ponownie.");
        pageData = (await response.json()) as ListingsResponse;
        targetId = (step.edge === "first" ? pageData.items[0] : pageData.items.at(-1))?.id;
        if (!targetId) throw new Error("Ta strona nie zawiera już ofert. Odśwież listę wyników.");
      }
      listingRequest.current = { id: targetId, controller };
      const response = await apiFetch(
        `${apiBaseUrl}/api/listings/${encodeURIComponent(targetId)}`,
        { signal },
      );
      if (!response.ok) throw new Error("Nie udało się wczytać oferty. Spróbuj ponownie.");
      const detail = (await response.json()) as ListingDetail;
      if (signal.aborted) return;
      if (pageData) {
        setFilteredListings(pageData.items);
        setListingsTotal(pageData.total);
        setCurrentListingsPage(step.page);
      }
      setSelectedListing(detail);
      setCompareSnapshots((current) =>
        current.map((listing) => (listing.id === detail.id ? detail : listing)),
      );
      setDuplicateError(null);
      void navigate(listingHref(detail.id));
      void loadListingInsights(detail.id, false, signal);
      void loadDuplicateCandidates(detail.id, signal);
    } catch (error) {
      if (!signal.aborted)
        setOfferNavigationError(
          error instanceof Error ? error.message : "Błąd przechodzenia między ofertami.",
        );
    } finally {
      if (offerNavigationRequest.current === controller) {
        offerNavigationRequest.current = null;
        setIsNavigatingOffer(false);
      }
    }
  }

  async function openListing(listingId: string, updateUrl = true, keepOpen = false) {
    cancelListingRequests();
    const controller = new AbortController();
    listingRequest.current = { id: listingId, controller };
    const { signal } = controller;
    if (!keepOpen) {
      window.dispatchEvent(new Event("mieszkania:open-listing"));
      setDuplicateError(null);
    }
    if (!keepOpen) setSelectedListing(null);
    setIsOpeningListing(true);
    setListingOpenError(null);
    if (updateUrl) void navigate(listingHref(listingId));
    try {
      const response = await apiFetch(
        `${apiBaseUrl}/api/listings/${encodeURIComponent(listingId)}`,
        {
          signal,
        },
      );
      if (!response.ok)
        throw new Error(
          response.status === 404
            ? "Nie znaleziono tej oferty w tej lokalnej bazie."
            : "Nie udało się otworzyć oferty. Spróbuj ponownie.",
        );
      const detail = (await response.json()) as ListingDetail;
      if (signal.aborted) return;
      setSelectedListing(detail);
      setCompareSnapshots((current) =>
        current.map((listing) => (listing.id === detail.id ? detail : listing)),
      );
      void loadListingInsights(detail.id, false, signal);
      void loadDuplicateCandidates(detail.id, signal);
    } catch (error) {
      if (!signal.aborted)
        setListingOpenError(
          error instanceof Error ? error.message : "Nie udało się otworzyć oferty.",
        );
    } finally {
      if (!signal.aborted) setIsOpeningListing(false);
    }
  }

  async function loadDuplicateCandidates(
    listingId: string,
    signal = listingRequest.current?.controller.signal,
  ) {
    const version = ++duplicateCandidatesLoadVersion.current;
    const current = () =>
      !signal?.aborted &&
      version === duplicateCandidatesLoadVersion.current &&
      listingRequest.current?.id === listingId;
    const cached = duplicateCandidateCache.peek(listingId);
    if (cached !== undefined) {
      if (current()) {
        setSelectedListingDuplicateCandidates(cached);
        setIsLoadingDuplicateCandidates(false);
      }
      return;
    }
    setIsLoadingDuplicateCandidates(true);
    try {
      const items = await duplicateCandidateCache.load(listingId);
      if (current()) setSelectedListingDuplicateCandidates(items);
    } catch (error) {
      if (current()) setSelectedListingDuplicateCandidates([]);
    } finally {
      if (current()) setIsLoadingDuplicateCandidates(false);
    }
  }

  async function loadListingInsights(
    listingId: string,
    force = false,
    signal = listingRequest.current?.controller.signal,
  ) {
    setIsLoadingListingInsights(true);
    try {
      const response = await apiFetch(
        `${apiBaseUrl}/api/listings/${encodeURIComponent(listingId)}/insights${force ? "?refresh=true" : ""}`,
        { signal },
      );
      if (!response.ok) throw new Error("INSIGHTS_HTTP_" + response.status);
      const insights = (await response.json()) as Pick<
        ListingDetail,
        "commutes" | "amenities" | "amenityAnalysis"
      >;
      if (signal?.aborted) return;
      setSelectedListing((current) =>
        current?.id === listingId ? { ...current, ...insights } : current,
      );
    } catch (error) {
      // Optional enrichment must never reopen a dismissed offer or reject globally.
      if (!signal?.aborted)
        setSelectedListing((current) =>
          current?.id !== listingId
            ? current
            : {
                ...current,
                amenityAnalysis:
                  current.amenityAnalysis?.status === "available"
                    ? {
                        ...current.amenityAnalysis,
                        stale: true,
                        message: "Odświeżenie nie powiodło się. Pokazujemy zapisaną analizę.",
                      }
                    : {
                        status: "unavailable",
                        source: "OpenStreetMap",
                        radiusMeters: 2000,
                        plannedFacilities: [],
                        message:
                          "Nie udało się pobrać analizy z API. Sprawdź połączenie z aplikacją i spróbuj ponownie.",
                      },
              },
        );
    } finally {
      if (!signal?.aborted) setIsLoadingListingInsights(false);
    }
  }

  async function toggleShortlist(listingId: string, shortlisted: boolean) {
    setIsUpdatingShortlist(listingId);
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/listings/${listingId}/shortlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shortlisted }),
      });
      if (!response.ok) return;

      setFilteredListings((current) =>
        current.map((listing) =>
          listing.id === listingId ? { ...listing, isShortlisted: shortlisted } : listing,
        ),
      );
      dashboardSection.updateData((current) => ({
        ...current,
        listings: current.listings.map((listing) =>
          listing.id === listingId ? { ...listing, isShortlisted: shortlisted } : listing,
        ),
      }));
      setSelectedListing((current) =>
        current?.id === listingId ? { ...current, isShortlisted: shortlisted } : current,
      );
    } finally {
      setIsUpdatingShortlist(null);
    }
  }

  async function saveSettings(nextSettings: FamilySettings) {
    setIsSavingSettings(true);
    setSettingsSaveError(null);
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/settings/family`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextSettings),
      });
      if (!response.ok) {
        const details = await response.text();
        throw new Error(details || `API zwróciło błąd ${response.status}.`);
      }
      const saved = (await response.json()) as FamilySettings;
      const missingLocations = nextSettings.dreamProfile.preferredDistricts.filter(
        (location) => !saved.dreamProfile.preferredDistricts.includes(location),
      );
      if (missingLocations.length > 0) {
        throw new Error(`Nie zapisano lokalizacji: ${missingLocations.join(", ")}.`);
      }
      setState((current) =>
        current.status === "ready" ? { ...current, settings: saved } : current,
      );
      await Promise.all([
        refreshDashboard(),
        refreshListings(),
        ...(activeTab === "map" ? [refreshMapListings()] : []),
      ]);
      setSettingsOpen(false);
    } catch (error) {
      setSettingsSaveError(
        error instanceof Error ? error.message : "Nie udało się zapisać ustawień.",
      );
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function saveListingManual(manual: ListingDetail["manual"]) {
    if (!selectedListing) return;
    setIsSavingListingManual(true);
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/listings/${selectedListing.id}/manual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(manual),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.message ?? "Nie udało się zapisać ustaleń. Spróbuj ponownie.");
      }
      const detail = (await response.json()) as ListingDetail;
      setSelectedListing((current) => (current?.id === detail.id ? detail : current));
      setMapListings((current) =>
        current.map((listing) => (listing.id === detail.id ? { ...listing, ...detail } : listing)),
      );
      setCompareSnapshots((current) =>
        current.map((listing) => (listing.id === detail.id ? detail : listing)),
      );
      await refreshListings();
    } finally {
      setIsSavingListingManual(false);
    }
  }

  async function saveListingContactEvent(event: {
    eventType: ListingContactEventType;
    occurredAt: string;
    title?: string;
    notes?: string;
    contactName?: string;
    amount?: number;
  }) {
    if (!selectedListing) return;
    setIsSavingContactEvent(true);
    try {
      const response = await apiFetch(
        `${apiBaseUrl}/api/listings/${selectedListing.id}/contact-events`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(event),
        },
      );
      if (!response.ok) return;
      const detail = (await response.json()) as ListingDetail;
      setSelectedListing(detail);
      setCompareSnapshots((current) =>
        current.map((listing) => (listing.id === detail.id ? detail : listing)),
      );
      await Promise.all([refreshDashboard(), refreshUpcomingViewings(), refreshListings()]);
    } finally {
      setIsSavingContactEvent(false);
    }
  }

  function toggleCompareListing(listingId: string) {
    const snapshot = [
      ...visibleListings,
      ...dashboardListings,
      ...(selectedListing ? [selectedListing] : []),
    ].find((l) => l.id === listingId);
    if (snapshot)
      setCompareSnapshots((current) => [
        ...current.filter((l) => l.id !== listingId && compareListingIds.includes(l.id)),
        snapshot,
      ]);
    setCompareListingIds((current) => {
      if (current.includes(listingId)) {
        return current.filter((id) => id !== listingId);
      }

      if (current.length >= 5) {
        return [...current.slice(1), listingId];
      }

      return [...current, listingId];
    });
  }

  function removeFromCompare(listingId: string) {
    setCompareListingIds((current) => current.filter((id) => id !== listingId));
  }

  async function scheduleViewing(input: {
    listingId: string;
    scheduledAt: string;
    notes?: string;
  }) {
    const response = await apiFetch(`${apiBaseUrl}/api/listings/${input.listingId}/viewing`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scheduledAt: input.scheduledAt,
        notes: input.notes,
        status: "scheduled",
      }),
    });
    if (!response.ok) return;
    await Promise.all([
      openListing(input.listingId),
      refreshDashboard(),
      refreshUpcomingViewings(),
      refreshListings(),
    ]);
  }

  async function deleteViewing(listingId: string) {
    const response = await apiFetch(`${apiBaseUrl}/api/listings/${listingId}/viewing`, {
      method: "DELETE",
    });
    if (!response.ok) return;
    await Promise.all([
      openListing(listingId),
      refreshDashboard(),
      refreshUpcomingViewings(),
      refreshListings(),
    ]);
  }

  async function dismissListing(listingId: string) {
    setIsDismissingListing(listingId);
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/listings/${listingId}/dismiss`, {
        method: "POST",
      });
      if (!response.ok) throw new Error(`Dismiss listing failed with status ${response.status}`);
      setSelectedListing(null);
      setCompareListingIds((current) => current.filter((id) => id !== listingId));
      await Promise.all([refreshDashboard(), refreshListings(), refreshMapListings()]);
    } finally {
      setIsDismissingListing(null);
    }
  }

  async function archiveListing(listingId: string) {
    setIsArchivingListing(listingId);
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/listings/${listingId}/archive`, {
        method: "POST",
      });
      if (!response.ok) throw new Error(`Archive listing failed with status ${response.status}`);
      setSelectedListing(null);
      setCompareListingIds((current) => current.filter((id) => id !== listingId));
      await Promise.all([refreshDashboard(), refreshListings(), refreshMapListings()]);
    } finally {
      setIsArchivingListing(null);
    }
  }

  async function runListingMediaBackfill(listingId: string) {
    setIsBackfillingListingMedia(listingId);
    try {
      const response = await apiFetch(`${apiBaseUrl}/api/listings/${listingId}/media/backfill`, {
        method: "POST",
      });
      if (!response.ok)
        throw new Error(`Listing media backfill failed with status ${response.status}`);
      await response.json();
      await Promise.all([refreshDashboard(), refreshListings(), openListing(listingId)]);
    } catch (error) {
      setMediaBackfillError(
        error instanceof Error ? error.message : "Listing media backfill failed.",
      );
    } finally {
      setIsBackfillingListingMedia(null);
    }
  }

  async function refreshListingFromSource(
    listing: Pick<ListingDetail, "id" | "canonicalUrl" | "sourceLabel">,
  ) {
    if (!listing.canonicalUrl) {
      setCollectError("Oferta nie ma zapisanego URL-a źródłowego.");
      return;
    }

    setIsRefreshingListingData(listing.id);
    setCollectError(null);
    try {
      const refreshedAt = new Date();
      const endpoint = resolveCollectorEndpoint(listing.canonicalUrl);
      const response = await apiFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: listing.canonicalUrl,
          ...(isGratkaUrl(listing.canonicalUrl) ? { refreshMode: "price_only" } : {}),
        }),
      });
      if (!response.ok) throw new Error(`Listing refresh failed with status ${response.status}`);
      const result = (await response.json()) as CollectorRunResponse;
      duplicateCandidateCache.clear();
      setListingRefreshConfirmation({ listingId: listing.id, refreshedAt, action: result.action });
      await Promise.all([
        refreshDashboard(),
        applyFilters(appliedFilters, currentListingsPage, appliedListingSort),
        openListing(listing.id),
      ]);
    } catch (error) {
      setCollectError(error instanceof Error ? error.message : "Listing refresh failed.");
    } finally {
      setIsRefreshingListingData(null);
    }
  }

  async function reviewDuplicatePair(
    pair: DuplicateCandidate,
    status: "same_listing" | "different_listing",
  ) {
    setIsReviewingDuplicatePair(pair.pairKey);
    setDuplicateError(null);
    try {
      const result = await saveDuplicateReview({ pair, status });
      if (!result) return;
      duplicateCandidateCache.clear();
      window.dispatchEvent(
        new CustomEvent("mieszkania:duplicate-reviewed", { detail: { pair, status } }),
      );
      if (status === "different_listing") {
        setSelectedListingDuplicateCandidates((current) =>
          current.filter((candidate) => candidate.pairKey !== pair.pairKey),
        );
        return;
      }
      if (!selectedListing) return;

      await openListing(result.primaryListingId ?? selectedListing.id, false, true);
      await refreshDashboard();
      await applyFilters(appliedFilters, currentListingsPage, appliedListingSort);
    } catch (error) {
      setDuplicateError(error instanceof Error ? error.message : "Błąd zapisywania decyzji.");
    } finally {
      setIsReviewingDuplicatePair(null);
    }
  }
}

export type WorkspaceState = Extract<
  ReturnType<typeof useWorkspaceController>,
  { status: "ready" }
>;
