import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import DefaultLayout from "@layouts/DefaultLayout";
import AuthMiddleware from "./middleware/AuthMiddleware";

const DashboardPage = lazy(() => import("@pages/dashboard"));
const UsersPage = lazy(() => import("@pages/access/Users"));
const RolesPage = lazy(() => import("@pages/access/Roles"));
const PermissionsPage = lazy(() => import("@pages/access/Permissions"));
const MessagesPage = lazy(() => import("@pages/whatsapp/Messages"));
const ChatsPage = lazy(() => import("@pages/whatsapp/Chats"));
const BroadcastPage = lazy(() => import("@pages/whatsapp/Broadcast"));
const MediaPage = lazy(() => import("@pages/whatsapp/Media"));
const GroupsPage = lazy(() => import("@pages/whatsapp/Groups"));
const PrivacyPage = lazy(() => import("@pages/whatsapp/Privacy"));
const ComposePage = lazy(() => import("@pages/whatsapp/Compose"));
const StatusPage = lazy(() => import("@pages/whatsapp/Status"));
const FilesPage = lazy(() => import("@pages/storage/Files"));
const FoldersPage = lazy(() => import("@pages/storage/Folders"));
const ApiKeysPage = lazy(() => import("@pages/developer/ApiKeys"));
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
      { path: "whatsapp/chats", element: <ChatsPage /> },
      { path: "whatsapp/broadcast", element: <BroadcastPage /> },
      { path: "whatsapp/messages", element: <MessagesPage /> },
      { path: "whatsapp/media", element: <MediaPage /> },
      { path: "whatsapp/groups", element: <GroupsPage /> },
      { path: "whatsapp/privacy", element: <PrivacyPage /> },
      { path: "whatsapp/compose", element: <ComposePage /> },
      { path: "whatsapp/status", element: <StatusPage /> },
      { path: "storage/files", element: <FilesPage /> },
      { path: "storage/folders", element: <FoldersPage /> },
      { path: "api-keys", element: <ApiKeysPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export default appRoutes;
