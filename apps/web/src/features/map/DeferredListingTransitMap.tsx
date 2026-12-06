import type { ListingDetail } from "@mieszkania/shared";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

const ListingTransitMap = lazy(() =>
  import("./ListingTransitMap").then((module) => ({ default: module.ListingTransitMap })),
);

export function DeferredListingTransitMap({
  listing,
}: {
  listing: Pick<ListingDetail, "id" | "title" | "latitude" | "longitude">;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible || !containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { rootMargin: "200px" },
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [visible]);

  const placeholder = (
    <div className="listing-map map-placeholder" role={visible ? "status" : undefined}>
      {visible ? "Ładowanie mapy…" : "Mapa otoczenia oferty"}
    </div>
  );
  return (
    <div ref={containerRef}>
      {visible ? (
        <Suspense fallback={placeholder}>
          <ListingTransitMap listing={listing} />
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  );
}
