import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { RoleProvider } from "@/contexts/role-context";
import { RoleSelector } from "@/components/role-selector";
import { AuthProvider } from "@/contexts/auth-context";
import Dashboard from "@/pages/dashboard";
import Upload from "@/pages/upload";
import Rules from "@/pages/rules";
import ProjectDetail from "@/pages/project-detail";
import AdminPanel from "@/pages/admin-panel";
import Employees from "@/pages/employees";
import UploadEmployees from "@/pages/upload-employees";
import UploadProject from "@/pages/upload-project";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Redirect to="/dxc-apm/hpe" />
      </Route>
      <Route path="/dxc-apm/:account" component={Dashboard} />
      <Route path="/dxc-apm/:account/upload" component={Upload} />
      <Route path="/dxc-apm/:account/rules" component={Rules} />
      <Route path="/dxc-apm/:account/project/:id" component={ProjectDetail} />
      <Route path="/dxc-apm/:account/admin" component={AdminPanel} />
      <Route path="/dxc-apm/:account/admin/employees" component={Employees} />
      <Route path="/dxc-apm/:account/admin/upload-employees" component={UploadEmployees} />
      <Route path="/dxc-apm/:account/pmo/upload-project" component={UploadProject} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider defaultTheme="light">
          <AuthProvider>
            <RoleProvider>
              <SidebarProvider style={style as React.CSSProperties}>
              <div className="flex h-screen w-full">
                <AppSidebar />
                <div className="flex flex-col flex-1 overflow-hidden">
                  <header className="flex items-center justify-between gap-4 p-4 border-b bg-background">
                    <div className="flex items-center gap-4">
                      <SidebarTrigger data-testid="button-sidebar-toggle" />
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                          <span className="text-primary-foreground font-bold text-sm">DXC</span>
                        </div>
                        <h1 className="font-semibold text-lg">DXC Account Portfolio Management</h1>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <RoleSelector />
                      <ThemeToggle />
                    </div>
                  </header>
                  <main className="flex-1 overflow-y-auto p-6">
                    <Router />
                  </main>
                </div>
              </div>
              </SidebarProvider>
              <Toaster />
            </RoleProvider>
          </AuthProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
