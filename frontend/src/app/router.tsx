import { createBrowserRouter } from "react-router";
import BaseLayout from "../layouts/baseLayouts";
import NotFoundPage from "../pages/notFountPage";
import LandinPage from "../pages/landingPage";
import SignIn from "../pages/auth/signin";
import SignUp from "../pages/auth/signup";
import { Dashboard } from "../pages/dashboard/dashboard";

export const router = createBrowserRouter([
    {
        element: <BaseLayout />,
        children: [{ index: true, element: <LandinPage /> },
        {
            path: "dashboard", element: <Dashboard />
        }
        ],
    },
    { path: "/signin", element: <SignIn /> },
    { path: "/signup", element: <SignUp /> },
    { path: "*", element: <NotFoundPage /> },
]);