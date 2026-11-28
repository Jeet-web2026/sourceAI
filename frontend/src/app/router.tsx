import { createBrowserRouter } from "react-router";
import BaseLayout from "../layouts/baseLayouts";
import NotFoundPage from "../pages/notFountPage";
import LandinPage from "../pages/landingPage";

export const router = createBrowserRouter([
    {
        element: <BaseLayout />,
        children: [{ index: true, element: <LandinPage /> }],
    },
    { path: "*", element: <NotFoundPage /> },
]);