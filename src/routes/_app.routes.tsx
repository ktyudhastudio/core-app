import { lazy } from "react";
import { Navigate, type RouteObject } from "react-router-dom";
import DefaultLayout from "@layouts/DefaultLayout";
import DeviceScope from "@modules/whatsapp/device/DeviceScope";
import AuthMiddleware from "./middleware/AuthMiddleware";

const DashboardPage = lazy(() => import("@pages/dashboard"));
const UsersPage = lazy(() => import("@pages/access/Users"));
const RolesPage = lazy(() => import("@pages/access/Roles"));
const PermissionsPage = lazy(() => import("@pages/access/Permissions"));
const BroadcastPage = lazy(() => import("@pages/whatsapp/Broadcast"));
const GroupsPage = lazy(() => import("@pages/whatsapp/Groups"));
const PrivacyPage = lazy(() => import("@pages/whatsapp/Privacy"));
const ComposePage = lazy(() => import("@pages/whatsapp/Compose"));
const DevicesPage = lazy(() => import("@pages/whatsapp/Devices"));
const FilesPage = lazy(() => import("@pages/storage/Files"));
const FoldersPage = lazy(() => import("@pages/storage/Folders"));
const ApiKeysPage = lazy(() => import("@pages/developer/ApiKeys"));
const AccountPage = lazy(() => import("@pages/account/Settings"));
const NotFoundPage = lazy(() => import("@pages/global/OtherPage/NotFoundPage"));

const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: (
      <AuthMiddleware>
        <DefaultLayout />
      </AuthMiddleware>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "users", element: <UsersPage /> },
      { path: "roles", element: <RolesPage /> },
      { path: "permissions", element: <PermissionsPage /> },
      {
        path: "whatsapp",
        element: <DeviceScope />,
        children: [
          { path: "devices", element: <DevicesPage /> },
          { path: "broadcast", element: <BroadcastPage /> },
          { path: "messages", element: <Navigate to="/whatsapp/compose" replace /> },
          { path: "media", element: <Navigate to="/whatsapp/compose" replace /> },
          { path: "groups", element: <GroupsPage /> },
          { path: "privacy", element: <PrivacyPage /> },
          { path: "compose", element: <ComposePage /> },
          { path: "status", element: <Navigate to="/whatsapp/devices" replace /> },
        ],
      },
      { path: "storage/files", element: <FilesPage /> },
      { path: "storage/folders", element: <FoldersPage /> },
      { path: "api-keys", element: <ApiKeysPage /> },
      { path: "account/settings", element: <AccountPage />, handle: { title: "My account" } },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export default appRoutes;
