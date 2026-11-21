"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import {
  BarChart3,
  CalendarClock,
  ClipboardList,
  HardHat,
  Heart,
  LayoutDashboard,
  Package,
  PlusSquare,
  ShieldCheck,
  User,
  Users,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { useSession } from "@/lib/auth-client"
import {
  getInitials,
  resolveDashboardRole,
  type DashboardRole,
} from "@/lib/dashboard"

export type DashboardMenuItem = {
  id: string
  name: string
  url: string
  icon: LucideIcon
  /** Overview links should only highlight on an exact match, not on their sub-pages. */
  exact?: boolean
}

export const menuItemsByRole: Record<DashboardRole, DashboardMenuItem[]> = {
  Customer: [
    {
      id: "customer-overview",
      name: "Dashboard",
      url: "/dashboard/customer",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      id: "customer-bookings",
      name: "My Bookings",
      url: "/dashboard/bookings",
      icon: CalendarClock,
    },
    {
      id: "customer-favorites",
      name: "My Favorites",
      url: "/dashboard/favorites",
      icon: Heart,
    },
    {
      id: "customer-profile",
      name: "Profile Settings",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
  Owner: [
    {
      id: "owner-overview",
      name: "Overview",
      url: "/dashboard/owner",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      id: "owner-add-equipment",
      name: "Add Equipment",
      url: "/dashboard/owner/add",
      icon: PlusSquare,
    },
    {
      id: "owner-my-equipment",
      name: "My Equipment",
      url: "/dashboard/owner/equipment",
      icon: Package,
    },
    {
      id: "owner-my-rentals",
      name: "My Rentals",
      url: "/dashboard/owner/rentals",
      icon: ClipboardList,
    },
    {
      id: "owner-analytics",
      name: "Analytics",
      url: "/dashboard/owner/analytics",
      icon: BarChart3,
    },
    {
      id: "owner-profile",
      name: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
  Admin: [
    {
      id: "admin-overview",
      name: "Overview",
      url: "/dashboard/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      id: "admin-all-users",
      name: "All Users",
      url: "/dashboard/admin/users",
      icon: Users,
    },
    {
      id: "admin-all-equipment",
      name: "All Equipment",
      url: "/dashboard/admin/equipment",
      icon: ShieldCheck,
    },
    {
      id: "admin-all-rentals",
      name: "All Rentals",
      url: "/dashboard/admin/rentals",
      icon: ClipboardList,
    },
    {
      id: "admin-analytics",
      name: "Analytics",
      url: "/dashboard/admin/analytics",
      icon: BarChart3,
    },
    {
      id: "admin-profile",
      name: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
}

const roleLabelMap: Record<DashboardRole, string> = {
  Customer: "Customer Dashboard",
  Owner: "Owner Dashboard",
  Admin: "Admin Dashboard",
}

function isActivePath(pathname: string, item: DashboardMenuItem) {
  if (item.exact) return pathname === item.url
  return pathname === item.url || pathname.startsWith(`${item.url}/`)
}

export function DashboardSidebar() {
  const { data: session, isPending } = useSession()
  const { isMobile, setOpenMobile } = useSidebar()
  const pathname = usePathname()

  const role = resolveDashboardRole(session?.user?.role)
  const items = menuItemsByRole[role]

  const userName = session?.user?.name ?? "Guest user"
  const userEmail = session?.user?.email ?? "Not signed in"

  return (
    <Sidebar className="top-16 h-[calc(100svh-4rem)]">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="RentalHub home"
              render={<Link href="/" />}
            >
              <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <HardHat aria-hidden="true" className="size-4" />
              </div>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-semibold">
                  RentalHub
                </span>
                <span className="truncate text-xs text-sidebar-foreground/60">
                  {isPending ? "Dashboard" : roleLabelMap[role]}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {isPending
                ? Array.from({ length: 4 }).map((_, index) => (
                    <SidebarMenuItem key={`menu-skeleton-${index}`}>
                      <div className="flex h-8 items-center gap-2 rounded-md px-2">
                        <div className="size-4 rounded bg-sidebar-accent" />
                        <div className="h-4 w-28 rounded bg-sidebar-accent" />
                      </div>
                    </SidebarMenuItem>
                  ))
                : items.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={isActivePath(pathname, item)}
                        tooltip={item.name}
                        onClick={() => {
                          if (isMobile) setOpenMobile(false)
                        }}
                      >
                        <item.icon aria-hidden="true" />
                        <span>{item.name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2.5 rounded-lg px-1 py-1.5">
          <div className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-primary text-[11px] font-semibold text-sidebar-primary-foreground">
            {getInitials(userName)}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-medium">{userName}</p>
            <p className="truncate text-xs text-sidebar-foreground/60">
              {userEmail}
            </p>
          </div>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
