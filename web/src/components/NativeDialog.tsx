'use client';

import { useEffect, useRef } from 'react';

interface NativeDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'alert' | 'confirm';
  onConfirm: () => void;
  onCancel?: () => void;
}

/**
 * Accessible confirmation / alert modal built on top of the native HTML `<dialog>` element.
 */
export function NativeDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'confirm',
  onConfirm,
  onCancel,
}: NativeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="native-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onCancel?.();
      }}
    >
      <div className="native-dialog-body">
        <h3>{title}</h3>
        {description && <p className="item-desc">{description}</p>}

        <div className="native-dialog-actions">
          {variant === 'confirm' && onCancel && (
            <button type="button" className="btn btn-outline" onClick={onCancel}>
              {cancelLabel}
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
