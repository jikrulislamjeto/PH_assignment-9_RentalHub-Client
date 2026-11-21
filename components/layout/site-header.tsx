"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { LayoutDashboard, Search } from "lucide-react"
import { cn } from "cn"

import { buttonVariants, Button } from "@/components/ui/button"
import { useSession, authClient } from "@/lib/auth-client"
import { getDashboardHref } from "@/lib/dashboard"
import { Brand } from "./brand"
import { MainNav } from "./main-nav"
import { MobileNav } from "./mobile-nav"

function SiteHeader() {
  const { data: session } = useSession()
  const router = useRouter()

  async function handleLogout() {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-black/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Brand />

        <MainNav className="ml-6" />

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link
            href="/equipment"
            aria-label="Search equipment"
            className={cn(
              buttonVariants({
                variant: "ghost",
                size: "icon-lg",
                className: "text-white/60 hover:bg-white/10 hover:text-white",
              })
            )}
          >
            <Search />
          </Link>

          <span
            aria-hidden="true"
            className="mx-1 hidden h-5 w-px bg-white/10 sm:block"
          />

          {session?.user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="hidden text-sm font-medium text-white/80 xl:inline">
                Welcome,{" "}
                <span className="font-semibold text-white">
                  {session.user.name}
                </span>
              </span>
              <Link
                href={getDashboardHref(session.user.role)}
                className={cn(
                  buttonVariants({
                    size: "lg",
                    className:
                      "rounded-xl bg-white px-4 font-semibold text-black shadow-sm hover:bg-white/90",
                  })
                )}
              >
                <LayoutDashboard aria-hidden="true" className="size-4" />
                Dashboard
              </Link>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="lg"
                className="rounded-xl border border-white/15 px-4 text-sm font-semibold text-white/80 hover:border-white/30 hover:bg-white/10 hover:text-white"
              >
                Logout
              </Button>
            </div>
          ) : (
            <>
              <Link
                href="/signin"
                className={cn(
                  buttonVariants({
                    variant: "ghost",
                    size: "lg",
                    className:
                      "hidden px-3 text-sm text-white/65 hover:bg-white/10 hover:text-white sm:inline-flex",
                  })
                )}
              >
                Login
              </Link>

              <Link
                href="/signup"
                className={cn(
                  buttonVariants({
                    size: "lg",
                    className:
                      "hidden rounded-xl bg-white px-4 font-semibold text-black shadow-sm hover:bg-white/90 sm:inline-flex",
                  })
                )}
              >
                Register
              </Link>
            </>
          )}

          <MobileNav />
        </div>
      </div>
    </header>
  )
}

export { SiteHeader }
