import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import {
    ArrowLeft,
    BadgeCheck,
    Check,
    CreditCard,
    LockKeyhole,
    ShieldCheck,
    Sparkles,
} from "lucide-react"

import { PaymentActions } from "@/components/payment/payment-actions"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getPaymentStatus } from "@/lib/actions/payments"
import { auth } from "@/lib/auth"
import {
    FREE_BOOKING_LIMIT,
    formatBookingDate,
    formatCurrency,
} from "@/lib/booking"
import {
    BROWSE_EQUIPMENTS_PATH,
    PAYMENT_PATH,
    SIGN_IN_PATH,
    withRedirect,
} from "@/lib/constants/routes"
import { getDashboardHref, resolveDashboardRole } from "@/lib/dashboard"
import { PAYMENT_PLAN, getPaymentPlanPriceLabel } from "@/lib/payment"
import { getBookingCount } from "@/lib/server/booking-repository"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
    title: "Payment — RentalHub",
    description: "Complete your payment to keep booking equipment on RentalHub.",
}

export default async function PaymentPage({ searchParams }: { searchParams: Promise<{ canceled?: string }> }) {

    const { canceled } = await searchParams

    if (canceled) {
        console.log(
            'Order canceled -- continue to shop around and check out when you\'re ready.'
        )
    }
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session) {
        redirect(withRedirect(SIGN_IN_PATH, PAYMENT_PATH))
    }

    // The plan is customer-only; other roles go back to their own dashboard.
    if (resolveDashboardRole(session.user.role) !== "Customer") {
        redirect(getDashboardHref(session.user.role))
    }

    // "Pay only once": customers who already paid get a receipt instead of the
    // Pay button, so they can never start a second checkout by accident.
    let paymentStatus = null

    try {
        paymentStatus = await getPaymentStatus({
            userId: session.user.id,
            email: session.user.email,
        })
    } catch (error) {
        console.warn("Could not load the payment status for the payment page:", error)
    }

    if (paymentStatus?.paid) {
        const payment = paymentStatus.payment
        const paidAmount =
            payment?.amountTotal != null
                ? formatCurrency(payment.amountTotal / 100)
                : null

        return (
            <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
                <div className="rounded-2xl border bg-card p-8 text-center shadow-xs">
                    <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10">
                        <BadgeCheck
                            className="size-8 text-emerald-600 dark:text-emerald-400"
                            aria-hidden="true"
                        />
                    </span>

                    <h1 className="mt-5 text-2xl font-bold tracking-tight">
                        You&apos;re already subscribed
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {paidAmount
                            ? `${paidAmount} was already paid for ${PAYMENT_PLAN.name}. Your plan is active, so you will not be charged again.`
                            : `${PAYMENT_PLAN.name} is already active on your account, so you will not be charged again.`}
                    </p>

                    {payment?.createdAt ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                            Verified on {formatBookingDate(payment.createdAt)}.
                        </p>
                    ) : null}

                    <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                        {payment?.sessionId ? (
                            <Link
                                href={`/payment/success?session_id=${encodeURIComponent(payment.sessionId)}`}
                                className={cn(
                                    buttonVariants({ size: "lg" }),
                                    "h-11 flex-1"
                                )}
                            >
                                View receipt
                            </Link>
                        ) : null}

                        <Link
                            href={BROWSE_EQUIPMENTS_PATH}
                            className={cn(
                                buttonVariants({
                                    variant: payment?.sessionId ? "outline" : "default",
                                    size: "lg",
                                }),
                                "h-11 flex-1"
                            )}
                        >
                            Browse equipment
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    // Fall back to the limit so the page still explains why the customer is here.
    let bookingsUsed = FREE_BOOKING_LIMIT

    try {
        bookingsUsed = await getBookingCount(session.user.id)
    } catch (error) {
        console.warn("Could not load the booking count for the payment page:", error)
    }

    const hasReachedLimit = bookingsUsed >= FREE_BOOKING_LIMIT
    const usagePercent = Math.min(
        100,
        Math.round((bookingsUsed / FREE_BOOKING_LIMIT) * 100)
    )
    const totalLabel = formatCurrency(PAYMENT_PLAN.price)

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <Link
                href={BROWSE_EQUIPMENTS_PATH}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to equipment
            </Link>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
                <div>
                    <Badge variant="info" className="gap-1">
                        <Sparkles className="size-3" aria-hidden="true" />
                        Secure checkout
                    </Badge>

                    <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                        Complete your payment
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                        {hasReachedLimit
                            ? `You have used all ${FREE_BOOKING_LIMIT} free bookings on your account. Subscribe to ${PAYMENT_PLAN.name} to keep booking equipment.`
                            : `You have ${FREE_BOOKING_LIMIT - bookingsUsed} free booking(s) left. ${PAYMENT_PLAN.name} removes the limit now and keeps it off.`}
                    </p>
                </div>

                <div className="rounded-xl border bg-muted/40 px-5 py-3">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Due today
                    </p>
                    <p className="mt-0.5 text-2xl font-bold">{totalLabel}</p>
                </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <div className="space-y-6">
                    <section className="rounded-2xl border bg-card p-6 shadow-xs">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold">Order summary</h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {PAYMENT_PLAN.description}
                                </p>
                            </div>
                            <Badge variant="secondary">Monthly plan</Badge>
                        </div>

                        <dl className="mt-5 space-y-2 border-b pb-5 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted-foreground">Plan</dt>
                                <dd className="font-medium">{PAYMENT_PLAN.name}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted-foreground">Billing cycle</dt>
                                <dd className="font-medium">Monthly</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted-foreground">Plan price</dt>
                                <dd className="font-medium">{getPaymentPlanPriceLabel()}</dd>
                            </div>
                        </dl>

                        <div className="flex items-center justify-between gap-3 pt-5">
                            <span className="text-sm font-medium">Total due today</span>
                            <span className="text-2xl font-bold">{totalLabel}</span>
                        </div>

                        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                            {PAYMENT_PLAN.features.map((feature) => (
                                <li
                                    key={feature}
                                    className="flex items-start gap-2 text-sm text-muted-foreground"
                                >
                                    <Check
                                        className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                                        aria-hidden="true"
                                    />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="rounded-2xl border bg-card p-6 shadow-xs">
                        <h2 className="text-lg font-semibold">Billing details</h2>

                        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-muted-foreground">Name</dt>
                                <dd className="mt-0.5 font-medium">{session.user.name}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">Email</dt>
                                <dd className="mt-0.5 truncate font-medium" title={session.user.email}>
                                    {session.user.email}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">Account type</dt>
                                <dd className="mt-0.5 font-medium">Customer</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">Free bookings used</dt>
                                <dd className="mt-0.5 font-medium">
                                    {bookingsUsed} of {FREE_BOOKING_LIMIT}
                                </dd>
                            </div>
                        </dl>

                        <div className="mt-6">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Free booking allowance</span>
                                <span>
                                    {bookingsUsed}/{FREE_BOOKING_LIMIT}
                                </span>
                            </div>
                            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                    className={`h-full rounded-full transition-all ${hasReachedLimit ? "bg-destructive" : "bg-primary"
                                        }`}
                                    style={{ width: `${usagePercent}%` }}
                                />
                            </div>
                            <p className="mt-2 text-xs text-muted-foreground">
                                {hasReachedLimit
                                    ? "Allowance used up — a paid plan is required for new bookings."
                                    : "You can keep booking for free until the allowance runs out."}
                            </p>
                        </div>
                    </section>
                </div>

                <aside className="space-y-6 self-start lg:sticky lg:top-24">
                    <section className="rounded-2xl border bg-card p-6 shadow-xs">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-lg font-semibold">Payment method</h2>
                            <ShieldCheck
                                className="size-5 text-emerald-600 dark:text-emerald-400"
                                aria-hidden="true"
                            />
                        </div>

                        <div className="mt-4 rounded-xl border border-dashed p-4">
                            <p className="flex items-center gap-2 text-sm font-medium">
                                <CreditCard className="size-4" aria-hidden="true" />
                                Card payment via Stripe
                            </p>
                            <p className="mt-1.5 text-xs text-muted-foreground">
                                Stripe handles the card details on its own secure page. RentalHub
                                never stores your card number.
                            </p>
                        </div>

                        <PaymentActions
                            planName={PAYMENT_PLAN.name}
                            amountLabel={totalLabel}
                        />

                        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                            <LockKeyhole className="size-3.5" aria-hidden="true" />
                            256-bit SSL encrypted checkout
                        </p>
                    </section>

                    <section className="rounded-2xl border bg-muted/40 p-5 text-xs text-muted-foreground">
                        <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                            <BadgeCheck className="size-4" aria-hidden="true" />
                            What happens after payment?
                        </p>
                        <p className="mt-2 leading-relaxed">
                            Your plan activates immediately and the {FREE_BOOKING_LIMIT}-booking
                            cap is lifted. You can cancel at any time from your dashboard.
                        </p>
                    </section>
                </aside>
            </div>
        </div>
    )
}
