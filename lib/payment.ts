import { formatCurrency } from "@/lib/booking"

/**
 * Subscription customers buy once they have used their free bookings.
 *
 * Display-only for now: the price and copy below are what the payment page
 * shows until the Stripe checkout session is connected.
 */
export const PAYMENT_PLAN = {
  name: "RentalHub Unlimited",
  description: "Keep booking equipment without a monthly cap.",
  price: 499,
  billingPeriod: "month",
  features: [
    "Unlimited equipment bookings",
    "Priority confirmation on new requests",
    "An invoice for every rental",
    "Cancel anytime",
  ],
} as const

/** "৳499 / month" */
export function getPaymentPlanPriceLabel(): string {
  return `${formatCurrency(PAYMENT_PLAN.price)} / ${PAYMENT_PLAN.billingPeriod}`
}

/** "৳499" — the amount charged when the plan starts. */
export function getPaymentPlanTotalLabel(): string {
  return formatCurrency(PAYMENT_PLAN.price)
}
