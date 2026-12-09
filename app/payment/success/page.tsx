import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import type Stripe from "stripe"
import { CheckCircle2, CircleAlert, LockKeyhole, ShieldCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { formatBookingDate } from "@/lib/booking"
import {
  BROWSE_EQUIPMENTS_PATH,
  PAYMENT_PATH,
} from "@/lib/constants/routes"
import { stripe } from "@/lib/stripe"
import { cn } from "@/lib/utils"
import { checkoutVerify } from "@/lib/actions/payments"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Payment successful — RentalHub",
  description: "Your RentalHub checkout is complete.",
}

type SearchParams = Promise<{ session_id?: string | string[] }>

function readSessionId(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value
}

/** Stripe amounts are in the smallest currency unit (e.g. cents). */
function formatStripeAmount(amount: number | null, currency: string | null) {
  if (amount === null) return "—"

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: (currency ?? "usd").toUpperCase(),
    currencyDisplay: "narrowSymbol",
  }).format(amount / 100)
}

interface StatusCardProps {
  tone: "success" | "warning"
  title: string
  message: string
  actionHref: string
  actionLabel: string
}

function StatusCard({
  tone,
  title,
  message,
  actionHref,
  actionLabel,
}: StatusCardProps) {
  const Icon = tone === "success" ? CheckCircle2 : CircleAlert

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border bg-card p-8 text-center shadow-xs">
        <span
          className={cn(
            "mx-auto flex size-14 items-center justify-center rounded-full",
            tone === "success" ? "bg-emerald-500/10" : "bg-amber-500/10"
          )}
        >
          <Icon
            className={cn(
              "size-8",
              tone === "success"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-600 dark:text-amber-400"
            )}
            aria-hidden="true"
          />
        </span>

        <h1 className="mt-5 text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>

        <Link
          href={actionHref}
          className={cn(buttonVariants({ size: "lg" }), "mt-6 h-11 w-full")}
        >
          {actionLabel}
        </Link>
      </div>
    </div>
  )
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sessionId = readSessionId((await searchParams).session_id)

  if (!sessionId) {
    return (
      <StatusCard
        tone="warning"
        title="No checkout session found"
        message="This page needs the Stripe checkout session id. Please start the checkout again from the payment page."
        actionHref={PAYMENT_PATH}
        actionLabel="Back to payment"
      />
    )
  }

  let checkout: Stripe.Checkout.Session

  try {
    checkout = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items", "payment_intent"],
    })
  } catch (error) {
    console.error("[checkout] could not retrieve the checkout session:", error)

    return (
      <StatusCard
        tone="warning"
        title="We couldn't load this checkout"
        message="The checkout session id may be invalid or too old. Please try the payment again."
        actionHref={PAYMENT_PATH}
        actionLabel="Back to payment"
      />
    )
  }

  // Still waiting on the customer inside Stripe Checkout.
  if (checkout.status === "open") {
    redirect(PAYMENT_PATH)
  }

  if (checkout.status !== "complete" || checkout.payment_status !== "paid") {
    return (
      <StatusCard
        tone="warning"
        title="Payment not completed"
        message="Stripe has not confirmed this payment yet. If money left your account, wait a moment and refresh this page."
        actionHref={PAYMENT_PATH}
        actionLabel="Back to payment"
      />
    )
  }

  // Store the paid checkout so the payment is only ever verified and charged
  // once. On refresh the API reports `alreadyVerified` instead of charging again.
  const verification = await checkoutVerify(sessionId).catch((error) => {
    console.error("[checkout] could not verify the checkout session:", error)
    return null
  })
  const alreadyVerified = verification?.alreadyVerified ?? false
  const verifiedOn = formatBookingDate(verification?.payment?.createdAt)

  const lineItems = checkout.line_items?.data ?? []
  const planName =
    lineItems
      .map((item) => item.description?.trim())
      .filter(Boolean)
      .join(", ") || "RentalHub Unlimited"
  const email =
    checkout.customer_details?.email ??
    checkout.customer_email ??
    "your email address"
  const amountLabel = formatStripeAmount(checkout.amount_total, checkout.currency)
  const paymentIntentId =
    typeof checkout.payment_intent === "string"
      ? checkout.payment_intent
      : checkout.payment_intent?.id

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
      <div className="rounded-2xl border bg-card p-6 shadow-xs sm:p-8">
        <Badge variant="success" className="gap-1">
          <ShieldCheck className="size-3" aria-hidden="true" />
          {alreadyVerified ? "Already verified" : "Payment received"}
        </Badge>

        <div className="mt-5 flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
            <CheckCircle2
              className="size-7 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {alreadyVerified ? "Payment already verified" : "Payment successful"}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {alreadyVerified
                ? `This payment was already verified${verifiedOn !== "—" ? ` on ${verifiedOn}` : ""}. You have not been charged again — there is nothing else to do.`
                : `Thanks for your business! Your checkout is complete and a receipt is on its way to ${email}.`}
            </p>
          </div>
        </div>

        <dl className="mt-7 space-y-3 border-t pt-6 text-sm">
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted-foreground">Plan</dt>
            <dd className="max-w-[65%] text-right font-medium">{planName}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Amount paid</dt>
            <dd className="text-lg font-bold">{amountLabel}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted-foreground">Confirmation email</dt>
            <dd className="max-w-[65%] truncate text-right font-medium">
              {email}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Payment status</dt>
            <dd>
              <Badge variant="success">Paid</Badge>
            </dd>
          </div>
          {paymentIntentId ? (
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Transaction</dt>
              <dd
                className="max-w-[65%] truncate text-right font-mono text-xs"
                title={paymentIntentId}
              >
                {paymentIntentId}
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-7 flex flex-col gap-2 sm:flex-row">
          <Link
            href={BROWSE_EQUIPMENTS_PATH}
            className={cn(buttonVariants({ size: "lg" }), "h-11 flex-1")}
          >
            Browse equipment
          </Link>
          <Link
            href="/dashboard/customer/bookings"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 flex-1"
            )}
          >
            View my bookings
          </Link>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <LockKeyhole className="size-3.5" aria-hidden="true" />
          Payment processed securely by Stripe
        </p>
      </div>

      <p className="mt-5 text-center text-xs text-muted-foreground">
        Questions about your payment? Email{" "}
        <a className="underline underline-offset-2" href="mailto:support@rentalhub.com">
          support@rentalhub.com
        </a>
        .
      </p>
    </div>
  )
}
