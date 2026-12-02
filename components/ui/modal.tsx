"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { ModalProps } from "@/types/components"

// Kept for backwards compatibility with existing imports.
export type { ModalProps } from "@/types/components"

/**
 * Minimal, dependency-free dialog. Closes on backdrop click and Escape.
 * The panel is rendered inside a centered overlay; pass `className` for
 * per-dialog sizing.
 */
export function Modal({
  open,
  onClose,
  children,
  className,
  labelledBy,
}: ModalProps) {
  React.useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={cn(
          "relative w-full rounded-2xl border bg-card p-6 shadow-xl",
          className
        )}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
