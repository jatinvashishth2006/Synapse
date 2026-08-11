import { AppLayout } from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import AgentNetwork from "./pages/AgentNetwork";
import RequestDetail from "./pages/RequestDetail";
import NotionKnowledgeBase from "./pages/NotionKnowledgeBase";
import NotFound from "./pages/NotFound";

export const routers = [
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { path: "/", name: "dashboard", element: <Dashboard /> },
      { path: "/agents", name: "agents", element: <AgentNetwork /> },
      { path: "/knowledge-base", name: "knowledge-base", element: <NotionKnowledgeBase /> },
      { path: "/requests/:id", name: "request-detail", element: <RequestDetail /> },
    ],
  },
  /* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */
  {
    path: "*",
    name: "404",
    element: <NotFound />,
  },
];

declare global {
  interface Window {
    __routers__: typeof routers;
  }
}

window.__routers__ = routers;
