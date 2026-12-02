import ReactDOM from "react-dom/client";
import "./index.css";
import { Component } from "./component";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "./components/ui/toast/toaster";
import { ContextManager } from "./pages/manager";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { KeyCloakProvider } from "./service/auth/useKc";
import { proxyClient } from "./service/api";
import { DoLogin } from "./pages/manager/do-login";
import { Accounts } from "./pages/admin-user";
import Groups from "./pages/admin-user/groups";
import UserRoles from "./pages/admin-user/users/userRoles";
import { UserPaginationProvider } from "./hooks/useUserPagination";
import { BASE_PATH } from "./constants/base-path";

const queryClient = new QueryClient();
const router = createBrowserRouter([
  {
    path: `${BASE_PATH}/contextos`,
    element: (
      <div className="h-screen w-screen">
        <QueryClientProvider client={queryClient}>
          <UserPaginationProvider>
            <ContextManager />
          </UserPaginationProvider>
        </QueryClientProvider>
        <Toaster />
      </div>
    )
  },
  {
    path: `${BASE_PATH}/management`,
    element: (
      <QueryClientProvider client={queryClient}>
        <Accounts />
        <Toaster />
      </QueryClientProvider>
    )
  },
  {
    path: `${BASE_PATH}/user/roles/:userId`,
    element: (
      <QueryClientProvider client={queryClient}>
        <UserRoles />
        <Toaster />
      </QueryClientProvider>
    )
  },
  {
    path: `${BASE_PATH}/groups/management`,
    element: (
      <QueryClientProvider client={queryClient}>
        <Groups />
        <Toaster />
      </QueryClientProvider>
    )
  },
  {
    path: `${BASE_PATH}/btn-login`,
    element: <DoLogin />
  },
  {
    path: BASE_PATH,
    element: (
      <div className="h-screen w-screen">
        <Component />
        <Toaster />
      </div>
    )
  }
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <KeyCloakProvider httpClient={proxyClient} onLoad="check-sso">
    <RouterProvider router={router} />
  </KeyCloakProvider>
);
