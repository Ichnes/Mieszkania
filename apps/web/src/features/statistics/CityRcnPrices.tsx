import { useEffect, useState } from "react";
import type { RcnCityMarketRow } from "@mieszkania/shared";
import { formatPln } from "../../shared/lib/format";
import { apiBaseUrl } from "../../shared/lib/api";
import { apiFetch } from "../../shared/lib/http";
import { Building2, House } from "lucide-react";

export function CityRcnPrices() {
  const [rows, setRows] = useState<RcnCityMarketRow[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    setFailed(false);
    apiFetch(`${apiBaseUrl}/api/rcn/city-prices`, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error("RCN");
        return response.json();
      })
      .then((data: RcnCityMarketRow[]) => {
        if (!request.signal.aborted) setRows(data);
      })
      .catch(() => {
        if (!request.signal.aborted) setFailed(true);
      });
    return () => request.abort();
  }, [attempt]);

  return (
    <section className="panel city-rcn-prices" aria-labelledby="rcn-city-heading">
      <h2 id="rcn-city-heading">Warszawa · ceny NBP i RCN</h2>
      <p>Średnie ceny mieszkań w zł/m². NBP z odczytu 1 grudnia 2026.</p>
      {failed ? (
        <button
          className="action-button secondary-button"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Ponów odczyt cen RCN
        </button>
      ) : rows ? (
        <>
          <div className="rcn-market-cards">
            {(["primary", "secondary"] as const).map((market) => {
              const row = rows.find((item) => item.market === market);
              if (!row) return null;
              const recentRcn = rows.find(
                (item) => item.market === market && item.rcnAverage != null,
              );
              const Icon = market === "primary" ? Building2 : House;
              return (
                <article className={`rcn-market-tile rcn-market-${market}`} key={market}>
                  <header className="rcn-sample-heading">
                    <span className="rcn-visual-icon">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <small>{row.quarter.replace("-Q", " · kw. ")}</small>
                      <h3>{market === "primary" ? "Rynek pierwotny" : "Rynek wtórny"}</h3>
                    </div>
                  </header>
                  <div className="rcn-price-hero">
                    <p>
                      <strong>{formatPln(row.nbpTransaction)}</strong>
                      <small> / m²</small>
                    </p>
                    <small>NBP · średnia transakcyjna</small>
                  </div>
                  <dl>
                    <div>
                      <dt>NBP · średnia ofertowa</dt>
                      <dd>{formatPln(row.nbpAsking)}/m²</dd>
                    </div>
                    <div>
                      <dt>Miejski RCN · {row.rcnCount.toLocaleString("pl-PL")} trans.</dt>
                      <dd>
                        {row.rcnAverage != null ? `${formatPln(row.rcnAverage)}/m²` : "Mała próba"}
                      </dd>
                    </div>
                    {row.rcnAverage == null && recentRcn?.rcnAverage != null && (
                      <div>
                        <dt>
                          Miejski RCN · {recentRcn.quarter} ·{" "}
                          {recentRcn.rcnCount.toLocaleString("pl-PL")} trans.
                        </dt>
                        <dd>{formatPln(recentRcn.rcnAverage)}/m²</dd>
                      </div>
                    )}
                  </dl>
                </article>
              );
            })}
          </div>
          <details className="rcn-market-history">
            <summary>Porównaj kwartały</summary>
            <div
              className="city-rcn-table"
              role="region"
              aria-label="Kwartalne ceny NBP i RCN"
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">Kwartał</th>
                    <th scope="col">Rynek</th>
                    <th scope="col">NBP ofertowa</th>
                    <th scope="col">NBP transakcyjna</th>
                    <th scope="col">Miejski RCN</th>
                    <th scope="col">Transakcje RCN</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.quarter + row.market}>
                      <th scope="row">{row.quarter}</th>
                      <td>{row.market === "primary" ? "Pierwotny" : "Wtórny"}</td>
                      <td>{formatPln(row.nbpAsking)}</td>
                      <td>{formatPln(row.nbpTransaction)}</td>
                      <td>
                        {row.rcnAverage != null
                          ? formatPln(row.rcnAverage)
                          : row.rcnCount
                            ? "Mała próba"
                            : "Brak danych"}
                      </td>
                      <td>{row.rcnCount.toLocaleString("pl-PL")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : (
        <p role="status">Ładujemy ceny transakcyjne…</p>
      )}
      <p>
        <a
          href="https://deweloperuch.pl/statystyki/warszawa/dane-rzadowe#nbp"
          target="_blank"
          rel="noreferrer"
        >
          Źródło danych NBP
        </a>
      </p>
    </section>
  );
}
