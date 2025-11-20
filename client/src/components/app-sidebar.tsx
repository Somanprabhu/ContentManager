import { FolderOpen, Settings, Upload, Shield } from "lucide-react";
import { Link, useRoute } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/auth-context";

export function AppSidebar() {
  const [, params] = useRoute("/dxc-apm/:account/*?");
  const account = params?.account || "hpe";
  const { isAdmin } = useAuth();

  const menuItems = [
    {
      title: "All Projects",
      url: `/dxc-apm/${account}`,
      icon: FolderOpen,
      adminOnly: false,
    },
    {
      title: "Upload Document",
      url: `/dxc-apm/${account}/upload`,
      icon: Upload,
      adminOnly: false,
    },
    {
      title: "Extraction Rules",
      url: `/dxc-apm/${account}/rules`,
      icon: Settings,
      adminOnly: false,
    },
    {
      title: "Admin Panel",
      url: `/dxc-apm/${account}/admin`,
      icon: Shield,
      adminOnly: true,
    },
  ];

  const visibleItems = menuItems.filter(item => !item.adminOnly || isAdmin);

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium uppercase tracking-wide">
            {account.toUpperCase()} Account
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
