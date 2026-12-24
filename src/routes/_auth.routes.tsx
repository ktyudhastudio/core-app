import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import AuthLayout from "@layouts/AuthLayout";
import GuestMiddleware from "./middleware/GuestMiddleware";

const RequestPage = lazy(() => import("@pages/auth/Request"));
const VerifyPage = lazy(() => import("@pages/auth/Verify"));

const authRoutes: RouteObject[] = [
  {
    element: (
      <GuestMiddleware>
        <AuthLayout />
      </GuestMiddleware>
    ),
    children: [
      { path: "/login", element: <RequestPage /> },
      { path: "/verify", element: <VerifyPage /> },
    ],
  },
];

export default authRoutes;
