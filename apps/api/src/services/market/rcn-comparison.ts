import type { Pool } from "pg";
import {
  rcnAreaTolerance,
  rcnLookbackMonths,
  rcnMinimumSample,
  type RcnListingComparison,
  type RcnListingReference,
  type RcnMarket,
  type RcnPeriodMonths,
  type RcnPriceSample,
  type RcnRadius,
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
  normalizePolish(listing.city) === "warszawa" && Boolean(listing.market) && listing.areaSqm > 0;

export async function getRcnComparisons(
  db: Pool,
  listings: Listing[],
  months: RcnPeriodMonths = rcnLookbackMonths,
) {
  const candidates = listings.flatMap((listing) => {
    if (!isComparableListing(listing) || !listing.street || !listing.market) return [];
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

export function getRcnStreetReference(
  comparison?: RcnListingComparison,
): RcnListingReference | undefined {
  if (!comparison) return;
  const sample = comparison.streetSample;
  if (sample.count < rcnMinimumSample || sample.averagePricePerSqm == null) return;
  return {
    scope: "street",
    count: sample.count,
    averagePricePerSqm: sample.averagePricePerSqm,
    estimatedPrice: Math.round(sample.averagePricePerSqm * comparison.areaSqm),
  };
}

export async function getRcnRadiusReferences(db: Pool, listings: Listing[], radius: RcnRadius) {
  const references = new Map<string, RcnListingReference>();
  const candidates = listings.filter(isComparableListing);
  if (!candidates.length) return references;
  const radiusMeters = Number(radius);
  const { rows } = await db.query<{ id: string; count: number; average: number | null }>(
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
    [JSON.stringify(candidates), rcnLookbackMonths, radiusMeters],
  );
  const samples = new Map(rows.map((row) => [row.id, row]));
  for (const listing of candidates) {
    const sample = samples.get(listing.id);
    const hasPin = Number.isFinite(listing.latitude) && Number.isFinite(listing.longitude);
    const average = sample && sample.count >= rcnMinimumSample ? sample.average : null;
    references.set(listing.id, {
      scope: "radius",
      radiusMeters,
      count: hasPin ? (sample?.count ?? 0) : null,
      approximatePin: hasPin && listing.coordinateAccuracy !== "exact",
      averagePricePerSqm: average ?? undefined,
      estimatedPrice: average == null ? undefined : Math.round(average * listing.areaSqm),
    });
  }
  return references;
}
