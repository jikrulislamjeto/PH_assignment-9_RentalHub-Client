import * as React from "react"

import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { FormFieldProps, SelectFieldProps } from "@/types/components"

// Kept for backwards compatibility with existing imports.
export type {
  FormFieldProps,
  SelectFieldProps,
  SelectOption,
} from "@/types/components"

/** Shared look for native `<select>` controls across forms. */
export const formSelectClass =
  "h-8 w-full appearance-none rounded-lg border border-input bg-background px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"

/** Label + control + optional hint, in the standard vertical stack. */
export function FormField({
  label,
  htmlFor,
  required,
  hint,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} required={required}>
        {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/** Select control with an optional leading icon, wrapped in a `FormField`. */
export function SelectField({
  id,
  name,
  label,
  required,
  value,
  onChange,
  options,
  icon,
  disabled,
  className,
}: SelectFieldProps) {
  const select = (
    <select
      id={id}
      name={name}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      required={required}
      disabled={disabled}
      className={cn(formSelectClass, icon && "pl-10", className)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )

  return (
    <FormField label={label} htmlFor={id} required={required}>
      {icon ? (
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-muted-foreground">
            {icon}
          </span>
          {select}
        </div>
      ) : (
        select
      )}
    </FormField>
  )
}
