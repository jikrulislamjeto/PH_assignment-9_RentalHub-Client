import { requestJson } from "@/lib/api/rentalhub"

/** A verified payment stored by the RentalHub API in the `payments` collection. */
export interface PaymentRecord {
  sessionId: string
  paymentIntentId: string | null
  status: string
  paymentStatus: string
  /** Stripe amounts are in the smallest currency unit (e.g. 49900 = ৳499). */
  amountTotal: number | null
  currency: string | null
  customerEmail: string | null
  userId: string | null
  lineItems: Array<{
    description: string | null
    quantity: number | null
    amountTotal: number | null
  }>
  createdAt?: string
  updatedAt?: string
}

export interface CheckoutVerification {
  success: boolean
  paid: boolean
  /** True when this session had already been verified before this call. */
  alreadyVerified: boolean
  premiumGranted?: boolean
  payment: PaymentRecord | null
  message?: string
  paymentStatus?: string
}

export interface PaymentStatus {
  paid: boolean
  payment: PaymentRecord | null
}

/**
 * Verifies a Stripe checkout session with the RentalHub API and stores it.
 * Safe to call repeatedly: refreshes report `alreadyVerified` instead of
 * charging or verifying twice.
 */
export function checkoutVerify(sessionId: string) {
  return requestJson<CheckoutVerification>("/payments/checkout-verify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sessionId }),
  })
}

/** Loads the latest paid payment for a customer so the UI can block re-paying. */
export function getPaymentStatus(lookup: {
  userId?: string
  email?: string
}): Promise<PaymentStatus> {
  const params = new URLSearchParams()

  if (lookup.userId) params.set("userId", lookup.userId)
  if (lookup.email) params.set("email", lookup.email)

  return requestJson<PaymentStatus>(`/payments/status?${params.toString()}`)
}
