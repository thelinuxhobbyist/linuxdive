import { Outlet } from "@tanstack/react-router";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { AuthProvider } from "../lib/auth";
import { SiteProvider } from "../lib/site";

export function RootLayout() {
  return (
    <SiteProvider>
      <AuthProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <div className="flex-1">
            <Outlet />
          </div>
          <SiteFooter />
        </div>
      </AuthProvider>
    </SiteProvider>
  );
}
