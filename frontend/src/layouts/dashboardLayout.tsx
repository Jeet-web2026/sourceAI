import type { ReactNode } from "react";
import { DashboardMain } from "../components/base/dashboard/dashboard-main";
import { DashboardSidebar } from "../components/base/dashboard/dashboard-sidebar";
import { SidebarProvider } from "../components/ui/sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <SidebarProvider>
            <DashboardSidebar />
            <DashboardMain>
                {children}
            </DashboardMain>
        </SidebarProvider>
    );
}