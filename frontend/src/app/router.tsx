import { createBrowserRouter } from "react-router";
import BaseLayout from "../layouts/baseLayouts";
import NotFoundPage from "../pages/notFountPage";
import LandinPage from "../pages/landingPage";
import SignIn from "../pages/auth/signin";
import SignUp from "../pages/auth/signup";
import ComingSoonPage from "../pages/comingSoonPage";

export const router = createBrowserRouter([
    {
        element: <BaseLayout />,
        children: [{ index: true, element: <LandinPage /> },
        {
            path: "dashboard", element: <ComingSoonPage feature="Dashboard" />
        }
        ],
    },
    { path: "/signin", element: <SignIn /> },
    { path: "/signup", element: <SignUp /> },
    { path: "*", element: <NotFoundPage /> },
]);