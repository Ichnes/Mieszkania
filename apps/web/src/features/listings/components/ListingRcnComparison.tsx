import {
  rcnAreaTolerance,
  rcnLookbackMonths,
  rcnMinimumSample,
  type RcnListingComparison,
  type RcnListingReference,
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

export function ListingRcnReferenceLine({ reference }: { reference: RcnListingReference }) {
  const { estimatedPrice, averagePricePerSqm, count } = reference;
  const scope = reference.scope === "radius" ? `${reference.radiusMeters} m` : "ulica";
  const context = [
    averagePricePerSqm != null && `${formatPln(averagePricePerSqm)}/m²`,
    count == null ? "brak pinezki" : `${count} trans.`,
    estimatedPrice != null && scope,
    reference.scope === "radius" && reference.approximatePin && "pinezka przybliżona",
  ].filter(Boolean);
  return (
    <span className="listing-rcn-reference">
      <Landmark size={17} aria-hidden="true" />
      <span>
        <strong>
          {estimatedPrice != null ? `RCN średnio ${formatPln(estimatedPrice)}` : `RCN · ${scope}`}
        </strong>
        <small>{context.join(" · ")}</small>
      </span>
    </span>
  );
}

export function ListingRcnOverview({
  comparison,
  reference,
}: {
  comparison?: RcnListingComparison;
  reference?: RcnListingReference;
}) {
  const sample = comparison?.buildingSample ?? comparison?.streetSample;
  return (
    <>
      {reference && <ListingRcnReferenceLine reference={reference} />}
      {sample?.similarAreaCount != null && (
        <small className="rcn-overview-count">
          Podobny metraż ±{rcnAreaTolerance * 100}% · {sample.similarAreaCount} z {sample.count}{" "}
          {comparison?.buildingSample ? "w budynku" : "na ulicy"}
        </small>
      )}
    </>
  );
}

export function ListingRcnComparison({ comparison }: { comparison?: RcnListingComparison }) {
  const streetCount = comparison?.streetSample.count ?? 0;
  const buildingCount = comparison?.buildingSample?.count;
  const sparse = streetCount < rcnMinimumSample;
  const missingAverage = sparse || (buildingCount != null && buildingCount < rcnMinimumSample);
  return (
    <section className="buyer-card listing-rcn-comparison">
      <h3>Ceny transakcyjne RCN</h3>
      {comparison ? (
        <>
          <p>
            Rynek {comparison.market === "primary" ? "pierwotny" : "wtórny"} · ostatnie{" "}
            {rcnLookbackMonths} mies.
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
          {missingAverage && (
            <p className="rcn-sample-note">Porównanie cen od {rcnMinimumSample} transakcji.</p>
          )}
        </>
      ) : (
        <p>Do porównania potrzebna jest ulica w Warszawie, metraż i typ rynku.</p>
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
  const estimated =
    average != null && sample.count >= rcnMinimumSample ? average * comparison.areaSqm : null;
  const difference =
    estimated != null && comparison.offerPrice != null ? comparison.offerPrice - estimated : null;
  const Icon = scope === "building" ? Building2 : MapPin;
  const plural = transactionPlural.select(sample.count);
  const count = `${sample.count} ${plural === "one" ? "transakcja" : plural === "few" ? "transakcje" : "transakcji"}`;
  const areaLabel = `Podobny metraż ±${rcnAreaTolerance * 100}%`;
  const latest = sample.latestTransaction ? formatPlanningDate(sample.latestTransaction) : null;
  return (
    <article className={estimated == null ? "rcn-sample-sparse" : undefined}>
      <header className="rcn-sample-heading">
        <span className="rcn-visual-icon">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div>
          <small>{scope === "building" ? "Budynek" : "Ulica"}</small>
          <h4>{label}</h4>
        </div>
        {estimated == null && (
          <div className="rcn-sample-status">
            <span className="rcn-sample-count">{count}</span>
            {sample.similarAreaCount != null && (
              <small>
                {areaLabel} · {sample.similarAreaCount}
              </small>
            )}
            {latest && <small>{latest}</small>}
          </div>
        )}
      </header>
      {estimated != null && average != null && (
        <>
          <p className="rcn-sample-meta">
            {count}
            {latest && ` · ostatnia ${latest}`}
          </p>
          <div className="rcn-price-hero">
            <p>
              <strong>{formatPln(average)}</strong>
              <small> / m²</small>
            </p>
            <small>Średnia transakcyjna</small>
          </div>
          <dl>
            {sample.similarAreaCount != null && (
              <div>
                <dt>{areaLabel}</dt>
                <dd>{sample.similarAreaCount}</dd>
              </div>
            )}
            {sample.medianPricePerSqm != null && (
              <div>
                <dt>Mediana za m²</dt>
                <dd>{formatPln(sample.medianPricePerSqm)}</dd>
              </div>
            )}
            <div>
              <dt>Dla metrażu oferty</dt>
              <dd>{formatPln(estimated)}</dd>
            </div>
            {difference != null && (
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
    </article>
  );
}
