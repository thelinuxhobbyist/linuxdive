import {
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { RootLayout } from "./routes/root";
import { AccountPage } from "./routes/AccountPage";
import { HomePage } from "./routes/HomePage";
import { AssistPage } from "./routes/AssistPage";
import { LoginPage } from "./routes/LoginPage";
import { OnboardingPage } from "./routes/OnboardingPage";
import { PathwayPage } from "./routes/PathwayPage";
import { RegisterPage } from "./routes/RegisterPage";
import { ResourcePage } from "./routes/ResourcePage";
import { AdminCatalogPage } from "./routes/admin/AdminCatalogPage";
import { AdminChangePasswordPage } from "./routes/admin/AdminChangePasswordPage";
import { AdminDashboardPage } from "./routes/admin/AdminDashboardPage";
import { AdminLayout } from "./routes/admin/AdminLayout";
import { AdminLearnersPage } from "./routes/admin/AdminLearnersPage";
import { AdminLoginPage } from "./routes/admin/AdminLoginPage";
import { AdminPathwayEditPage } from "./routes/admin/AdminPathwayEditPage";
import { AdminPathwaysPage } from "./routes/admin/AdminPathwaysPage";
import { AdminSetupPage } from "./routes/admin/AdminSetupPage";
import { AdminSitePage } from "./routes/admin/AdminSitePage";
import { AdminUsersPage } from "./routes/admin/AdminUsersPage";

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const onboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/onboarding",
  component: OnboardingPage,
});

const assistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/assist",
  component: AssistPage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/register",
  component: RegisterPage,
});

const accountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/account",
  component: AccountPage,
});

const pathwayRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pathways/$slug",
  component: function PathwayRoute() {
    const { slug } = pathwayRoute.useParams();
    return <PathwayPage slug={slug} />;
  },
});

const resourceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/resources/$slug",
  component: function ResourceRoute() {
    const { slug } = resourceRoute.useParams();
    return <ResourcePage slug={slug} />;
  },
});

const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/login",
  component: AdminLoginPage,
});

const adminSetupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/setup",
  component: AdminSetupPage,
});

const adminChangePasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/change-password",
  component: AdminChangePasswordPage,
});

const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminLayout,
});

const adminIndexRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/",
  component: AdminDashboardPage,
});

const adminPathwaysRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/pathways",
  component: AdminPathwaysPage,
});

const adminPathwayNewRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/pathways/new",
  component: function AdminPathwayNewRoute() {
    return <AdminPathwayEditPage />;
  },
});

const adminPathwayEditRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/pathways/$id",
  component: function AdminPathwayEditRoute() {
    const { id } = adminPathwayEditRoute.useParams();
    return <AdminPathwayEditPage id={id} />;
  },
});

const adminCatalogRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/catalog",
  component: AdminCatalogPage,
});

const adminSiteRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/site",
  component: AdminSitePage,
});

const adminUsersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/users",
  component: AdminUsersPage,
});

const adminLearnersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/learners",
  component: AdminLearnersPage,
});

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: function NotFound() {
    return (
      <main className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-3 text-ink-soft">
          That route does not exist. Head back to the homepage.
        </p>
      </main>
    );
  },
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  onboardingRoute,
  assistRoute,
  loginRoute,
  registerRoute,
  accountRoute,
  pathwayRoute,
  resourceRoute,
  adminLoginRoute,
  adminSetupRoute,
  adminChangePasswordRoute,
  adminLayoutRoute.addChildren([
    adminIndexRoute,
    adminPathwaysRoute,
    adminPathwayNewRoute,
    adminPathwayEditRoute,
    adminCatalogRoute,
    adminSiteRoute,
    adminUsersRoute,
    adminLearnersRoute,
  ]),
  notFoundRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
