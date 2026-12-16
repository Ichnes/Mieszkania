import { getMediaDownloadCandidates } from "../media/image-repository";
import test from "node:test";
import assert from "node:assert/strict";
import { choosePreferredPrimaryListingId } from "./listing-duplicates";

test("manual archive merge keeps an active listing visible regardless of source priority", async () => {
  const db = {
    query: async () => ({
      rows: [
        { id: "archive", status: "removed", source_key: "otodom", created_at: "2020-01-01" },
        { id: "live", status: "active", source_key: "olx", created_at: "2026-01-01" },
      ],
    }),
  };
  assert.equal(await choosePreferredPrimaryListingId(db as never, "archive", "live"), "live");
});

test("primary selection prefers Otodom, then portal volume, independent of pair order", async () => {
  const rows = [
    {
      id: "small",
      status: "active",
      source_key: "gratka",
      source_count: "5",
      created_at: "2020-01-01",
    },
    {
      id: "large",
      status: "active",
      source_key: "olx",
      source_count: "100",
      created_at: "2026-01-01",
    },
  ];
  const db = { query: async () => ({ rows: [...rows] }) };
  assert.equal(await choosePreferredPrimaryListingId(db as never, "small", "large"), "large");
  rows.reverse();
  assert.equal(await choosePreferredPrimaryListingId(db as never, "large", "small"), "large");
  rows.push({
    id: "otodom",
    status: "active",
    source_key: "otodom",
    source_count: "1",
    created_at: "2026-02-01",
  });
  assert.equal(
    await choosePreferredPrimaryListingId(db as never, "small", "large", "existing-group"),
    "otodom",
  );
});
import { randomUUID } from "node:crypto";
import Fastify from "fastify";
import { registerPayloadValidation } from "../../http/payload-validation";
import { registerDuplicatesRoutes } from "../../http/routes/duplicates";
import pg from "pg";
import { pool } from "../../db";
import { getDuplicateCandidates } from "./listing-duplicates";
import { DUPLICATE_GROUP_REVIEW_SCHEMA } from "./group-review-schema";

