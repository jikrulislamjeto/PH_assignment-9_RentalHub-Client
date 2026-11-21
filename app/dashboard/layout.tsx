import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "../components/DashboardSidebar"

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <DashboardSidebar />
      <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
        <SidebarTrigger className="-ml-1" />
        {children}
      </main>
    </SidebarProvider>
  )
}

export default DashboardLayout
