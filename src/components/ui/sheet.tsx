"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";

/** Hoja modal: sube desde abajo en el celular y se centra en pantallas grandes. */
export function Sheet({
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
}: {
  trigger?: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-fade bg-black/70 backdrop-blur-sm" />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] animate-sheet overflow-y-auto rounded-t-lg border-t border-line bg-surface pb-safe md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:w-[30rem] md:-translate-x-1/2 md:-translate-y-1/2 md:animate-fade md:rounded-lg md:border"
        >
          <div className="sticky top-0 flex items-center justify-between gap-3 bg-surface py-2 pr-2 pl-5">
            <Dialog.Title className="title-caps text-lg">{title}</Dialog.Title>
            <Dialog.Close
              className="grid size-11 place-items-center rounded-full text-muted hover:text-fg"
              aria-label="Cerrar"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="px-5 pt-1 pb-6">
            {description && (
              <Dialog.Description className="mb-4 text-sm text-muted">
                {description}
              </Dialog.Description>
            )}
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const SheetClose = Dialog.Close;
