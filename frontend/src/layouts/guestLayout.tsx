import type { ReactNode } from "react";
import Navbar from "../components/base/header/navbar";
import Footer from "../components/base/footer/footer";
import ScrollToHash from "../components/base/header/scrollHash";

type GuestLayoutType = {
    children: ReactNode
}

export default function GuestLayout({ children }: GuestLayoutType) {
    return (<>
        <Navbar />
        <ScrollToHash />
        {children}
        <Footer />
    </>);
}