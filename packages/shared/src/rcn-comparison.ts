export const rcnMinimumSample = 3;
export const rcnLookbackMonths = 24;
export const rcnAreaTolerance = 0.2;

export type RcnMarket = "primary" | "secondary";

export type RcnPriceSample = {
  count: number;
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
  streetSample: RcnPriceSample;
  buildingSample?: RcnPriceSample;
};

export type RcnListingReference = {
  scope: "building" | "street";
  count: number;
  averagePricePerSqm: number;
  estimatedPrice: number;
};

export type RcnCityMarketRow = {
  quarter: string;
  market: RcnMarket;
  nbpAsking: number;
  nbpTransaction: number;
  rcnCount: number;
  rcnAverage: number | null;
};
