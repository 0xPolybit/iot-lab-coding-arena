import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../../components/ui/Button";
import type { CompanySheet } from "../../types/models";
import { CompanyLogo } from "../questions/QuestionsBankParts";
import { sheetScopeLabel, type SheetScope } from "./sheetSelection";

interface SheetPickerProps {
  /** The catalogue, in display order. */
  sheets: readonly CompanySheet[];
  selectedSet: ReadonlySet<string>;
  scope: SheetScope;
  onToggle: (sheetId: string) => void;
  onSelectAll: () => void;
  onSelectNone: () => void;
}

function menuRows(panel: HTMLElement | null): HTMLElement[] {
  return panel ? [...panel.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')] : [];
}

/**
 * Chooses which company sheets feed the standings. The trigger opens a menu of checkbox rows that
 * stays open while rows toggle. An outside click or Escape closes it, and Tab cycles available
 * controls while the picker is open.
 */
export function SheetPicker({
  sheets,
  selectedSet,
  scope,
  onToggle,
  onSelectAll,
  onSelectNone,
}: SheetPickerProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Focus moves into the menu when it opens.
  useEffect(() => {
    if (open) menuRows(panelRef.current)[0]?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      const panel = panelRef.current;
      if (!panel) return;
      const active = document.activeElement;

      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key === "Tab") {
        // The header buttons and the rows form the menu's tab cycle, so focus never leaves it.
        const controls = [...panel.querySelectorAll<HTMLElement>("button:not(:disabled)")];
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!first || !last) {
          // An empty catalogue has no enabled menu controls. Close and let Tab leave the trigger.
          setOpen(false);
          return;
        }
        if (active === null || !panel.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      // Up and Down move between rows; Home and End jump to the first and last row.
      const rows = menuRows(panel);
      const index = rows.indexOf(active as HTMLElement);
      if (index === -1) return;
      const lastIndex = rows.length - 1;
      let target: number | null = null;
      if (event.key === "ArrowDown") target = index === lastIndex ? 0 : index + 1;
      else if (event.key === "ArrowUp") target = index === 0 ? lastIndex : index - 1;
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = lastIndex;
      if (target === null) return;
      event.preventDefault();
      rows[target]?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // A header button that the change disables drops focus, so focus moves to the first row.
  function runHeaderAction(action: () => void) {
    action();
    window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (panel && !panel.hidden && !panel.contains(document.activeElement)) {
        menuRows(panel)[0]?.focus();
      }
    });
  }

  return (
    <div ref={rootRef} className="sheet-picker">
      <Button
        ref={triggerRef}
        variant="secondary"
        className="sheet-picker-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((previous) => !previous)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="sheet-picker-trigger-label">{sheetScopeLabel(scope, sheets)}</span>
        <ChevronDown className="sheet-picker-chevron" size={14} aria-hidden="true" />
      </Button>
      <div ref={panelRef} className="sheet-picker-panel" hidden={!open}>
        <div className="sheet-picker-actions">
          <Button
            variant="ghost"
            size="sm"
            disabled={sheets.length === 0 || scope.kind === "all"}
            onClick={() => runHeaderAction(onSelectAll)}
          >
            Select all
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={scope.kind === "empty"}
            onClick={() => runHeaderAction(onSelectNone)}
          >
            Select none
          </Button>
        </div>
        <div id={menuId} role="menu" aria-label="Company sheets" className="sheet-picker-list">
          {sheets.map((sheet) => {
            const checked = selectedSet.has(sheet.id);
            return (
              <button
                key={sheet.id}
                type="button"
                role="menuitemcheckbox"
                aria-checked={checked}
                className="sheet-picker-row"
                onClick={() => onToggle(sheet.id)}
              >
                <span className="sheet-picker-check" aria-hidden="true">
                  {checked && <Check size={11} strokeWidth={3} />}
                </span>
                <CompanyLogo
                  company={sheet.company}
                  logoUrl={sheet.companyLogoUrl}
                  className="sheet-picker-logo"
                />
                <span className="sheet-picker-name">{`${sheet.company} · ${sheet.title}`}</span>
              </button>
            );
          })}
        </div>
        {sheets.length === 0 && (
          <p className="sheet-picker-empty">No company sheets are available yet.</p>
        )}
      </div>
    </div>
  );
}
