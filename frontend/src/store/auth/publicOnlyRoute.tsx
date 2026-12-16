import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";
import {
    selectIsAuthenticated,
    selectIsAuthChecked,
} from "./authSlice";
import { FullPageLoader } from "../../pages/common/fullpageLoader";

export function PublicOnlyRoute() {
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const isAuthChecked = useSelector(selectIsAuthChecked);

    if (!isAuthChecked) {
        return <FullPageLoader />;
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}