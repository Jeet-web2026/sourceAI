import { LayoutDashboard, FileText, Settings, CreditCard, User } from "lucide-react";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "../../ui/sidebar";
import { Link, useLocation, useNavigate } from "react-router";
import { SidebarPremiumCard } from "./sidebar-premium-card";
import LogoMark from "../header/logoMark";
import { authService } from "../../../services/auth/auth";
import { useAppDispatch } from "../../../store";
import { clearUser } from "../../../store/auth/authSlice";
import { useState } from "react";
import { LogoutDialog } from "../logoutDialog";
import { Skeleton } from "../../ui/skeleton";
import { persister, queryClient } from "../../../lib/queryClient";
import { useSubscriptionData } from "../../../hooks/useSubscriptionData";

const menuItems = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Chat with Documents", href: "/dashboard/documents", icon: FileText },
    { title: "Subscription", href: "/dashboard/subscription", icon: CreditCard },
    { title: "Profile", href: "/dashboard/profile", icon: User },
    { title: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardSidebar() {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [logoutOpen, setLogoutOpen] = useState(false);
    const { data, error, retry } = useSubscriptionData();

    const isActive = (href: string) =>
        href === "/dashboard" ? pathname === href : pathname.startsWith(href);

    const handleLogout = async () => {
        await authService.logout();
        queryClient.clear();
        await persister.removeClient();
        dispatch(clearUser());
        navigate("/signin", { replace: true });
    };

    return (
        <Sidebar className="[&_[data-sidebar=sidebar]]:bg-white">
            <SidebarHeader className="bg-white px-4 py-[9.2px] border-b">
                <Link to={"/"} className="flex items-center gap-2">
                    <div>
                        <LogoMark />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-serif text-[21px] leading-none font-bold">
                            SourceSense
                        </span>
                        <span className="text-xs">Dashboard</span>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent className="bg-white pt-2">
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

            <SidebarFooter className="gap-3 bg-white p-3">

                {error ? (
                    <div className="rounded-lg border p-3 text-sm">
                        <p className="text-red-600">Couldn't load your plan.</p>
                        <button type="button" onClick={() => retry()} className="mt-1 cursor-pointer font-semibold underline">
                            Try again
                        </button>
                    </div>
                ) : !data ? (
                    <Skeleton className="h-52 w-full rounded-xl" />
                ) : data.nxtPlan ? (
                    <SidebarPremiumCard
                        nextPlan={data.nxtPlanName ?? undefined}
                        currentCredits={data.credits.total ?? 0}
                        nextCredits={data.nxtPlanPrice ?? 0}
                        features={data.nxtPlanFeatures ?? undefined}
                        nextPlanCode={data.nxtPlanCode ?? undefined}
                    />
                ) : null}

                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            onClick={() => setLogoutOpen(true)}
                            className="h-10 gap-3 rounded-lg px-3 text-neutral-700 hover:!bg-neutral-100 hover:text-neutral-900 cursor-pointer"
                        >
                            <i className="ri-shut-down-line"></i>
                            <span className="text-sm">Log out</span>
                        </SidebarMenuButton>

                        <LogoutDialog
                            open={logoutOpen}
                            onOpenChange={setLogoutOpen}
                            onConfirm={handleLogout}
                        />
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}