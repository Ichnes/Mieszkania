import "../../config";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pool } from "../../db";
import { storageRoot } from "../../config";
import { extractOtodomExternalId } from "../../collectors/otodom/otodom-url";
import { statedApartmentArea } from "../../services/listings/listing-description-facts";
import { readPriceQuotes, reconcileImportedSalePrice } from "../../services/listings/purchase-costs";

// Diagnostic only. Potential conflicts never trigger a merge, deletion or history rewrite.
const db = await pool.connect();
try {
  await db.query("begin read only");
  const identity = await db.query<{ id: string; external_id: string; canonical_url: string }>(
    "select l.id, l.external_id, l.canonical_url from listings l join sources s on s.id=l.source_id where s.key='otodom'",
  );
  const mismatchedIds = identity.rows
    .filter((row) => extractOtodomExternalId(row.canonical_url) !== row.external_id)
    .map((row) => ({ id: row.id }));
  const groups = await db.query(`select m.group_id, array_agg(l.id) as listing_ids,
    count(*)::int as members, count(*) filter(where m.is_primary)::int as primaries,
    min(l.area_sqm)::float as min_area, max(l.area_sqm)::float as max_area,
    min(l.rooms)::float as min_rooms, max(l.rooms)::float as max_rooms,
    min(l.floor) as min_floor, max(l.floor) as max_floor
    from listing_duplicate_group_members m join listings l on l.id=m.listing_id group by m.group_id
    having count(*) filter(where m.is_primary) <> 1 or
      max(l.area_sqm)-min(l.area_sqm)>greatest(3, min(l.area_sqm)*0.08) or
      max(l.rooms)<>min(l.rooms) or max(l.floor)<>min(l.floor)`);
  const history = await db.query(`select l.id, count(*)::int as snapshots,
    count(*) filter(where abs(ls.area_sqm-l.area_sqm)>greatest(5,l.area_sqm*0.15) or abs(ls.rooms-l.rooms)>1)::int as suspicious_snapshots
    from listings l join listing_snapshots ls on ls.listing_id=l.id
    group by l.id having count(*) filter(where abs(ls.area_sqm-l.area_sqm)>greatest(5,l.area_sqm*0.15) or abs(ls.rooms-l.rooms)>1)>0`);
  const active = await db.query<{
    id: string;
    portal: string;
    title: string;
    description: string | null;
    price: number | null;
    area: number | null;
    floor: number | null;
    total_floors: number | null;
  }>(`
    select l.id, s.key as portal, l.title, l.description,
      l.source_price_amount::float8 as price, l.area_sqm::float8 as area, l.floor, l.total_floors
    from listings l join sources s on s.id=l.source_id where l.status='active' and l.offer_type='sale'
  `);
  const activeBySource: Record<string, { checked: number; flagged: number }> = {};
  const sourceDiscrepancies = active.rows.flatMap((row) => {
    const counts = (activeBySource[row.portal] ??= { checked: 0, flagged: 0 });
    counts.checked++;
    const flags: string[] = [];
    const description = row.description ?? "";
    const { apartment, bundle } = readPriceQuotes(description);
    if (row.price == null || row.price <= 1) flags.push("missing_sale_price");
    if (row.price != null && apartment != null && row.price !== bundle) {
      if (reconcileImportedSalePrice(row.price, description) === apartment && row.price < apartment / 2)
        flags.push("extra_as_sale_price");
      else if (Math.abs(row.price - apartment) >= Math.max(50_000, apartment * 0.1))
        flags.push("different_stated_sale_price");
    }
    if (row.price && row.area && (row.price / row.area < 4500 || row.price / row.area > 45000))
      flags.push("unusual_price_per_sqm");
    const area = statedApartmentArea(description);
    if (area != null && row.area != null && Math.abs(area - row.area) > Math.max(3, area * 0.07))
      flags.push("different_stated_area");
    if (row.floor != null && row.total_floors != null && row.floor > row.total_floors)
      flags.push("floor_above_building");
    if (/^[^:]+:\s*mieszkania\s+na\s+(?:sprzedaż|wynajem)$/iu.test(row.title.trim()))
      flags.push("search_page_title");
    if (flags.length === 0) return [];
    counts.flagged++;
    return [{ id: row.id, portal: row.portal, flags }];
  });
  await db.query("rollback");
  const directory = join(storageRoot, "audits");
  await mkdir(directory, { recursive: true });
  const report = {
    checkedAt: new Date().toISOString(),
    mismatchedIds,
    suspiciousGroups: groups.rows,
    suspiciousHistory: history.rows,
    activeBySource,
    sourceDiscrepancies,
  };
  await writeFile(join(directory, "listing-integrity.json"), JSON.stringify(report, null, 2));
  console.log(
    JSON.stringify({
      checkedOtodom: identity.rowCount,
      mismatchedIds: mismatchedIds.length,
      suspiciousGroups: groups.rowCount,
      suspiciousHistory: history.rowCount,
      checkedActiveOffers: active.rowCount,
      flaggedActiveOffers: sourceDiscrepancies.length,
      report: "storage/audits/listing-integrity.json",
      changedListings: 0,
    }),
  );
} finally {
  db.release();
  await pool.end();
}
