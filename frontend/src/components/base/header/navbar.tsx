import { Link } from "react-router";
import { Button } from "../../ui/button";
import Logo from "./logo";
import { useEffect, useState } from "react";
import { useAppDispatch } from "../../../store";
import { authService } from "../../../services/auth/auth";
import { clearUser } from "../../../store/auth/authSlice";
import { useCurrentUser } from "../../../hooks/useCurrentUser";
import { Skeleton } from "../../ui/skeleton";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { CreditCard, LogOut, Settings, User } from "lucide-react";
import { api } from "../../../services/api";
import { LogoutDialog } from "../logoutDialog";

const links = [
    { to: "/#features", label: "Features" },
    { to: "/#how-it-works", label: "How it works" },
    { to: "/#problem-to-solve", label: "What problem it solves" },
    { to: "/#pricing", label: "Pricing" },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const dispatch = useAppDispatch();
    const { data: user, isPending } = useCurrentUser();
    const [logoutOpen, setLogoutOpen] = useState(false);

    const onLogout = async () => {
        setOpen(false);

        try {
            await authService.logout();
        } catch {
        } finally {
            localStorage.removeItem("accessToken");
            delete api.defaults.headers.common.Authorization;
            dispatch(clearUser());
            window.location.replace("/");
        }
    };

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("keydown", onKeyDown);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [open]);



    return (
        <>
            <header className="fixed top-0 left-0 w-full border-b border-zinc-150 backdrop-blur-md z-50 px-5 md:px-0">
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:shadow"
                >
                    Skip to content
                </a>
                <div className="flex justify-between items-center max-w-6xl mx-auto py-5">
                    <div>
                        <Link to={"/"} onClick={() => setOpen(false)}>
                            <Logo />
                        </Link>
                    </div>

                    <nav className="gap-2 items-center hidden lg:flex">
                        {links.map((link) => (
                            <Link key={link.to} to={link.to}>
                                <Button
                                    variant={"ghost"}
                                    className={"px-4 py-5 text-base rounded-lg hover:bg-transparent hover:text-yellow-700"}
                                >
                                    {link.label}
                                </Button>
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        {isPending ? (
                            <>
                                <Skeleton className="hidden h-10 w-28 rounded-sm lg:block" />
                                <div className="hidden items-center gap-3 lg:flex">
                                    <Skeleton className="size-10 rounded-sm" />
                                </div>
                            </>
                        ) : user ? (
                            <>
                                <Link to="/dashboard" className="hidden lg:block">
                                    <Button variant="outline" className="rounded-sm p-4 py-4.5 text-base">
                                        Dashboard
                                    </Button>
                                </Link>
                                <div className="items-center">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger
                                            aria-label="Open account menu"
                                            className="shadow-none text-xl border px-1.5 bg-slate-950 text-white py-0.5 cursor-pointer rounded-sm"
                                        >
                                            <i className="ri-user-3-line"></i>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent align="end" className="w-60 mt-5.5 rounded-sm">
                                            <DropdownMenuGroup>
                                                <DropdownMenuLabel className="font-normal">
                                                    <p className="truncate text-sm font-medium text-zinc-900">{user.name}</p>
                                                    <p className="truncate text-xs text-zinc-500">{user.email}</p>
                                                </DropdownMenuLabel>
                                            </DropdownMenuGroup>
                                            <DropdownMenuSeparator />

                                            <DropdownMenuGroup>
                                                <DropdownMenuItem render={<Link to="/dashboard/profile" />} className="cursor-pointer">
                                                    <User className="size-4" />
                                                    Profile
                                                </DropdownMenuItem>
                                                <DropdownMenuItem render={<Link to="/dashboard/settings" />} className="cursor-pointer">
                                                    <Settings className="size-4" />
                                                    Settings
                                                </DropdownMenuItem>
                                                <DropdownMenuItem render={<Link to="/dashboard/subscription" />} className="cursor-pointer">
                                                    <CreditCard className="size-4" />
                                                    Subscription
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>

                                            <DropdownMenuSeparator />
                                            <DropdownMenuGroup>
                                                <DropdownMenuItem
                                                    onClick={() => setLogoutOpen(true)}
                                                    className="cursor-pointer text-red-600 focus:text-red-600"
                                                >
                                                    <LogOut className="size-4" />
                                                    Log out
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    <LogoutDialog
                                        open={logoutOpen}
                                        onOpenChange={setLogoutOpen}
                                        onConfirm={onLogout}
                                    />
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/signin">
                                    <Button variant="outline" className="p-4 rounded-sm py-4.5 text-base hidden lg:flex">
                                        Sign in
                                    </Button>
                                </Link>
                                <Link to="/signup">
                                    <Button className="rounded-sm p-4 py-4.5 text-base shadow">Try for free</Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Mobile menu: sibling of the header, not inside it */}
            <div
                id="mobile-menu"
                aria-hidden={!open}
                className={`fixed inset-0 z-40 flex flex-col bg-background pt-24 lg:hidden transition-[transform,visibility] duration-300 ease-out ${open ? "translate-x-0 visible" : "translate-x-full invisible"
                    }`}
            >
                <nav className="flex flex-1 flex-col overflow-y-auto px-5">
                    {links.map((link) => (
                        <Link
                            key={link.to}
                            to={link.to}
                            onClick={() => setOpen(false)}
                            className="block border-b py-4 text-base font-medium hover:text-yellow-700"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>
                <div className="p-5">
                    <Link to={"/signin"}>
                        <Button className="w-full rounded-sm py-4.5 text-base" onClick={() => setOpen(false)}>
                            Sign in
                        </Button>
                    </Link>
                </div>
            </div>
        </>
    );
}