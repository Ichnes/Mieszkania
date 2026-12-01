import { saleConditions } from "../lib/sale-conditions";
import type { ListingSummary } from "@mieszkania/shared";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { formatOptionalPln, formatViewingDate } from "../../../shared/lib/format";
import { filterImageBadges, filterNonCommercialBadges } from "../lib/badges";
import { listingHref } from "../lib/links";
import { buildListingPrimaryLocation } from "../lib/location";
import { ListingBadgeRow } from "./ListingBadgeRow";
import { ListingImageSlide } from "./ListingImageSlide";
import { SunExposureCompass } from "./SunExposureCompass";
import { ListingRcnReferenceLine } from "./ListingRcnComparison";

export function ListingSection(input: {
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  downPayment: number;
  title: string;
  listings: ListingSummary[];
  onOpen: (listingId: string) => void | Promise<void>;
  isLoading: boolean;
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Oferty</p>
          <h2>{input.title}</h2>
        </div>
        <div className="pill">
          {input.isLoading ? (
            <>
              <LoaderCircle size={14} className="icon-spin" aria-hidden="true" /> Odświeżam oferty
            </>
          ) : (
            `${input.listings.length} ofert`
          )}
        </div>
      </div>
      <div
        className={input.isLoading ? "listing-grid is-loading" : "listing-grid"}
        aria-busy={input.isLoading}
      >
        {input.isLoading ? (
          <div className="listing-loading-overlay">
            <LoaderCircle size={28} className="icon-spin" aria-hidden="true" />
            <span>Ładowanie wyników…</span>
          </div>
        ) : null}
        {input.listings.map((listing) => {
          const conditions = new Set(
            saleConditions(`${listing.title}
${listing.description ?? ""}`).map((condition) => condition.badge),
          );
          const imageBadges = [...new Set([...conditions, ...filterImageBadges(listing.badges)])];
          const nonCommercialBadges = filterNonCommercialBadges(listing.badges);

          return (
            <article
              key={listing.id}
              className={`listing-card clickable-card${listing.isShortlisted ? " is-shortlisted" : ""}`}
              onClick={() => void input.onOpen(listing.id)}
            >
              {listing.thumbnailUrl ? (
                <div className="listing-thumb-wrap">
                  <div className="listing-chip-stack">
                    {imageBadges.length > 0 ? (
                      <div className="listing-image-badges">
                        {imageBadges.map((badge) => (
                          <span
                            key={`${listing.id}-${badge}`}
                            className={
                              badge === "Brak KW" || badge === "Tylko gotówka"
                                ? "listing-image-badge sale-warning"
                                : "listing-image-badge"
                            }
                            title={
                              badge === "Brak miejsca postojowego"
                                ? "Oferta nie potwierdza miejsca postojowego dostępnego dla mieszkania."
                                : undefined
                            }
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  {typeof listing.dreamScore === "number" || listing.aiAssessment ? (
                    <div className="listing-bottom-left-stack">
                      {typeof listing.dreamScore === "number" ? (
                        <span
                          className="listing-dream-chip"
                          aria-label={`Dopasowanie: ${listing.dreamScore}%`}
                        >
                          <strong>{listing.dreamScore}%</strong>
                        </span>
                      ) : null}
                      {listing.aiAssessment && (
                        <span
                          className="listing-ai-chip"
                          aria-label={`Ocena AI: ${listing.aiAssessment.score ?? "brak danych"} na 100`}
                          title={`Ocena AI · Pokrycie ${listing.aiAssessment.coverage}% · ${new Date(listing.aiAssessment.evaluatedAt).toLocaleDateString("pl-PL")}`}
                        >
                          <small>AI</small>
                          <strong>{listing.aiAssessment.score ?? "—"}</strong>
                        </span>
                      )}
                    </div>
                  ) : null}
                  <div className="listing-status-group">
                    {listing.relisting ? (
                      <span
                        className={`listing-relisting-chip is-${listing.relisting.priceChange}`}
                        title={`Oferta wystawiona ponownie: ${formatOptionalPln(listing.relisting.previousPriceAmount)} → ${formatOptionalPln(listing.relisting.relistedPriceAmount)}`}
                        aria-label={`Oferta wystawiona ponownie; cena ${listing.relisting.priceChange === "higher" ? "wyższa" : listing.relisting.priceChange === "lower" ? "niższa" : "bez zmian"}`}
                      >
                        <RefreshCw size={17} aria-hidden="true" />
                      </span>
                    ) : null}
                    {listing.isActive === false && (
                      <span
                        className="listing-status-chip is-inactive"
                        aria-label="Oferta nieaktywna"
                      >
                        ✕
                      </span>
                    )}
                  </div>
                  <ListingImageSlide listing={listing} downPayment={input.downPayment} />
                  {listing.sourceLabel ? (
                    <span className="listing-source-chip listing-source-chip-footer">
                      {listing.sourceLabel}
                    </span>
                  ) : null}
                  <SunExposureCompass
                    description={listing.description}
                    directionsOverride={listing.exposureDirectionsOverride}
                    compact
                  />
                </div>
              ) : (
                <div className="listing-thumb-wrap listing-photo-empty">Brak zdjęć</div>
              )}
              <div className="listing-card-content">
                {!listing.thumbnailUrl && listing.aiAssessment && (
                  <span className="listing-ai-inline">
                    Ocena AI: {listing.aiAssessment.score ?? "brak danych"}/100
                  </span>
                )}
                <div className="listing-topline">
                  <span>{listing.city}</span>
                  <span
                    className={
                      listing.priceChangePercent > 0
                        ? "badge-rise"
                        : listing.priceChangePercent < 0
                          ? "badge-drop"
                          : "badge-flat"
                    }
                  >
                    {listing.priceChangePercent > 0 ? "+" : ""}
                    {listing.priceChangePercent}%
                  </span>
                </div>
                <h3>
                  {listing.isActive === false && (
                    <span className="archived-listing-label">Archiwalna</span>
                  )}
                  <a
                    className="listing-detail-link"
                    href={listingHref(listing.id)}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      void input.onOpen(listing.id);
                    }}
                  >
                    {listing.title}
                  </a>
                </h3>
                <p className="listing-location-line">{buildListingPrimaryLocation(listing)}</p>
                {listing.viewingScheduledAt ? (
                  <p className="viewing-line">
                    Oglądanie: {formatViewingDate(listing.viewingScheduledAt)}
                  </p>
                ) : null}
                <dl>
                  <div className="listing-metric metric-price">
                    <dt>
                      {listing.priceSource === "negotiated" ? "Cena po negocjacjach" : "Cena"}
                    </dt>
                    <dd>{listing.priceLabel}</dd>
                  </div>
                  <div className="listing-metric metric-area metric-split metric-area-year">
                    <div>
                      <dt>Metraż</dt>
                      <dd>{listing.areaLabel.replace(/m2$/, "m²")}</dd>
                    </div>
                    <div>
                      <dt>Rok budowy</dt>
                      <dd>{listing.yearBuilt ?? "—"}</dd>
                    </div>
                  </div>
                  <div className="listing-metric metric-pps">
                    <dt>PLN/m²</dt>
                    <dd>{listing.pricePerSqmLabel ?? "-"}</dd>
                  </div>
                  <div className="listing-metric metric-rooms metric-split metric-rooms-floor">
                    <div>
                      <dt>Pokoje</dt>
                      <dd>{listing.roomsCount ? String(listing.roomsCount) : "-"}</dd>
                    </div>
                    <div>
                      <dt>Piętro</dt>
                      <dd>
                        {listing.floor ?? "—"}
                        {listing.floor != null && listing.totalFloors != null
                          ? ` / ${listing.totalFloors}`
                          : ""}
                      </dd>
                    </div>
                  </div>
                </dl>
                {listing.rcnReference && (
                  <ListingRcnReferenceLine reference={listing.rcnReference} />
                )}
                {listing.priceSource === "negotiated" ? (
                  <p className="price-origin-note">
                    W ogłoszeniu: {listing.advertisedPriceLabel ?? "brak ceny"}
                  </p>
                ) : null}
                <ListingBadgeRow badges={nonCommercialBadges} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
