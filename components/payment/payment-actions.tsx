"use client"

import * as React from "react"
import { CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"

interface PaymentActionsProps {
  planName: string
  amountLabel: string
}

/**
 * Checkout button placeholder. Stripe is not connected yet, so instead of
 * charging a card it explains what the real checkout will do.
 */
export function PaymentActions({ planName, amountLabel }: PaymentActionsProps) {
  const { toast } = useToast()

  const handlePay = () => {
    toast({
      type: "info",
      message: "Stripe checkout is coming soon",
      details: `The Pay button will open Stripe's secure checkout for ${planName} (${amountLabel}). No card is charged yet.`,
    })
  }

  return (
    <>
      <Button className="mt-5 h-11 w-full" onClick={handlePay}>
        <CreditCard aria-hidden="true" />
        Pay {amountLabel}
      </Button>

      <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
        You will be redirected to Stripe to enter your card details.
      </p>
    </>
  )
}
