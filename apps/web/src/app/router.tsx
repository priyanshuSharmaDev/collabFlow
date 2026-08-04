import { createBrowserRouter, Navigate } from "react-router";
import { AppLayout } from "../components/layout/AppLayout";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { EditorPage } from "../pages/EditorPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/documents" replace /> },
      { path: "documents", element: <DashboardPage view="all" /> },
      { path: "shared", element: <DashboardPage view="shared" /> },
      { path: "recent", element: <DashboardPage view="recent" /> },
      { path: "starred", element: <DashboardPage view="starred" /> },
      { path: "trash", element: <DashboardPage view="trash" /> },
      { path: "templates", element: <DashboardPage view="templates" /> },
      { path: "settings", element: <DashboardPage view="settings" /> }
    ]
  },
  { path: "/documents/:documentId", element: <EditorPage /> }
]);
