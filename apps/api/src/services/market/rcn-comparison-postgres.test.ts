import assert from "node:assert/strict";
import test from "node:test";
import pg from "pg";
import { getRcnStatistics } from "./rcn-comparison";

test(
  "PostgreSQL: RCN keeps a single local sale and widens an empty sample within the same market and period",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
    const db = await pool.connect();
    try {
      await db.query("begin");
      await db.query(`
        create type pg_temp.market_type as enum ('primary', 'secondary');
        set local search_path = pg_temp, public;
        create temporary table transaction_rcn (
          city_normalized text, street text, street_normalized text,
          building_number text, market_type pg_temp.market_type, property_type text,
          transaction_date date, price_per_sqm numeric, area_sqm numeric,
          latitude numeric, longitude numeric
        ) on commit drop;
        insert into transaction_rcn values
          ('warszawa', 'Tyśmienicka', 'tysmienicka', '2', 'secondary',
           'lokal mieszkalny', current_date - interval '18 months', 17000, 45, 52.245, 21.11),
          ('warszawa', 'Grochowska', 'grochowska', '1', 'secondary',
           'lokal mieszkalny', current_date - 30, 16000, 88, 52.248, 21.11),
          ('warszawa', 'Puławska', 'pulawska', '1', 'secondary',
           'lokal mieszkalny', current_date - 30, 18000, 88, 52.2, 21.02),
          ('warszawa', 'Grochowska', 'grochowska', '1', 'primary',
           'lokal mieszkalny', current_date - 30, 24000, 88, 52.248, 21.11);
      `);
      const listing = {
        id: "local",
        city: "Warszawa",
        street: "Tyśmienicka 2",
        market: "secondary" as const,
        areaSqm: 88,
        latitude: 52.245,
        longitude: 21.11,
      };

      const local = (await getRcnStatistics(db, [listing])).get("local");
      assert.equal(local?.comparison?.buildingSample?.count, 1);
      assert.equal(local?.comparison?.streetSample.similarAreaCount, 0);
      assert.deepEqual(local?.reference, {
        scope: "street",
        count: 1,
        averagePricePerSqm: 17000,
        estimatedPrice: 1496000,
      });
      const recent = await getRcnStatistics(
        db,
        [listing, { id: "city", city: listing.city, market: listing.market, areaSqm: 0 }],
        12,
      );
      assert.equal(recent.get("local")?.comparison?.streetSample.count, 0);
      assert.deepEqual(recent.get("local")?.reference, {
        scope: "radius",
        radiusMeters: 500,
        approximatePin: true,
        fallbackFrom: "street",
        count: 1,
        averagePricePerSqm: 16000,
        estimatedPrice: 1408000,
      });
      assert.deepEqual(recent.get("city")?.reference, {
        scope: "city",
        label: "Warszawa",
        fallbackFrom: "street",
        count: 2,
        averagePricePerSqm: 17000,
        estimatedPrice: undefined,
      });

      const radius = (await getRcnStatistics(db, [listing], 24, "50")).get("local")?.reference;
      assert.equal(radius?.scope, "radius");
      assert.equal(radius?.count, 1);
      assert.equal(radius?.averagePricePerSqm, 17000);
      const emptyRadius = (await getRcnStatistics(db, [listing], 12, "50")).get("local")?.reference;
      assert.equal(emptyRadius?.scope, "radius");
      assert.equal(emptyRadius?.fallbackFrom, "50");
      assert.equal(emptyRadius?.averagePricePerSqm, 16000);
      await db.query("delete from transaction_rcn where market_type = 'secondary'");
      const empty = (await getRcnStatistics(db, [listing])).get("local");
      assert.equal(empty?.comparison?.streetSample.count, 0);
      assert.equal(empty?.reference?.averagePricePerSqm, undefined);
    } finally {
      await db.query("rollback");
      db.release();
      await pool.end();
    }
  },
);
