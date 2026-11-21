import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

const inputClasses =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"

type InputProps = React.ComponentProps<"input"> & {
  /** Optional leading icon rendered inside the field. */
  icon?: React.ReactNode
  /** Optional trailing control (e.g. a show/hide password button). */
  endIcon?: React.ReactNode
}

function Input({ className, type, icon, endIcon, ...props }: InputProps) {
  const field = (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        inputClasses,
        icon && "pl-10",
        endIcon && "pr-10",
        className
      )}
      {...props}
    />
  )

  if (!icon && !endIcon) {
    return field
  }

  return (
    <div className="relative">
      {icon ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2 text-muted-foreground [&_svg]:size-4"
        >
          {icon}
        </span>
      ) : null}
      {field}
      {endIcon ? (
        <span className="absolute top-1/2 right-1.5 z-10 -translate-y-1/2">
          {endIcon}
        </span>
      ) : null}
    </div>
  )
}

export { Input }
