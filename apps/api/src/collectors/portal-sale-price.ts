import { readPriceQuotes } from "../services/listings/purchase-costs";

const currencyAmount =
  /^(\d{1,8}|\d{1,3}(?:[ \u00a0\u202f]\d{3}){1,2}|\d{1,3}(?:\.\d{3}){1,2})(?:[,.](\d{1,2}))?\s*(?:zł|pln)?$/iu;

export function parsePortalSalePrice(value?: string) {
  const amount = value?.trim().match(currencyAmount);
  if (!amount) return undefined;
  const parsed = Number(amount[1].replace(/[.\s]/g, "")) + Number(`0.${amount[2] ?? "0"}`);
  return parsed > 1 ? parsed : undefined;
}

export function readStatedSalePrice(description: string) {
  const quoted = new Set(
    [
      ...description.matchAll(
        /(?:^|[\n;•]|[.!?]\s+)\s*cena\s+sprzedaży\s*[:=–—-]?\s*(\d{1,3}(?:[ \u00a0\u202f]\d{3}){1,2}|\d{1,3}(?:\.\d{3}){1,2}|\d{4,8})\s*(?:zł|pln)(?![\p{L}\p{N}])/giu,
      ),
    ].map((match) => parsePortalSalePrice(match[1])),
  );
  const { apartment } = readPriceQuotes(description);
  if (apartment != null) quoted.add(apartment);
  return quoted.size === 1 ? [...quoted][0] : undefined;
}
