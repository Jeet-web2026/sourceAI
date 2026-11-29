import { Link } from "react-router";
import { Button } from "../../ui/button";
import Logo from "./logo";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "../../ui/sheet";
import { motion } from "motion/react";
import { useState } from "react";

export default function Navbar() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <header className="fixed top-0 left-0 w-full border-b border-zinc-150 backdrop-blur-md z-999999 px-5 md:px-0">
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:shadow"
                >
                    Skip to content
                </a>
                <div className="flex justify-between items-center max-w-6xl mx-auto py-5">
                    <div>
                        <Link to={"/"}>
                            <Logo />
                        </Link>
                    </div>
                    <nav className="gap-2 flex items-center hidden lg:flex">
                        <Link to={"/features"}>
                            <Button
                                variant={"ghost"}
                                className={"px-4 py-5 text-base rounded-lg hover:bg-transparent hover:text-yellow-700"}
                            >Features</Button>
                        </Link>
                        <Link to={"/how-it-works"}>
                            <Button
                                variant={"ghost"}
                                className={"px-4 py-5 text-base rounded-lg hover:bg-transparent hover:text-yellow-700"}
                            >How it works</Button>
                        </Link>
                        <Link to={"/problem-to-solve"}>
                            <Button
                                variant={"ghost"}
                                className={"px-4 py-5 text-base rounded-lg hover:bg-transparent hover:text-yellow-700"}
                            >What problem is solves</Button>
                        </Link>
                        <Link to={"/pricing"}>
                            <Button
                                variant={"ghost"}
                                className={"px-4 py-5 text-base rounded-lg hover:bg-transparent hover:text-yellow-700"}
                            >Pricing</Button>
                        </Link>
                    </nav>
                    <div className="flex items-center gap-3">
                        <Button variant={"outline"} className={"p-4 rounded-sm py-4.5 text-base hidden lg:flex"}>
                            Sign in
                        </Button>
                        <Button className={"rounded-sm p-4 py-4.5 text-base shadow"}>
                            Try for free
                        </Button>
                        <Sheet open={open} onOpenChange={setOpen}>
                            <SheetTrigger render={
                                <Button variant={"outline"} aria-label="Open menu" className={"rounded-sm p-3 py-4.5 text-base bg-yellow-400 border border-yellow-400 lg:hidden flex"}>
                                    <i className={`${open ? "ri-close-line" : "ri-menu-3-fill"} text-lg`} aria-hidden="true"></i>
                                </Button>
                            } />
                            <SheetContent showCloseButton={false}>
                                {/* X button, placed over the hamburger */}
                                <SheetClose render={
                                    <Button variant={"outline"} aria-label="Close menu" className={"absolute top-5 right-5 rounded-sm p-3 py-4.5 text-base bg-yellow-400 border border-yellow-400 flex"}>
                                        <motion.i
                                            className="ri-close-line text-lg"
                                            aria-hidden="true"
                                            initial={{ rotate: -90, opacity: 0 }}
                                            animate={{ rotate: 0, opacity: 1 }}
                                            transition={{ duration: 0.3, delay: 0.1 }}
                                        />
                                    </Button>
                                } />

                                <SheetHeader className="pt-5 pr-20">
                                    <SheetTitle>Menu</SheetTitle>
                                    <SheetDescription>Explore the product or sign in.</SheetDescription>
                                </SheetHeader>

                                <nav className="flex flex-1 flex-col overflow-y-auto px-4 pt-4">
                                    {[
                                        { to: "/features", label: "Features" },
                                        { to: "/how-it-works", label: "How it works" },
                                        { to: "/problem-to-solve", label: "What problem it solves" },
                                        { to: "/pricing", label: "Pricing" },
                                    ].map((link, i) => (
                                        <motion.div
                                            key={link.to}
                                            initial={{ opacity: 0, x: 40 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.15 + i * 0.08 }}
                                        >
                                            <SheetClose
                                                nativeButton={false}
                                                render={<Link to={link.to} />}
                                                className="block border-b py-4 text-base font-medium hover:text-yellow-700"
                                            >
                                                {link.label}
                                            </SheetClose>
                                        </motion.div>
                                    ))}
                                </nav>

                                <SheetFooter>
                                    <Button className="rounded-sm py-4.5 text-base">Sign in</Button>
                                </SheetFooter>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>
        </>
    );
}