test(
  "archived duplicate candidates can be merged without hiding the live listing or changing archive status",
  { skip: !process.env.TEST_DATABASE_URL },
  async (t) => {
    const schema = `test_archive_merge_${randomUUID().replaceAll("-", "")}`;
    const admin = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
    const db = new pg.Pool({
      connectionString: process.env.TEST_DATABASE_URL,
      options: `-c search_path=${schema},public`,
    });
    const app = Fastify();
    registerPayloadValidation(app);
    registerDuplicatesRoutes(app);
    try {
      await admin.query(`create schema ${schema}`);
      for (const table of [
        "sources",
        "listings",
        "listing_duplicate_groups",
        "listing_duplicate_group_members",
        "listing_duplicate_reviews",
        "listing_images",
        "listing_media_assets",
        "price_events",
      ])
        await db.query(
          `create table ${table} (like public.${table} including defaults including indexes)`,
        );
      await db.query(DUPLICATE_GROUP_REVIEW_SCHEMA);
      await db.query(DUPLICATE_GROUP_REVIEW_SCHEMA);
      t.mock.method(pool, "query", db.query.bind(db));
      t.mock.method(pool, "connect", db.connect.bind(db));
      const source = (
        await db.query(
          "insert into sources(key,name,kind,access_mode) values('otodom','Test','portal','crawler') returning id",
        )
      ).rows[0].id;
      const ids = [randomUUID(), randomUUID(), randomUUID()];
      for (let i = 0; i < ids.length; i++)
        await db.query(
          `insert into listings(id,source_id,external_id,canonical_url,title,city,district,address_text,description,area_sqm,rooms,price_amount,source_price_amount,status)
      values($1,$2,$3,'https://example.test','Test','Warszawa','Mokotów','Testowa 1, Warszawa',$4,60,3,900000,900000,$5)`,
          [
            ids[i],
            source,
            String(i),
            "Bardzo przestronne jasne mieszkanie salon kuchnia sypialnia łazienka balkon garaż winda park szkoła przedszkole ogrodzone osiedle",
            i === 0 ? "active" : "removed",
          ],
        );
      await db.query(
        "update listings set floor=3, latitude=52.2234, longitude=21.0154, description=$1",
        [Array.from({ length: 25 }, (_, index) => `proba${index}`).join(" ")],
      );
      const candidates = await getDuplicateCandidates(20, ids[1], { minConfidence: 0 });
      assert.ok(candidates.items.some((pair) => [pair.left.id, pair.right.id].includes(ids[0])));
      assert.ok(candidates.items.some((pair) => [pair.left.id, pair.right.id].includes(ids[2])));
      assert.ok(candidates.items.every((pair) => pair.confidenceScore === 100));
      const livePair = candidates.items.find((pair) =>
        [pair.left.id, pair.right.id].includes(ids[0]),
      );
      assert.equal(livePair?.primaryPreview?.id, ids[0]);
      assert.equal(livePair?.primaryPreview?.addedCount, 1);
      const reviewPair = (leftId: string, rightId: string, confirmArchiveAreaDifference = false) =>
        app.inject({
          method: "POST",
          url: "/api/duplicates/review",
          payload: { leftId, rightId, status: "same_listing", confirmArchiveAreaDifference },
        });
      const archives = await reviewPair(ids[1], ids[2]);
      assert.equal(archives.statusCode, 200, archives.body);
      await db.query("update listings set area_sqm = case when id=$1 then 75.1 else 72.8 end", [
        ids[0],
      ]);
      const groupedCandidate = (await getDuplicateCandidates(20, ids[0])).items[0];
      assert.equal(groupedCandidate.primaryPreview?.id, ids[0]);
      assert.equal(groupedCandidate.primaryPreview?.addedCount, 2);
      const blocked = await reviewPair(ids[0], archives.json().primaryListingId);
      assert.equal(blocked.statusCode, 409);
      assert.equal(blocked.json().canConfirmArchiveAreaDifference, true);
      assert.match(blocked.json().message, /72,8.*75,1/);
      assert.equal(
        (await db.query("select count(*)::int as n from listing_duplicate_group_members")).rows[0]
          .n,
        2,
      );
      assert.equal(
        (await db.query("select count(*)::int as n from listing_duplicate_reviews")).rows[0].n,
        1,
      );
      const response = await app.inject({
        method: "POST",
        url: "/api/duplicates/review",
        payload: {
          leftId: ids[1],
          rightId: ids[0],
          primaryListingId: ids[1],
          status: "same_listing",
          confirmArchiveAreaDifference: true,
        },
      });
      assert.equal(response.statusCode, 200, response.body);
      assert.equal(response.json().primaryListingId, ids[0]);
      const asset = (
        await db.query(
          `insert into listing_media_assets(storage_key,source_url) values('test/archive.jpg','https://example.test/archive.jpg') returning id`,
        )
      ).rows[0].id;
      await db.query(
        `insert into listing_images(listing_id,asset_id,source_url) values($1,$2,'https://example.test/archive.jpg')`,
        [ids[1], asset],
      );
      const downloads = await getMediaDownloadCandidates({ listingId: ids[0], limit: 1 });
      assert.equal(
        downloads[0]?.assetId,
        asset,
        "shared photos from an archived member can be downloaded through the live offer",
      );
      const rows = (
        await db.query(
          "select id,status,hidden_duplicate_of_id from listings where id=any($1::uuid[])",
          [ids],
        )
      ).rows;
      assert.equal(rows.find((row) => row.id === ids[0]).hidden_duplicate_of_id, null);
      assert.equal(rows.find((row) => row.id === ids[1]).hidden_duplicate_of_id, ids[0]);
      assert.equal(rows.find((row) => row.id === ids[1]).status, "removed");
      assert.equal(rows.find((row) => row.id === ids[2]).hidden_duplicate_of_id, ids[0]);
      assert.equal(rows.find((row) => row.id === ids[2]).status, "removed");
      for (const search of ["Testowa", ids[2], "Test"]) {
        const overview = await app.inject({
          method: "GET",
          url: `/api/duplicates/groups?summary=true&limit=1&page=99&onlyConflicts=true&search=${search}`,
        });
        assert.equal(overview.statusCode, 200, overview.body);
        assert.equal(overview.json().total, 1);
        assert.equal(overview.json().page, 1);
        assert.equal(overview.json().items[0].primaryListingId, ids[0]);
        assert.equal(overview.json().items[0].members.length, 3);
      }
      const confirmGroup = async () => {
        const confirmed = await app.inject({
          method: "POST",
          url: "/api/duplicates/confirm",
          payload: { primaryListingId: ids[0] },
        });
        assert.equal(confirmed.statusCode, 200, confirmed.body);
      };
      const groupQueue = async () => {
        const overview = await app.inject({
          method: "GET",
          url: "/api/duplicates/groups?summary=true&onlyConflicts=true",
        });
        assert.equal(overview.statusCode, 200, overview.body);
        return overview.json();
      };
      await confirmGroup();
      await db.query("update listings set last_seen_at=now(), price_amount=900001, floor=floor");
      assert.equal((await groupQueue()).total, 0);
      await db.query("update listings set floor=4 where id=$1", [ids[2]]);
      const reopened = await groupQueue();
      assert.equal(reopened.total, 1);
      assert.ok(
        reopened.items[0].conflicts.includes("Zmieniono dane oferty od ostatniej weryfikacji"),
      );
      assert.equal(reopened.items[0].members.length, 3);
      await confirmGroup();
      assert.equal((await groupQueue()).total, 0);
      assert.equal(
        (await getDuplicateCandidates(20, ids[0], { minConfidence: 0 })).items.some((pair) =>
          [pair.left.id, pair.right.id].includes(ids[1]),
        ),
        false,
      );
      // Joining a member of an existing group must preserve its active Otodom
      // primary, even when neither clicked card is that primary.
      const olxSource = (
        await db.query(
          "insert into sources(key,name,kind,access_mode) values('olx','Test OLX','portal','crawler') returning id",
        )
      ).rows[0].id;
      const otherId = randomUUID();
      await db.query(
        `insert into listings(id,source_id,external_id,canonical_url,title,city,area_sqm,price_amount,source_price_amount,status) values($1,$2,'other','https://example.test/other','Other','Warszawa',60,900000,900000,'active')`,
        [otherId, olxSource],
      );
      const blockedActive = await reviewPair(ids[1], otherId, true);
      assert.equal(blockedActive.statusCode, 409);
      assert.equal(blockedActive.json().canConfirmArchiveAreaDifference, false);
      await db.query("update listings set area_sqm=60");
      const merged = await app.inject({
        method: "POST",
        url: "/api/duplicates/review",
        payload: { leftId: ids[1], rightId: otherId, status: "same_listing" },
      });
      assert.equal(merged.statusCode, 200, merged.body);
      assert.equal(merged.json().primaryListingId, ids[0]);
      const members = (
        await db.query(
          "select listing_id,is_primary from listing_duplicate_group_members where group_id=(select group_id from listing_duplicate_group_members where listing_id=$1)",
          [otherId],
        )
      ).rows;
      assert.equal(members.length, 4);
      assert.deepEqual(
        members.filter((row) => row.is_primary).map((row) => row.listing_id),
        [ids[0]],
      );
      assert.equal(
        (await db.query("select hidden_duplicate_of_id from listings where id=$1", [otherId]))
          .rows[0].hidden_duplicate_of_id,
        ids[0],
      );
    } finally {
      await app.close();
      t.mock.restoreAll();
      await db.end();
      await admin.query(`drop schema ${schema} cascade`);
      await admin.end();
    }
  },
);
