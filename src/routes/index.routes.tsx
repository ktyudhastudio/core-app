import type { RouteObject } from "react-router-dom";
import _appRoutes from "./_app.routes";
import _authRoutes from "./_auth.routes";
import NotFoundPage from "@pages/global/OtherPage/NotFoundPage";
import RouteError from "./RouteError";


export default function getBrowserRoutes(): RouteObject[] {
  const routes: RouteObject[] = [
    ..._authRoutes,
    ..._appRoutes,
    { path: "*", element: <NotFoundPage /> },
  ];

  /** errorElement di tiap route teratas → error child route ditangkap di sini */
  return routes.map((route) => ({ ...route, errorElement: route.errorElement ?? <RouteError /> }));
}
