import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { AdminUsersManager } from "@/components/admin/admin-users-manager"
import { auth } from "@/lib/auth"
import { SIGN_IN_PATH, withRedirect } from "@/lib/constants/routes"
import { getDashboardHref, resolveDashboardRole } from "@/lib/dashboard"
import { getUsers } from "@/lib/api/user"
import type { AdminUser } from "@/types"

export const dynamic = "force-dynamic"

const ADMIN_USERS_PATH = "/dashboard/admin/users"

export const metadata: Metadata = {
  title: "All Users — RentalHub",
  description: "Review registered accounts and manage their platform roles.",
}

export default async function AdminUsersPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(withRedirect(SIGN_IN_PATH, ADMIN_USERS_PATH))
  }

  // The admin dashboard is admin-only; everyone else goes to their own home.
  if (resolveDashboardRole(session.user.role) !== "Admin") {
    redirect(getDashboardHref(session.user.role))
  }

  let users: AdminUser[] = []

  try {
    users = await getUsers()
  } catch (error) {
    console.warn("Could not load users for the admin dashboard:", error)
  }

  return (
    <main className="p-2 sm:p-6">
      <AdminUsersManager
        initialUsers={users}
        currentUserId={session.user.id}
      />
    </main>
  )
}
