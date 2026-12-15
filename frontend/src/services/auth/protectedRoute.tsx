import { Navigate, Outlet } from "react-router";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { FullPageLoader } from "../../pages/common/fullpageLoader";

export function ProtectedRoute() {
    const { data: user, isPending } = useCurrentUser();
    if (isPending) return <FullPageLoader />; 
    if (!user) return <Navigate to="/signin" replace />;
    return <Outlet />;
}