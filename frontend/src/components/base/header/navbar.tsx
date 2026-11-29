import { Link } from "react-router";
import { Button } from "../../ui/button";
import Logo from "./logo";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "../../ui/sheet";
import { motion } from "motion/react";

export default function Navbar() {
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
                        <Sheet>
                            <SheetTrigger render={
                                <Button variant={"outline"} className={"rounded-sm p-3 py-4.5 text-base bg-yellow-400 border border-yellow-400 md:hidden flex"}>
                                    <i className="ri-menu-3-fill text-lg"></i>
                                </Button>
                            } />
                            <SheetContent>
                                <SheetHeader>
                                    <SheetTitle>Menu</SheetTitle>
                                    <SheetDescription>Explore the product or sign in.</SheetDescription>
                                </SheetHeader>

                                <nav className="grid flex-1 auto-rows-min grid-cols-2 gap-3 px-4">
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
                                                className="flex h-full min-h-24 items-end rounded-sm border p-4 text-base font-medium hover:border-yellow-400 hover:text-yellow-700"
                                            >
                                                {link.label}
                                            </SheetClose>
                                        </motion.div>
                                    ))}
                                </nav>

                                <SheetFooter>
                                    <Button className="rounded-sm py-4.5 text-base">Sign in</Button>
                                    <SheetClose render={<Button variant="outline" className="rounded-sm py-4.5 text-base" />}>
                                        Close
                                    </SheetClose>
                                </SheetFooter>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>
        </>
    );
}