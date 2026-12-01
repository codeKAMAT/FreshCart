"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Bottom sheet on phones (reachable with one thumb), centred dialog on larger
 * screens. Radix handles focus trap, Escape, scroll lock and aria wiring.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  closeLabel = "Close",
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  closeLabel?: string;
  className?: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] data-[state=closed]:animate-[fade-out_160ms_ease-in] data-[state=open]:animate-[fade-in_200ms_ease-out]" />
        <Dialog.Content
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-[28px] bg-surface p-6 pb-safe text-fg shadow-2xl outline-none",
            "data-[state=open]:animate-[sheet-up_320ms_cubic-bezier(0.2,0.8,0.2,1)] data-[state=closed]:animate-[sheet-down_200ms_ease-in]",
            "sm:inset-x-auto sm:bottom-auto sm:start-1/2 sm:top-1/2 sm:w-[440px] sm:-translate-y-1/2 sm:rounded-[28px] sm:pb-6 sm:ltr:-translate-x-1/2 sm:rtl:translate-x-1/2",
            "sm:data-[state=open]:animate-[fade-in_200ms_ease-out] sm:data-[state=closed]:animate-[fade-out_150ms_ease-in]",
            className,
          )}
        >
          <div aria-hidden className="mx-auto -mt-2 mb-4 h-1.5 w-10 rounded-full bg-border sm:hidden" />
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <Dialog.Title className="text-xl font-bold leading-tight">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="text-[15px] text-fg-muted">{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <Dialog.Close
              className="-me-2 -mt-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-fg-muted hover:bg-surface-sunken hover:text-fg"
              aria-label={closeLabel}
            >
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
