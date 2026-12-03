import type { Pool } from "pg";
import {
  rcnAreaTolerance,
  rcnLookbackMonths,
  type RcnListingComparison,
  type RcnListingReference,
  type RcnListingStatistics,
  type RcnMarket,
  type RcnPeriodMonths,
  type RcnPriceSample,
  type RcnRadius,
  type RcnScope,
} from "@mieszkania/shared";
import {
  normalizePolish,
  normalizeStreetName,
  splitStreetAndBuilding,
} from "../geography/address-normalization";

type Listing = {
  id: string;
  city: string;
  street?: string;
  market?: RcnMarket;
  areaSqm: number;
  offerPrice?: number;
  latitude?: number;
  longitude?: number;
  coordinateAccuracy?: "exact" | "approximate";
};

const numericParts = (value: string) => value.match(/\d+/g)?.join(" ") ?? "";

const comparableFlats = `t.city_normalized = 'warszawa'
  and t.market_type = l.market
  and t.property_type in ('lokal mieszkalny','mieszkalna')
  and t.transaction_date between current_date - make_interval(months => $2) and current_date
  and t.price_per_sqm between 3000 and 50000`;

const similarArea = `t.area_sqm between l."areaSqm" * (1 - $3::numeric) and l."areaSqm" * (1 + $3::numeric)`;

const isComparableListing = (listing: Listing) =>
  normalizePolish(listing.city.trim()) === "warszawa" && Boolean(listing.market);

const hasCoordinates = (listing: Listing) =>
  Number.isFinite(listing.latitude) && Number.isFinite(listing.longitude);

const estimatePrice = (average: number | undefined, areaSqm: number) =>
  average != null && areaSqm > 0 ? Math.round(average * areaSqm) : undefined;

type Queryable = Pick<Pool, "query">;

export async function getRcnStatistics(
  db: Queryable,
  listings: Listing[],
  months: RcnPeriodMonths = rcnLookbackMonths,
  scope: RcnScope = "street",
): Promise<Map<string, RcnListingStatistics>> {
  const candidates = listings.filter(isComparableListing);
  const comparisons =
    scope === "street" ? await getRcnComparisons(db, candidates, months) : undefined;
  const radiusReferences =
    scope === "street" ? undefined : await getRcnRadiusReferences(db, candidates, scope, months);
  const statistics = new Map<string, RcnListingStatistics>();
  for (const { id } of candidates) {
    const comparison = comparisons?.get(id);
    const reference = comparison ? getRcnStreetReference(comparison) : radiusReferences?.get(id);
    statistics.set(id, { comparison, reference });
  }

  const missingLocalAverage = candidates.filter(
    ({ id }) => statistics.get(id)?.reference?.averagePricePerSqm == null,
  );
  if (scope !== "500") {
    const nearby = await getRcnRadiusReferences(db, missingLocalAverage, "500", months);
    for (const [id, reference] of nearby) {
      if (reference.averagePricePerSqm == null) continue;
      statistics.set(id, {
        ...statistics.get(id),
        reference: { ...reference, fallbackFrom: scope },
      });
    }
  }

  const missingNearbyAverage = missingLocalAverage.filter(
    ({ id }) => statistics.get(id)?.reference?.averagePricePerSqm == null,
  );
  if (missingNearbyAverage.length) {
    const samples = await getRcnCitySamples(db, missingNearbyAverage, months);
    for (const { id, city, market, areaSqm } of missingNearbyAverage) {
      const sample = market && samples.get(market);
      if (!sample) continue;
      statistics.set(id, {
        ...statistics.get(id),
        reference: {
          scope: "city",
          label: city,
          fallbackFrom: scope,
          count: sample.count,
          averagePricePerSqm: sample.average,
          estimatedPrice: estimatePrice(sample.average, areaSqm),
        },
      });
    }
  }
  return statistics;
}

