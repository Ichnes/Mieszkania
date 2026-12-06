import type { FastifyInstance } from "fastify";
import "../../config";
import { getOfferComparison } from "../../services/market/buyer-market";
import {
  getBuyerMarketStats,
  getMarketStats,
  type MarketStatsQuery,
} from "../../services/market/market-stats";
import { getRcnCityPrices } from "../../services/market/rcn-city-prices";
import { getListingRcnStatistics } from "../../services/listings/listing-repository";

const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

export function registerStatisticsRoutes(app: FastifyInstance) {
  app.get("/api/rcn/city-prices", getRcnCityPrices);
  app.get<{ Params: { id: string }; Querystring: { months?: string } }>(
    "/api/listings/:id/rcn-comparison",
    async (request, reply) => {
      const { id } = request.params;
      const months = request.query.months ?? "24";
      if (!uuid.test(id) || (months !== "12" && months !== "24")) return reply.code(400).send();
      const result = await getListingRcnStatistics(id, months === "12" ? 12 : 24);
      return result ?? reply.code(404).send();
    },
  );
  app.get<{ Params: { id: string } }>(
    "/api/listings/:id/market-comparison",
    async (request, reply) => {
      if (!uuid.test(request.params.id)) return reply.code(400).send();
      return getOfferComparison(request.params.id);
    },
  );
  app.get<{ Querystring: MarketStatsQuery }>("/api/market-stats", async (request) =>
    getMarketStats(request.query),
  );
  app.get<{ Querystring: MarketStatsQuery }>("/api/market-stats/buyer", async (request) =>
    getBuyerMarketStats(request.query),
  );
}
