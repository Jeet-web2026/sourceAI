import { Navigate, Outlet, useLocation } from "react-router";
import { useSelector } from "react-redux";
import { selectIsAuthChecked, selectIsAuthenticated } from "./authSlice";
import { FullPageLoader } from "../../pages/common/fullpageLoader";

export function ProtectedRoute() {
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const isAuthChecked = useSelector(selectIsAuthChecked);
    const location = useLocation();

    if (!isAuthChecked) {
        return <FullPageLoader />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/signin" replace state={{ from: location }} />;
    }

    return <Outlet />;
}