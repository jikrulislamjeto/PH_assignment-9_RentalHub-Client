"use client"

import * as React from "react"

import { NotificationBanner } from "./notification-banner"
import type {
  NotificationMessage,
  ToastContextValue,
  ToastItem,
  ToastProviderProps,
} from "@/types"

// Kept for backwards compatibility with existing imports.
export type { ToastContextValue, ToastItem, ToastProviderProps } from "@/types"

const TOAST_DURATION_MS = 5000

const ToastContext = React.createContext<ToastContextValue | null>(null)

/** Access the toast queue. Must be rendered inside `<ToastProvider>`. */
export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext)

  if (!context) {
    throw new Error("useToast must be used inside <ToastProvider>")
  }

  return context
}

/**
 * Minimal toast host: stacks notifications in the bottom-right corner and
 * dismisses them automatically. Reuses `NotificationBanner` for the visuals.
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])
  const nextId = React.useRef(0)
  const timers = React.useRef(new Map<number, ReturnType<typeof setTimeout>>())

  const dismiss = React.useCallback((id: number) => {
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }

    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const toast = React.useCallback(
    (notification: NotificationMessage) => {
      const id = ++nextId.current

      setToasts((current) => [...current, { ...notification, id }])
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), TOAST_DURATION_MS)
      )
    },
    [dismiss]
  )

  React.useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => clearTimeout(timer))
      pending.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4 sm:w-full sm:max-w-sm"
      >
        {toasts.map((item) => (
          <div key={item.id} className="pointer-events-auto w-full">
            <NotificationBanner
              notification={item}
              onDismiss={() => dismiss(item.id)}
              className="bg-card shadow-lg"
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
