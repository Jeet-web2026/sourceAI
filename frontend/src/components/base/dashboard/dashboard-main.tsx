import type { ReactNode } from "react";
import { SidebarInset, SidebarTrigger } from "../../ui/sidebar";


export function DashboardMain({ children }: { children: ReactNode }) {
    return (
        <SidebarInset className="bg-neutral-50">
            <header className="flex h-14 items-center gap-2 border-b bg-white px-4">
                <SidebarTrigger />
            </header>

            <main className="flex-1 p-6">{children}</main>
        </SidebarInset>
    );
}