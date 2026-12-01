import type { Pool } from "pg";
import {
  rcnAreaTolerance,
  rcnLookbackMonths,
  rcnMinimumSample,
  type RcnListingComparison,
  type RcnListingReference,
  type RcnMarket,
  type RcnPriceSample,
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
};

const numericParts = (value: string) => value.match(/\d+/g)?.join(" ") ?? "";

export async function getRcnComparisons(db: Pool, listings: Listing[]) {
  const candidates = listings.flatMap((listing) => {
    if (
      normalizePolish(listing.city) !== "warszawa" ||
      !listing.street ||
      !listing.market ||
      !(listing.areaSqm > 0)
    )
      return [];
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
          'averagePricePerSqm', avg(price_per_sqm),
          'medianPricePerSqm', percentile_cont(0.5) within group (order by price_per_sqm),
          'latestTransaction', max(transaction_date)
        ) as street_sample,
        jsonb_build_object(
          'count', count(*) filter (where same_building),
          'averagePricePerSqm', avg(price_per_sqm) filter (where same_building),
          'medianPricePerSqm', percentile_cont(0.5) within group (order by price_per_sqm) filter (where same_building),
          'latestTransaction', max(transaction_date) filter (where same_building)
        ) as building_sample
        from (
          select t.price_per_sqm, t.transaction_date, t.building_number = l."buildingNumber" as same_building
          from transaction_rcn t
          where t.city_normalized = 'warszawa'
            and t.street_normalized = l."streetKey"
            and trim(regexp_replace(t.street, '[^0-9]+', ' ', 'g')) = l."streetNumbers"
            and t.market_type = l.market
            and t.property_type in ('lokal mieszkalny','mieszkalna')
            and t.transaction_date between current_date - make_interval(months => $2) and current_date
            and t.area_sqm between l."areaSqm" * (1 - $3::numeric) and l."areaSqm" * (1 + $3::numeric)
            and t.price_per_sqm between 3000 and 50000
        ) matched
      ) sample`,
    [JSON.stringify(candidates), rcnLookbackMonths, rcnAreaTolerance],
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
      streetSample: row.street_sample,
      buildingSample: buildingNumber ? row.building_sample : undefined,
    });
  }
  return comparisons;
}

export function chooseRcnReference(
  comparison?: RcnListingComparison,
): RcnListingReference | undefined {
  if (!comparison) return;
  const useBuilding = (comparison.buildingSample?.count ?? 0) >= rcnMinimumSample;
  const sample = useBuilding ? comparison.buildingSample : comparison.streetSample;
  if (!sample || sample.count < rcnMinimumSample || sample.averagePricePerSqm == null) return;
  return {
    scope: useBuilding ? "building" : "street",
    count: sample.count,
    averagePricePerSqm: sample.averagePricePerSqm,
    estimatedPrice: Math.round(sample.averagePricePerSqm * comparison.areaSqm),
  };
}
