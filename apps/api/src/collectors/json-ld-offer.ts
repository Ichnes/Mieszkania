type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function jsonLdNodes(value: unknown): JsonRecord[] {
  if (Array.isArray(value)) return value.flatMap(jsonLdNodes);
  if (!isRecord(value)) return [];
  return [value, ...jsonLdNodes(value["@graph"])];
}

export function resolveJsonLdOffer(offer: unknown, document: unknown): JsonRecord | null {
  if (Array.isArray(offer)) {
    // Multiple commercial offers may have different prices or cover different units.
    return offer.length === 1 ? resolveJsonLdOffer(offer[0], document) : null;
  }
  if (!isRecord(offer)) return null;
  const id = offer["@id"];
  if (typeof id !== "string" || !id) return offer;
  const linked = jsonLdNodes(document).filter((node) => {
    if (node === offer || node["@id"] !== id) return false;
    const type = node["@type"];
    return type === "Offer" || (Array.isArray(type) && type.includes("Offer"));
  });
  const prices = new Set(linked.flatMap(({ price }) => (price == null ? [] : [String(price)])));
  if (prices.size > 1) return offer;
  const node = linked.find(({ price }) => price != null) ?? linked[0];
  return node ? { ...offer, ...node } : offer;
}

export function resolveDocumentOffer(document: unknown) {
  const nodes = jsonLdNodes(document);
  const parents = nodes.filter((node) => node.offers != null);
  if (parents.length === 1) return resolveJsonLdOffer(parents[0].offers, document);
  if (parents.length > 1) return null;
  const offers = nodes.filter((node) => node["@type"] === "Offer" && node.price != null);
  return offers.length === 1 ? offers[0] : null;
}
