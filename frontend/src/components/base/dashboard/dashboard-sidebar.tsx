import { LayoutDashboard, Users, FileText, Settings } from "lucide-react";
import {
    Sidebar, SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "../../ui/sidebar";
import { Link, useLocation } from "react-router";



const menuItems = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Users", href: "/dashboard/users", icon: Users },
    { title: "Documents", href: "/dashboard/documents", icon: FileText },
    { title: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardSidebar() {
    const { pathname } = useLocation();

    const isActive = (href: string) =>
        href === "/dashboard" ? pathname === href : pathname.startsWith(href);

    return (
        <Sidebar className="[&_[data-sidebar=sidebar]]:bg-white">
            <SidebarHeader className="bg-white px-4 py-4">
                <span className="text-lg font-semibold">My App</span>
            </SidebarHeader>

            <SidebarContent className="bg-white">
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {menuItems.map((item) => (
                                <SidebarMenuItem key={item.href}>
                                    <SidebarMenuButton
                                        isActive={isActive(item.href)}
                                        className="h-10 rounded-lg px-3 text-neutral-700 hover:!bg-yellow-100 hover:text-neutral-900 data-[active=true]:!bg-yellow-400 data-[active=true]:font-semibold data-[active=true]:text-neutral-950"
                                    >
                                        <Link
                                            to={item.href}
                                            aria-current={isActive(item.href) ? "page" : undefined}
                                            className="flex w-full items-center gap-3"
                                        >
                                            <item.icon className="size-4 shrink-0" />
                                            <span className="text-sm">{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}