import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"
import { SignUpForm } from "@/components/auth/signup-form"
import { getSafeRedirect } from "@/lib/constants/routes"

export const metadata: Metadata = {
  title: "Create Account — RentalHub",
  description:
    "Register for a RentalHub account to rent high-quality equipment or list your own machinery.",
}

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function SignUpPage({ searchParams }: PageProps) {
  const params = await searchParams
  const redirectTo = getSafeRedirect(params.redirect, "/")

  return (
    <AuthCard
      mode="signup"
      title="Create Your Account"
      subtitle="Join thousands of contractors, creators, and event planners renting equipment effortlessly."
      redirectTo={redirectTo}
    >
      <SignUpForm redirectTo={redirectTo} />
    </AuthCard>
  )
}
