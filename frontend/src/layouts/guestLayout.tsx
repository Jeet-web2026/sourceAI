import type { ReactNode } from "react";
import Navbar from "../components/base/header/navbar";

type GuestLayoutType = {
    children: ReactNode
}

export default function GuestLayout({ children }: GuestLayoutType) {
    return (<>
        <Navbar />
        {children}
    </>);
}