"use client"

import * as React from "react"

import { formSelectClass } from "@/components/forms/form-field"
import { cn } from "@/lib/utils"
import type { FilterSelectProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { FilterSelectProps } from "@/types"

/**
 * Compact labelled `<select>` for filter bars.
 *
 * Set `autoSubmit` to let a change immediately submit the surrounding GET
 * form, which keeps filtering server-side without any client state.
 */
export function FilterSelect({
  label,
  options,
  autoSubmit = false,
  className,
  onChange,
  ...props
}: FilterSelectProps) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <select
        className={cn(formSelectClass, "h-9", className)}
        onChange={(event) => {
          onChange?.(event)
          if (autoSubmit) event.currentTarget.form?.requestSubmit()
        }}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
