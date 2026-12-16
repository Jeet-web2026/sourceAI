import { createBrowserRouter } from "react-router";
import BaseLayout from "../layouts/baseLayouts";
import NotFoundPage from "../pages/notFountPage";
import LandinPage from "../pages/landingPage";
import SignIn from "../pages/auth/signin";
import SignUp from "../pages/auth/signup";
import { Dashboard } from "../pages/dashboard/dashboard";
import { PublicOnlyRoute } from "../store/auth/publicOnlyRoute";
import { ProtectedRoute } from "../store/auth/protectedRoute";

export const router = createBrowserRouter([
    {
        element: <BaseLayout />,
        children: [{ index: true, element: <LandinPage /> }],
    },

    {
        element: <PublicOnlyRoute />,
        children: [
            { path: "/signin", element: <SignIn /> },
            { path: "/signup", element: <SignUp /> },
        ],
    },

    {
        element: <ProtectedRoute />,
        children: [
            { path: "/dashboard", element: <Dashboard /> },
        ],
    },

    { path: "*", element: <NotFoundPage /> },
]);