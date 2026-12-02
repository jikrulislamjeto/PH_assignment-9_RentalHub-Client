import * as React from "react"
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react"

import { cn } from "@/lib/utils"
import type { NotificationType } from "@/types/models"
import type {
  NotificationBannerProps,
  NotificationVariant,
} from "@/types/components"

// Kept for backwards compatibility with existing imports.
export type { NotificationBannerProps, NotificationVariant } from "@/types/components"

const ICONS: Record<NotificationType, React.ElementType> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

const TONE_STYLES: Record<NotificationVariant, Record<NotificationType, string>> = {
  default: {
    success:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    error: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    info: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  dark: {
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    error: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    info: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  },
}

const DETAILS_STYLES: Record<NotificationVariant, string> = {
  default: "opacity-80",
  dark: "text-white/70",
}

const DISMISS_STYLES: Record<NotificationVariant, string> = {
  default: "opacity-50 hover:opacity-100",
  dark: "text-white/40 hover:text-white",
}

/**
 * Shared feedback banner used by every form and dashboard surface. Renders
 * nothing when `notification` is null.
 */
export function NotificationBanner({
  notification,
  onDismiss,
  variant = "default",
  className,
}: NotificationBannerProps) {
  if (!notification) return null

  const Icon = ICONS[notification.type] ?? Info

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-start gap-3 rounded-xl border p-3.5 text-sm",
        TONE_STYLES[variant][notification.type],
        className
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="flex-1">
        <p className="font-semibold">{notification.message}</p>
        {notification.details && (
          <p className={cn("mt-0.5 text-xs", DETAILS_STYLES[variant])}>
            {notification.details}
          </p>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={cn(
            "shrink-0 transition-opacity",
            DISMISS_STYLES[variant]
          )}
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}
