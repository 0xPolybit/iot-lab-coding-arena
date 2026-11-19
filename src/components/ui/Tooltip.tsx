import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

let keyboardInput = false;
let inputTrackingInstalled = false;

function installInputTracking() {
  if (inputTrackingInstalled || typeof window === "undefined") return;
  inputTrackingInstalled = true;
  // Focus that arrives without a key press, such as a click or the window
  // coming back, must not open a tooltip.
  window.addEventListener(
    "keydown",
    () => {
      keyboardInput = true;
    },
    true,
  );
  window.addEventListener(
    "pointerdown",
    () => {
      keyboardInput = false;
    },
    true,
  );
  window.addEventListener("blur", () => {
    keyboardInput = false;
  });
}

installInputTracking();

export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={0} skipDelayDuration={0}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

interface TooltipProps {
  label: string;
  /** Suppresses the tooltip while the control's own popover is open. */
  disabled?: boolean;
  /** A single element that accepts a ref and props, such as a link, button or summary. */
  children: ReactElement;
}

export function Tooltip({ label, disabled = false, children }: TooltipProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleWindowBlur = () => setOpen(false);
    window.addEventListener("blur", handleWindowBlur);
    return () => window.removeEventListener("blur", handleWindowBlur);
  }, []);

  return (
    <TooltipPrimitive.Root
      open={!disabled && open}
      onOpenChange={(next) => setOpen(next && !disabled)}
    >
      <TooltipPrimitive.Trigger
        asChild
        onFocus={(event) => {
          if (!keyboardInput) event.preventDefault();
        }}
      >
        {children}
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content side="right" sideOffset={10} className="tooltip-content">
          {label}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
