"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";

/** Uses the browser's own dialog, which handles the Escape key and keeps focus inside. */
export function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-labelledby={heading}
      className="on-ivory m-auto w-[min(40rem,calc(100%-2rem))] rounded-lg backdrop:bg-night/80"
    >
      <div className="p-6 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={heading} className="text-2xl">{title}</h2>
          <button type="button" onClick={onClose} className="min-h-11 px-2 font-semibold underline">Close</button>
        </div>
        {open && children}
      </div>
    </dialog>
  );
}
