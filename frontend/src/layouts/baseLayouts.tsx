import { Outlet } from "react-router";
import { CursorDot } from "../custom-animations/cursorDot";

export default function BaseLayout() {
    return (
        <>
            <main className="bg-[#FAFAF7] w-full">
                <CursorDot />
                <Outlet />
            </main>
        </>
    );
}