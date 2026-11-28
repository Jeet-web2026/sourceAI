import { Outlet } from "react-router";

export default function BaseLayout() {
    return (
        <>
            <main className="bg-[#FAFAF7] w-full">
                <Outlet />
            </main>
        </>
    );
}