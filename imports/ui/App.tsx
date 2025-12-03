import React from "react";
import { renderWithSSR } from "../packages/ssr";
import { AccountPage } from "./pages/account/Index";
import { DashboardPage } from "./pages/dashboard/Index";
import { DashboardPromptEditPage } from "./pages/dashboard/prompts/Edit";
import { DashboardPromptsPage } from "./pages/dashboard/prompts/Index";
import { DashboardPurchasesPage } from "./pages/dashboard/purchases/Index";
import { HomePage } from "./pages/home/Index";
import { NotFoundPage } from "./pages/not-found/Index";
import { PromptDetailPage } from "./pages/prompts/Detail";
import { PromptsListPage } from "./pages/prompts/List";

/**
 * Application routes
 */
const AppRoutes = [
  { path: "/", element: <HomePage /> },
  { path: "/account", element: <AccountPage /> },
  // Public marketplace
  { path: "/prompts", element: <PromptsListPage /> },
  { path: "/prompts/:_id", element: <PromptDetailPage /> },
  // Dashboard (auth protected)
  { path: "/dashboard", element: <DashboardPage /> },
  { path: "/dashboard/prompts", element: <DashboardPromptsPage /> },
  { path: "/dashboard/prompts/new", element: <DashboardPromptEditPage /> },
  { path: "/dashboard/prompts/:id", element: <DashboardPromptEditPage /> },
  { path: "/dashboard/purchases", element: <DashboardPurchasesPage /> },
  // 404 catch-all - must be last. handle.status triggers HTTP 404 in SSR
  { path: "*", element: <NotFoundPage />, handle: { status: 404 } },
];

renderWithSSR(AppRoutes);
