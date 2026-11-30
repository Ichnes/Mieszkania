import {
  Archive,
  Calculator,
  Check,
  ChevronDown,
  GitCompareArrows,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export function ListingDetailActions(input: {
  isShortlisted: boolean;
  isUpdatingShortlist: boolean;
  isCompared: boolean;
  canRefresh: boolean;
  isRefreshing: boolean;
  isArchiving: boolean;
  isDismissing: boolean;
  onToggleShortlist: () => void;
  onRefresh: () => void;
  onToggleCompare: () => void;
  onAddToMortgage: () => void;
  onArchive: () => void;
  onDismiss: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const actionsId = useId();
  const disclosure = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function closeAndFocusTrigger() {
    setIsOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!isOpen) return;

    function closeFromOutside(event: Event) {
      if (event.target instanceof Node && !disclosure.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      closeAndFocusTrigger();
    }

    document.addEventListener("pointerdown", closeFromOutside);
    document.addEventListener("focusin", closeFromOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeFromOutside);
      document.removeEventListener("focusin", closeFromOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div className="offer-actions">
      <button
        className="offer-action-trigger offer-favorite-button"
        type="button"
        aria-pressed={input.isShortlisted}
        disabled={input.isUpdatingShortlist}
        onClick={input.onToggleShortlist}
      >
        <Star size={16} aria-hidden="true" fill={input.isShortlisted ? "currentColor" : "none"} />
        Ulubione
      </button>
      <div ref={disclosure}>
        <button
          ref={trigger}
          className="offer-action-trigger offer-more-button"
          type="button"
          aria-expanded={isOpen}
          aria-controls={actionsId}
          onClick={() => setIsOpen(!isOpen)}
        >
          Więcej <ChevronDown size={16} aria-hidden="true" />
        </button>
        <div className="offer-extra-actions" id={actionsId} hidden={!isOpen}>
          <button
            type="button"
            onClick={input.onRefresh}
            disabled={input.isRefreshing || !input.canRefresh}
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
              className={input.isRefreshing ? "icon-spin" : undefined}
            />
            {input.isRefreshing ? "Dociągam ofertę…" : "Dociągnij ofertę"}
          </button>
          <button type="button" aria-pressed={input.isCompared} onClick={input.onToggleCompare}>
            <GitCompareArrows size={16} aria-hidden="true" /> Porównaj
            {input.isCompared && (
              <Check className="offer-action-check" size={16} aria-hidden="true" />
            )}
          </button>
          <button type="button" onClick={input.onAddToMortgage}>
            <Calculator size={16} aria-hidden="true" /> Dodaj do kalkulacji kredytowej
          </button>
          <div className="offer-extra-actions-divider" />
          <button type="button" onClick={input.onArchive} disabled={input.isArchiving}>
            <Archive size={16} aria-hidden="true" />
            {input.isArchiving ? "Oznaczanie…" : "Oznacz jako archiwalną"}
          </button>
          <button
            className="offer-dismiss-action"
            type="button"
            onClick={() => {
              closeAndFocusTrigger();
              input.onDismiss();
            }}
            disabled={input.isDismissing}
          >
            <Trash2 size={16} aria-hidden="true" />
            {input.isDismissing ? "Odrzucanie…" : "Odrzuć ofertę"}
          </button>
        </div>
      </div>
    </div>
  );
}
