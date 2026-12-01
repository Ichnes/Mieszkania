import type { RcnCityMarketRow, RcnMarket } from "@mieszkania/shared";
import { pool } from "../../db";

// NBP BaRN through Deweloperuch, verified against the published table on 2026-12-01.
// https://deweloperuch.pl/statystyki/warszawa/dane-rzadowe#nbp
const quarters = [
  { quarter: "2026-Q3", primary: [18839, 16755], secondary: [19212, 17089] },
  { quarter: "2026-Q2", primary: [18488, 16781], secondary: [19060, 16776] },
  { quarter: "2026-Q1", primary: [18056, 16471], secondary: [18916, 16647] },
  { quarter: "2025-Q4", primary: [17743, 16591], secondary: [18894, 16774] },
];

export async function getRcnCityPrices(): Promise<RcnCityMarketRow[]> {
  const { rows } = await pool.query<{
    quarter: string;
    market: RcnMarket;
    count: number;
    average: number | null;
  }>(
    `select to_char(transaction_date, 'YYYY-"Q"Q') as quarter, market_type as market,
       count(*)::int as count,
       case when count(*) >= 100 then round(avg(price_per_sqm))::int end as average
     from transaction_rcn
     where city_normalized = 'warszawa'
       and market_type is not null
       and property_type in ('lokal mieszkalny', 'mieszkalna')
       and price_per_sqm between 3000 and 50000
       and transaction_date >= date '2025-10-01' and transaction_date < date '2026-10-01'
     group by 1, 2`,
  );
  const byQuarterAndMarket = new Map(rows.map((row) => [row.quarter + row.market, row]));
  const markets = ["primary", "secondary"] as const;
  return quarters.flatMap((item) =>
    markets.map((market) => {
      const local = byQuarterAndMarket.get(item.quarter + market);
      return {
        quarter: item.quarter,
        market,
        nbpAsking: item[market][0],
        nbpTransaction: item[market][1],
        rcnCount: local?.count ?? 0,
        rcnAverage: local?.average ?? null,
      };
    }),
  );
}
