import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe'
import { getPaymentStatus } from '@/lib/actions/payments'
import { getSession } from '@/lib/core/server'

export async function POST() {

const userSession = await getSession()

  if (!userSession) {
    return NextResponse.json(
      { error: 'Please sign in before starting a checkout.' },
      { status: 401 }
    )
  }

  const headersList = await headers()
  const origin =
    headersList.get('origin') ??
    process.env.NEXT_PUBLIC_APP_URL ??
    'http://localhost:3000'

  // Pay only once: a customer who already paid is sent back to the payment
  // page (which shows the receipt) instead of creating a second Stripe session.
  const paymentStatus = await getPaymentStatus({
    userId: userSession.user.id,
    email: userSession.user.email,
  }).catch((error) => {
    console.warn('Could not check the payment status before checkout:', error)
    return null
  })

  if (paymentStatus?.paid) {
    return NextResponse.redirect(new URL('/payment', origin), 303)
  }

  try {
    // Create Checkout Sessions from body params.
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          // Provide the exact Price ID (for example, price_1234) of the product you want to sell
          price: 'price_1UjhCnDXf4IkOMhRJDYZB9g4',
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: userSession?.user.email,
      metadata: {
        userId: userSession?.user.id,
      },

      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment?canceled=1`,
      // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
      integration_identifier: 'rentalhub_web_001',
    });
    return NextResponse.redirect(session.url as string, 303)
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err))
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