async function getRcnComparisons(db: Queryable, listings: Listing[], months: RcnPeriodMonths) {
  const candidates = listings.flatMap((listing) => {
    if (!listing.street || !listing.market) return [];
    const address = splitStreetAndBuilding(listing.street);
    const streetKey = normalizeStreetName(address?.name);
    if (!address || !streetKey) return [];
    return [
      {
        ...listing,
        street: address.name,
        streetKey,
        streetNumbers: numericParts(address.name),
        buildingNumber: address.building ?? undefined,
        market: listing.market,
      },
    ];
  });
  const comparisons = new Map<string, RcnListingComparison>();
  if (!candidates.length) return comparisons;

  const { rows } = await db.query<{
    id: string;
    street_sample: RcnPriceSample;
    building_sample: RcnPriceSample;
  }>(
    `select l.id, sample.street_sample, sample.building_sample
      from jsonb_to_recordset($1::jsonb) as l(
        id text, "streetKey" text, "streetNumbers" text, "buildingNumber" text,
        market market_type, "areaSqm" numeric
      )
      cross join lateral (
        select jsonb_build_object(
          'count', count(*),
          'similarAreaCount', count(*) filter (where similar_area),
          'similarAreaAveragePricePerSqm', avg(price_per_sqm) filter (where similar_area),
          'averagePricePerSqm', avg(price_per_sqm),
          'medianPricePerSqm', percentile_cont(0.5) within group (order by price_per_sqm),
          'latestTransaction', max(transaction_date)
        ) as street_sample,
        jsonb_build_object(
          'count', count(*) filter (where same_building),
          'similarAreaCount', count(*) filter (where same_building and similar_area),
          'similarAreaAveragePricePerSqm', avg(price_per_sqm) filter (where same_building and similar_area),
          'averagePricePerSqm', avg(price_per_sqm) filter (where same_building),
          'medianPricePerSqm', percentile_cont(0.5) within group (order by price_per_sqm) filter (where same_building),
          'latestTransaction', max(transaction_date) filter (where same_building)
        ) as building_sample
        from (
          select t.price_per_sqm, t.transaction_date, t.building_number = l."buildingNumber" as same_building,
            (${similarArea}) as similar_area
          from transaction_rcn t
          where ${comparableFlats}
            and t.street_normalized = l."streetKey"
            and trim(regexp_replace(t.street, '[^0-9]+', ' ', 'g')) = l."streetNumbers"
        ) matched
      ) sample`,
    [JSON.stringify(candidates), months, rcnAreaTolerance],
  );
  const samples = new Map(rows.map((row) => [row.id, row]));
  for (const { id, street, buildingNumber, areaSqm, offerPrice, market } of candidates) {
    const row = samples.get(id);
    if (!row) continue;
    comparisons.set(id, {
      street,
      buildingNumber,
      areaSqm,
      offerPrice,
      market,
      months,
      streetSample: row.street_sample,
      buildingSample: buildingNumber ? row.building_sample : undefined,
    });
  }
  return comparisons;
}

function getRcnStreetReference(comparison: RcnListingComparison): RcnListingReference {
  const sample = comparison.streetSample;
  const average = sample.averagePricePerSqm ?? undefined;
  return {
    scope: "street",
    count: sample.count,
    averagePricePerSqm: average,
    estimatedPrice: estimatePrice(average, comparison.areaSqm),
  };
}

async function getRcnRadiusReferences(
  db: Queryable,
  listings: Listing[],
  radius: RcnRadius,
  months: RcnPeriodMonths,
) {
  const references = new Map<string, RcnListingReference>();
  if (!listings.length) return references;
  const radiusMeters = Number(radius);
  const geocoded = listings.filter(hasCoordinates);
  const { rows } = geocoded.length
    ? await db.query<{ id: string; count: number; average: number | null }>(
        `select l.id, sample.count, sample.average
     from jsonb_to_recordset($1::jsonb) as l(
       id text, market market_type, latitude numeric, longitude numeric
     )
     cross join lateral (
       select count(*)::int as count, avg(t.price_per_sqm)::double precision as average
       from transaction_rcn t
       where ${comparableFlats}
         and t.latitude between l.latitude - $3::numeric / 110000 and l.latitude + $3::numeric / 110000
         and t.longitude between
           l.longitude - $3::numeric / (110000 * cos(radians(l.latitude))::numeric) and
           l.longitude + $3::numeric / (110000 * cos(radians(l.latitude))::numeric)
         and (
           power(sin(radians(t.latitude - l.latitude) / 2), 2)
           + cos(radians(l.latitude)) * cos(radians(t.latitude))
             * power(sin(radians(t.longitude - l.longitude) / 2), 2)
         ) <= power(sin($3::double precision / (2 * 6371008.8)), 2)
     ) sample`,
        [JSON.stringify(geocoded), months, radiusMeters],
      )
    : { rows: [] };
  const samples = new Map(rows.map((row) => [row.id, row]));
  for (const listing of listings) {
    const sample = samples.get(listing.id);
    const hasPin = hasCoordinates(listing);
    const average = sample?.average ?? undefined;
    references.set(listing.id, {
      scope: "radius",
      radiusMeters,
      count: hasPin ? (sample?.count ?? 0) : null,
      approximatePin: hasPin && listing.coordinateAccuracy !== "exact",
      averagePricePerSqm: average,
      estimatedPrice: estimatePrice(average, listing.areaSqm),
    });
  }
  return references;
}

async function getRcnCitySamples(db: Queryable, listings: Listing[], months: RcnPeriodMonths) {
  const markets = [...new Set(listings.map(({ market }) => market))];
  const { rows } = await db.query<{
    market: RcnMarket;
    count: number;
    average: number;
  }>(
    `select t.market_type as market,
       count(*)::int as count, avg(t.price_per_sqm)::double precision as average
     from transaction_rcn t
     join unnest($1::market_type[]) as l(market) on t.market_type = l.market
     where ${comparableFlats}
     group by t.market_type`,
    [markets, months],
  );
  return new Map(rows.map((sample) => [sample.market, sample]));
}
