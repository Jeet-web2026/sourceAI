import { Link } from "react-router";
import { Button } from "../../ui/button";
import Logo from "./logo";
import { useEffect, useState } from "react";

const links = [
    { to: "/#features", label: "Features" },
    { to: "/#how-it-works", label: "How it works" },
    { to: "/#problem-to-solve", label: "What problem it solves" },
    { to: "/#pricing", label: "Pricing" },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);

    // Close on Escape + lock page scroll while the menu is open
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

                    <div className="flex items-center gap-3">
                        <Link to={"/signin"}>
                            <Button variant={"outline"} className={"p-4 rounded-sm py-4.5 text-base hidden lg:flex"}>
                                Sign in
                            </Button>
                        </Link>
                        <Link to={"signup"}>
                            <Button className={"rounded-sm p-4 py-4.5 text-base shadow"}>
                                Try for free
                            </Button>
                        </Link>
                        <Button
                            type="button"
                            variant="outline"
                            aria-label={open ? "Close menu" : "Open menu"}
                            aria-expanded={open}
                            aria-controls="mobile-menu"
                            onClick={() => setOpen((v) => !v)}
                            className="lg:hidden flex items-center justify-center rounded-sm border border-yellow-400 bg-yellow-400 p-4 px-3 hover:bg-yellow-400"
                        >
                            <i className={`${open ? "ri-close-line" : "ri-menu-3-fill"} text-lg`} aria-hidden="true"></i>
                        </Button>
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