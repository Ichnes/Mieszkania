import {
  rcnAreaTolerance,
  rcnLookbackMonths,
  rcnMinimumSample,
  type RcnListingComparison,
  type RcnListingReference,
  type RcnPeriodMonths,
  type RcnPriceSample,
} from "@mieszkania/shared";
import { formatPlanningDate, formatPln } from "../../../shared/lib/format";
import { Building2, Landmark, MapPin } from "lucide-react";

const signedPercent = new Intl.NumberFormat("pl-PL", {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});
const transactionPlural = new Intl.PluralRules("pl-PL");

export function ListingRcnReferenceLine({
  reference,
  unavailable = "Brak danych RCN",
}: {
  reference?: RcnListingReference;
  unavailable?: string;
}) {
  const { estimatedPrice, averagePricePerSqm, count } = reference ?? {};
  let scope: string | undefined;
  if (reference?.scope === "radius") {
    scope = `${reference.radiusMeters} m`;
  } else if (reference?.scope === "street") {
    scope = "ulica";
  } else if (reference) {
    scope = `${reference.label} (miasto)`;
  }
  const fallback = reference?.fallbackFrom;
  const context = [
    averagePricePerSqm == null && unavailable,
    estimatedPrice != null && averagePricePerSqm != null && `${formatPln(averagePricePerSqm)}/m²`,
    scope,
    count != null && `${count} trans.`,
    count != null && count > 0 && count < rcnMinimumSample && "mała próba",
    reference?.scope === "radius" && count == null && "brak pinezki",
    reference?.scope === "radius" && reference.approximatePin && "pinezka przybliżona",
    fallback === "street"
      ? "brak danych z ulicy"
      : fallback && `brak danych z promienia ${fallback} m`,
  ].filter(Boolean);
  const headlinePrice =
    estimatedPrice != null
      ? formatPln(estimatedPrice)
      : averagePricePerSqm != null && `${formatPln(averagePricePerSqm)}/m²`;
  return (
    <span className="listing-rcn-reference">
      <Landmark size={17} aria-hidden="true" />
      <span>
        <strong>RCN średnio{headlinePrice && ` ${headlinePrice}`}</strong>
        <small>{context.join(" · ")}</small>
      </span>
    </span>
  );
}

export function ListingRcnOverview({
  comparison,
  reference,
  months,
  loading,
  failed,
}: {
  comparison?: RcnListingComparison;
  reference?: RcnListingReference;
  months: RcnPeriodMonths;
  loading: boolean;
  failed: boolean;
}) {
  const building = comparison?.buildingSample;
  const useBuilding = building != null && building.count > 0;
  const sample = useBuilding ? building : comparison?.streetSample;
  return (
    <>
      <ListingRcnReferenceLine
        reference={reference}
        unavailable={loading ? "Ładujemy dane RCN…" : failed ? "Błąd odczytu RCN" : undefined}
      />
      {sample?.similarAreaCount != null &&
        sample.count > 0 &&
        comparison &&
        comparison.areaSqm > 0 && (
          <small className="rcn-overview-count">
            Podobny metraż ±{rcnAreaTolerance * 100}% · {sample.similarAreaCount} z {sample.count}{" "}
            {useBuilding ? "w budynku" : "na ulicy"} · {months} mies.
          </small>
        )}
    </>
  );
}

