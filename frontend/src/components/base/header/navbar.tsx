import { Link } from "react-router";
import { Button } from "../../ui/button";
import Logo from "./logo";

export default function Navbar() {
    return (
        <>
            <header className="fixed top-0 left-0 w-full border-b border-zinc-150 backdrop-blur-md z-999999">
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:shadow"
                >
                    Skip to content
                </a>
                <div className="flex justify-between items-center max-w-7xl mx-auto py-5">
                    <div>
                        <Link to={"/"}>
                            <Logo />
                        </Link>
                    </div>
                    <nav className="gap-2 flex items-center">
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
                        <Button variant={"outline"} className={"p-4 rounded-sm py-4.5 text-base"}>
                            Sign in
                        </Button>
                        <Button className={"rounded-sm p-4 py-4.5 text-base shadow"}>
                            Try for free
                        </Button>
                    </div>
                </div>
            </header>
        </>
    );
}