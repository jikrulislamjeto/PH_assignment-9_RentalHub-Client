"use client"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useSession } from "@/lib/auth-client";
import {
    LayoutDashboard,
    CalendarClock,
    Heart,
    User,
    PlusSquare,
    Package,
    ClipboardList,
    Users,
    ShieldCheck,
    BarChart3,
} from "lucide-react"

type MenuItem = {
    id: string
    name: string
    url: string
    icon: React.ElementType
}

const menuItemsByRole: Record<string, MenuItem[]> = {
    Customer: [
        {
            id: "customer-overview",
            name: "Dashboard",
            url: "/dashboard",
            icon: LayoutDashboard,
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

const roleLabelMap: Record<string, string> = {
    Customer: "Customer Dashboard",
    Owner: "Owner Dashboard",
    Admin: "Admin Dashboard",
}

export function DashboardSidebar() {
    const { data: session } = useSession();
    const role = (session?.user?.role as string) || "Customer";
    const items = menuItemsByRole[role] ?? menuItemsByRole["Customer"];

    return (
        <Sidebar>
            <SidebarHeader className="px-4 py-3 text-lg font-semibold">
                RentalHub
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>{roleLabelMap[role] ?? "Dashboard"}</SidebarGroupLabel>
                    <SidebarMenu>
                        {items.map((item) => (
                            <SidebarMenuItem key={item.id}>
                                <SidebarMenuButton render={<a href={item.url} />}>
                                    <item.icon />
                                    <span>{item.name}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter />
        </Sidebar>
    )
}
