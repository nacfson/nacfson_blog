'use client';

import React, { useEffect, useRef } from 'react';

type AccessibleNameProps =
  | { ariaLabel: string; ariaLabelledBy?: string }
  | { ariaLabel?: string; ariaLabelledBy: string };

export type ModalDialogProps = AccessibleNameProps & {
  open: boolean;
  onClose: () => void;
  dismissible?: boolean;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  onClose,
  dismissible = true,
  ariaLabel,
  ariaLabelledBy,
  className,
  contentClassName,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const dismissibleRef = useRef(dismissible);
  const onCloseRef = useRef(onClose);

  dismissibleRef.current = dismissible;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (!dialog.open) {
      dialog.showModal();
    }

    if (!dialog.contains(document.activeElement)) {
      const firstFocusable = dialog.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (firstFocusable) {
        firstFocusable.focus();
      } else {
        dialog.focus();
      }
    }

    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (dismissibleRef.current) {
        onCloseRef.current();
      }
    };

    dialog.addEventListener('cancel', handleCancel);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      if (dialog.open) {
        dialog.close();
      }
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={
        className ??
        'm-auto max-h-none max-w-none border-0 bg-transparent p-4 backdrop:bg-stone-950/80 backdrop:backdrop-blur-sm'
      }
      onClick={(event) => {
        if (event.target === dialogRef.current && dismissible) {
          onClose();
        }
      }}
    >
      <div className={contentClassName}>{children}</div>
    </dialog>
  );
};
