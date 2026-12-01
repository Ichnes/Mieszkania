import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import type { WorkspaceState } from "../app/useWorkspaceController";
import { InitialDataSetup } from "../features/imports/InitialDataSetup";
import { RcnDataStatus } from "../features/imports/RcnDataStatus";

export function ImportPage({
  model,
}: {
  model: Pick<
    WorkspaceState,
    | "activeTab"
    | "runCollector"
    | "collectUrl"
    | "setCollectUrl"
    | "isCollecting"
    | "collectError"
    | "collectResult"
    | "runRcnImport"
    | "isImportingRcn"
    | "rcnError"
    | "rcnResult"
  >;
}) {
  const {
    activeTab,
    runCollector,
    collectUrl,
    setCollectUrl,
    isCollecting,
    collectError,
    collectResult,
    runRcnImport,
    isImportingRcn,
    rcnError,
    rcnResult,
  } = model;
  return (
    <>
      {activeTab === "operations" ? (
        <section className="import-page">
          <Link to="/aktualizacja" className="import-back">
            <ArrowLeft size={18} />
            Wróć do aktualizacji
          </Link>
          <div className="panel-header">
            <div>
              <p className="eyebrow">Twoja lokalna baza</p>
              <h1>Import i przygotowanie danych</h1>
            </div>
          </div>

          <InitialDataSetup />
          <div className="ops-grid">
            <article className="ops-card">
              <h3>Dodaj ofertę z linku</h3>
              <p className="muted">
                Wklej link do oferty z jednego z obsługiwanych portali. Pobierzemy opis, zdjęcia,
                adres i cechy mieszkania.
              </p>
              <form
                className="ops-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void runCollector();
                }}
              >
                <label className="field-label">
                  <span>Link do oferty</span>
                  <input
                    className="text-input"
                    value={collectUrl}
                    onChange={(event) => setCollectUrl(event.target.value)}
                    placeholder="https://www.otodom.pl/pl/oferta/..."
                  />
                </label>
                <button
                  className="action-button"
                  type="submit"
                  disabled={isCollecting || !collectUrl.trim()}
                >
                  {isCollecting ? "Pobieranie..." : "Pobierz ofertę"}
                </button>
              </form>
              {collectError ? <p className="error-text">{collectError}</p> : null}
              {collectResult ? (
                <div className="result-box">
                  <strong>{collectResult.parsed.title}</strong>
                  <p>
                    {collectResult.parsed.city} / {collectResult.parsed.district ?? "-"} /{" "}
                    {collectResult.parsed.neighborhood ?? "-"}
                  </p>
                  <p>Zdjęcia: {collectResult.parsed.imageCount}</p>
                </div>
              ) : null}
            </article>

            <article className="ops-card">
              <h3>Ceny transakcyjne RCN</h3>
              <RcnDataStatus importing={isImportingRcn} />
              <p className="muted">
                Import pobiera najnowszy datowany zbiór Urzędu m.st. Warszawy i dodaje brakujące
                transakcje mieszkań.
              </p>
              <button
                className="action-button"
                onClick={() => void runRcnImport()}
                disabled={isImportingRcn}
              >
                {isImportingRcn ? "Import..." : "Uruchom import RCN"}
              </button>
              {rcnError ? <p className="error-text">{rcnError}</p> : null}
              {rcnResult ? (
                <div className="result-box" role="status">
                  <strong>
                    {rcnResult.importedTransactions
                      ? `Dodano transakcje: ${rcnResult.importedTransactions.toLocaleString("pl-PL")}.`
                      : "Sprawdzono zbiór. Wszystkie pasujące transakcje są już w bazie."}
                  </strong>
                  {!!rcnResult.enrichedAddresses && (
                    <p>
                      Uzupełniono adresy {rcnResult.enrichedAddresses.toLocaleString("pl-PL")}{" "}
                      transakcji.
                    </p>
                  )}
                </div>
              ) : null}
            </article>
          </div>
        </section>
      ) : null}
    </>
  );
}
