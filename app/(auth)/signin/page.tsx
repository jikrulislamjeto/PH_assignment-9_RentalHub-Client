import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"
import { SignInForm } from "@/components/auth/signin-form"
import { getSafeRedirect } from "@/lib/constants/routes"

export const metadata: Metadata = {
  title: "Sign In — RentalHub",
  description:
    "Sign in to your RentalHub account to rent equipment or manage listings.",
}

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function SignInPage({ searchParams }: PageProps) {
  const params = await searchParams
  const redirectTo = getSafeRedirect(params.redirect, "/")

  return (
    <AuthCard
      mode="signin"
      title="Welcome Back"
      subtitle="Sign in to your account to access your rental bookings, listings, and profile."
      redirectTo={redirectTo}
    >
      <SignInForm redirectTo={redirectTo} />
    </AuthCard>
  )
}
