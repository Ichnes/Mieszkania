import type { ListingSummary } from "@mieszkania/shared";
import { inferBuildingDetails, statedApartmentArea } from "./listing-description-facts";
import { readPriceQuotes } from "./purchase-costs";

export function descriptionDiscrepancies(
  listing: ListingSummary,
  description: string,
  sourcePrice?: number,
) {
  const warnings: string[] = [];
  const { apartment, bundle } = readPriceQuotes(description);
  if (
    sourcePrice != null &&
    apartment != null &&
    sourcePrice !== bundle &&
    Math.abs(sourcePrice - apartment) >= Math.max(50_000, apartment * 0.1)
  ) {
    const format = (price: number) => new Intl.NumberFormat("pl-PL").format(price);
    warnings.push(
      `Cena w danych portalu: ${format(sourcePrice)} zł. Cena mieszkania w opisie: ${format(apartment)} zł.`,
    );
  }
  const area = statedApartmentArea(description);
  const listedArea = Number.parseFloat(listing.areaLabel ?? "");
  if (area !== undefined && Math.abs(area - listedArea) > 1)
    warnings.push(`Metraż w danych oferty: ${listedArea} m². W opisie: ${area} m².`);
  const { floor, yearBuilt, occupiedFloors } = inferBuildingDetails(description);
  if (listing.yearBuilt != null && yearBuilt != null && yearBuilt !== listing.yearBuilt)
    warnings.push(`Rok budowy w danych oferty: ${listing.yearBuilt}. W opisie: ${yearBuilt}.`);
  const roomCounts = new Set(
    [
      ...description.matchAll(
        /(?:\bliczba pokoi\s*:\s*([1-9])\b|\b(?:do sprzedania|na sprzedaż|sprzedam)\s+mieszkanie\s+([1-9])\s*[-–]?\s*pokojowe\b|\b(?:na sprzedaż|prezentujemy|oferujemy)\s+(?:[\p{L}-]+,?\s+){0,3}([1-9])\s*[-–]?\s*pokojowe\s+mieszkanie\b|\b(?:ten|obecny|funkcjonalny)\s+([1-9])\s*[-–]?\s*pokojowy\s+układ\b)/giu,
      ),
    ].map((match) => Number(match[1] ?? match[2] ?? match[3] ?? match[4])),
  );
  const [rooms] = roomCounts;
  if (roomCounts.size === 1 && listing.roomsCount != null && listing.roomsCount !== rooms)
    warnings.push(`Liczba pokoi w danych oferty: ${listing.roomsCount}. W opisie: ${rooms}.`);
  if (
    floor != null &&
    listing.floor != null &&
    listing.floor !== floor &&
    !occupiedFloors?.includes(listing.floor)
  )
    warnings.push(`Piętro w danych oferty: ${listing.floor}. W opisie: ${floor}.`);
  if (listing.floor != null && listing.totalFloors != null && listing.floor > listing.totalFloors)
    warnings.push(
      `Piętro w danych oferty: ${listing.floor}. Liczba pięter budynku: ${listing.totalFloors}. Potwierdź piętro.`,
    );
  return warnings;
}