export function ListingRcnComparison({
  comparison,
  reference,
  months,
  loading,
  failed,
  selectMonths,
}: {
  comparison?: RcnListingComparison;
  reference?: RcnListingReference;
  months: RcnPeriodMonths;
  loading: boolean;
  failed: boolean;
  selectMonths: (months: RcnPeriodMonths) => void;
}) {
  const sparse = comparison?.streetSample.averagePricePerSqm == null;
  const widerReference = reference?.fallbackFrom != null;
  return (
    <section className="buyer-card listing-rcn-comparison">
      <header className="rcn-comparison-heading">
        <h3>Ceny transakcyjne RCN</h3>
        <div className="rcn-period-switch" role="group" aria-label="Okres transakcji RCN">
          {([12, rcnLookbackMonths] as const).map((period) => (
            <button
              type="button"
              aria-pressed={months === period}
              key={period}
              onClick={() => selectMonths(period)}
            >
              {period} mies.
            </button>
          ))}
        </div>
      </header>
      {loading ? (
        <p role="status">Ładujemy transakcje RCN…</p>
      ) : failed ? (
        <p role="alert">
          Nie udało się odczytać transakcji.{" "}
          <button
            type="button"
            className="action-button secondary-button"
            onClick={() => selectMonths(months)}
          >
            Ponów
          </button>
        </p>
      ) : comparison ? (
        <>
          <p>
            Rynek {comparison.market === "primary" ? "pierwotny" : "wtórny"} · ostatnie {months}{" "}
            mies.
          </p>
          <div
            className={
              sparse ? "rcn-address-samples rcn-address-samples-sparse" : "rcn-address-samples"
            }
          >
            {comparison.buildingSample && (
              <AddressSample
                scope="building"
                label={`${comparison.street} ${comparison.buildingNumber}`}
                sample={comparison.buildingSample}
                comparison={comparison}
              />
            )}
            <AddressSample
              scope="street"
              label={comparison.street}
              sample={comparison.streetSample}
              comparison={comparison}
            />
          </div>
          {widerReference && <ListingRcnReferenceLine reference={reference} />}
        </>
      ) : (
        <>
          {widerReference && <ListingRcnReferenceLine reference={reference} />}
          <p>Brak danych RCN dla ulicy oferty.</p>
        </>
      )}
    </section>
  );
}

function AddressSample({
  scope,
  label,
  sample,
  comparison,
}: {
  scope: "building" | "street";
  label: string;
  sample: RcnPriceSample;
  comparison: RcnListingComparison;
}) {
  const average = sample.averagePricePerSqm;
  const estimated = average != null && comparison.areaSqm > 0 ? average * comparison.areaSqm : null;
  const difference =
    estimated != null && comparison.offerPrice != null && sample.count >= rcnMinimumSample
      ? comparison.offerPrice - estimated
      : null;
  const Icon = scope === "building" ? Building2 : MapPin;
  const plural = transactionPlural.select(sample.count);
  const count = `${sample.count} ${plural === "one" ? "transakcja" : plural === "few" ? "transakcje" : "transakcji"}`;
  const latest = sample.latestTransaction ? formatPlanningDate(sample.latestTransaction) : null;
  return (
    <article className={average == null ? "rcn-sample-sparse" : undefined}>
      <header className="rcn-sample-heading">
        <span className="rcn-visual-icon">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div>
          <small>{scope === "building" ? "Budynek" : "Ulica"}</small>
          <h4>{label}</h4>
        </div>
        {average == null && (
          <div className="rcn-sample-status">
            <span className="rcn-sample-count">{count}</span>
            {latest && <small>{latest}</small>}
          </div>
        )}
      </header>
      {average != null && (
        <>
          <p className="rcn-sample-meta">
            {count}
            {sample.count < rcnMinimumSample && " · mała próba"}
            {latest && ` · ostatnia ${latest}`}
          </p>
          <div className="rcn-price-hero">
            <p>
              <strong>{formatPln(average)}</strong>
              <small> / m²</small>
            </p>
            <small>Średnia za m² · cała próba</small>
          </div>
          <dl>
            {sample.medianPricePerSqm != null && (
              <div>
                <dt>Mediana za m² · cała próba</dt>
                <dd>{formatPln(sample.medianPricePerSqm)}</dd>
              </div>
            )}
            {estimated != null && (
              <div>
                <dt>Dla metrażu oferty</dt>
                <dd>{formatPln(estimated)}</dd>
              </div>
            )}
            {difference != null && estimated != null && (
              <div>
                <dt>Cena mieszkania względem RCN</dt>
                <dd
                  className={
                    difference > 0 ? "rcn-price-above" : difference < 0 ? "rcn-price-below" : ""
                  }
                >
                  {difference > 0 ? "+" : ""}
                  {formatPln(difference)} ({signedPercent.format(difference / estimated)})
                </dd>
              </div>
            )}
          </dl>
        </>
      )}
      {sample.similarAreaCount != null && sample.count > 0 && comparison.areaSqm > 0 && (
        <div className="rcn-similar-area">
          <div>
            <strong>Podobny metraż ±{rcnAreaTolerance * 100}%</strong>
            <small>
              {sample.similarAreaCount} z {sample.count} transakcji
            </small>
          </div>
          {sample.similarAreaAveragePricePerSqm != null && (
            <div className="rcn-similar-area-price">
              <strong>{formatPln(sample.similarAreaAveragePricePerSqm)}/m²</strong>
              <small>Średnia podobnych</small>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
