import { useEffect, useState } from "react";
import {
  rcnLookbackMonths,
  type ListingDetail,
  type RcnListingStatistics,
  type RcnPeriodMonths,
} from "@mieszkania/shared";
import { apiBaseUrl } from "../../../shared/lib/api";
import { apiFetch } from "../../../shared/lib/http";

type Selection = { id: string; months: RcnPeriodMonths; attempt: number };

export function useListingRcnPeriod(
  listing: Pick<ListingDetail, "id" | "rcnReference" | "rcnComparison">,
) {
  const [selection, setSelection] = useState<Selection>();
  const [result, setResult] = useState<{
    id: string;
    attempt: number;
    data?: RcnListingStatistics;
  }>();
  const { id } = listing;
  const selected = selection?.id === id ? selection : undefined;
  const months = selected?.months ?? rcnLookbackMonths;
  const attempt = selected?.attempt ?? 0;
  const loaded = result?.id === id && result.attempt === attempt ? result : undefined;

  useEffect(() => {
    if (months === rcnLookbackMonths) return;
    const request = new AbortController();
    void apiFetch(`${apiBaseUrl}/api/listings/${id}/rcn-comparison?months=${months}`, {
      signal: request.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("RCN comparison");
        const data: RcnListingStatistics = await response.json();
        if (!request.signal.aborted) setResult({ id, attempt, data });
      })
      .catch(() => {
        if (!request.signal.aborted) setResult({ id, attempt });
      });
    return () => request.abort();
  }, [id, months, attempt]);

  const data =
    months === rcnLookbackMonths
      ? { comparison: listing.rcnComparison, reference: listing.rcnReference }
      : loaded?.data;
  return {
    comparison: data?.comparison,
    reference: data?.reference,
    months,
    loading: months !== rcnLookbackMonths && !loaded,
    failed: months !== rcnLookbackMonths && Boolean(loaded && !loaded.data),
    selectMonths: (value: RcnPeriodMonths) =>
      setSelection((current) => ({ id, months: value, attempt: (current?.attempt ?? 0) + 1 })),
  };
}
