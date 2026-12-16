import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";
import {
    selectIsAuthenticated,
    selectIsAuthChecked,
} from "./authSlice";

export function PublicOnlyRoute() {
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const isAuthChecked = useSelector(selectIsAuthChecked);

    if (!isAuthChecked) {
        return (
            <div className="flex h-screen items-center justify-center text-sm text-neutral-500">
                Loading...
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}