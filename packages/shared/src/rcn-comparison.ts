export const rcnMinimumSample = 3;
export const rcnLookbackMonths = 24;
export type RcnPeriodMonths = 12 | 24;
export const rcnAreaTolerance = 0.2;
export const rcnRadii = ["50", "100", "200", "500"] as const;
export type RcnRadius = (typeof rcnRadii)[number];
export type RcnScope = "street" | RcnRadius;

export function parseRcnScope(value: unknown): RcnScope | undefined {
  if (value === "street") return value;
  return rcnRadii.find((radius) => radius === value);
}

export type RcnMarket = "primary" | "secondary";

export type RcnPriceSample = {
  count: number;
  similarAreaCount?: number;
  similarAreaAveragePricePerSqm?: number | null;
  averagePricePerSqm: number | null;
  medianPricePerSqm: number | null;
  latestTransaction: string | null;
};

export type RcnListingComparison = {
  street: string;
  buildingNumber?: string;
  areaSqm: number;
  offerPrice?: number;
  market: RcnMarket;
  months?: RcnPeriodMonths;
  streetSample: RcnPriceSample;
  buildingSample?: RcnPriceSample;
};

export type RcnListingReference =
  | {
      scope: "street";
      count: number;
      averagePricePerSqm: number;
      estimatedPrice: number;
    }
  | {
      scope: "radius";
      radiusMeters: number;
      count: number | null;
      averagePricePerSqm?: number;
      estimatedPrice?: number;
      approximatePin: boolean;
    };

export type RcnCityMarketRow = {
  quarter: string;
  market: RcnMarket;
  nbpAsking: number;
  nbpTransaction: number;
  rcnCount: number;
  rcnAverage: number | null;
};

export type RcnListingStatistics = {
  comparison?: RcnListingComparison;
  reference?: RcnListingReference;
};
