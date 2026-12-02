"use client"

import { AlertTriangle, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import type { DeleteEquipmentDialogProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { DeleteEquipmentDialogProps } from "@/types"

/** Confirmation dialog shown before deleting an equipment listing. */
export function DeleteEquipmentDialog({
  open,
  equipmentName,
  onCancel,
  onConfirm,
  isDeleting = false,
}: DeleteEquipmentDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      className="max-w-sm space-y-4"
    >
      <div className="flex items-center gap-3 text-destructive">
        <div className="grid size-10 place-items-center rounded-full bg-destructive/10">
          <AlertTriangle className="size-5" />
        </div>
        <h3 className="text-base font-bold text-foreground">Delete Equipment?</h3>
      </div>

      <p className="text-xs text-muted-foreground">
        {equipmentName ? (
          <>
            Are you sure you want to remove{" "}
            <strong className="text-foreground">{equipmentName}</strong>? This
            action cannot be undone.
          </>
        ) : (
          <>
            Are you sure you want to remove this equipment listing? This action
            cannot be undone.
          </>
        )}
      </p>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={isDeleting}>
          Cancel
        </Button>
        <Button variant="destructive" size="sm" onClick={onConfirm} disabled={isDeleting}>
          {isDeleting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Deleting...
            </>
          ) : (
            "Confirm Delete"
          )}
        </Button>
      </div>
    </Modal>
  )
}
