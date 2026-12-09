import { redirect } from "next/navigation"

import { PAYMENT_PATH } from "@/lib/constants/routes"

/**
 * Older checkout sessions were created with `/checkout/success` as their
 * success URL. Forward those links to the real receipt page.
 */
export default async function LegacyCheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>
}) {
  const { session_id } = await searchParams
  const sessionId = Array.isArray(session_id) ? session_id[0] : session_id

  redirect(
    sessionId
      ? `${PAYMENT_PATH}/success?session_id=${encodeURIComponent(sessionId)}`
      : `${PAYMENT_PATH}/success`
  )
}
