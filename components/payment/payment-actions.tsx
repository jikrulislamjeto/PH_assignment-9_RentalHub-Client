"use client"

import { CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"

interface PaymentActionsProps {
  planName: string
  amountLabel: string
}

/**
 * Posts the payment form to `/api/checkout_sessions`, which creates a Stripe
 * Checkout Session and redirects the customer to Stripe's hosted page.
 */
export function PaymentActions({ planName, amountLabel }: PaymentActionsProps) {
  return (
    <>
      <form action="/api/checkout_sessions" method="POST">
        <Button
          className="mt-5 h-11 w-full"
          type="submit"
          aria-label={`Pay ${amountLabel} for ${planName}`}
        >
          <CreditCard aria-hidden="true" />
          Pay {amountLabel}
        </Button>
      </form>

      <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
        You will be redirected to Stripe to enter your card details.
      </p>
    </>
  )
}
