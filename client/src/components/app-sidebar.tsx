import { FolderOpen, Settings, Upload, Shield, FileUp } from "lucide-react";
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

export function AppSidebar() {
  const [, params] = useRoute("/dxc-apm/:account/*?");
  const account = params?.account || "hpe";

  const menuItems = [
    {
      title: "All Projects",
      url: `/dxc-apm/${account}`,
      icon: FolderOpen,
    },
    {
      title: "Upload Document",
      url: `/dxc-apm/${account}/upload`,
      icon: Upload,
    },
    {
      title: "Upload Project (PMO)",
      url: `/dxc-apm/${account}/pmo/upload-project`,
      icon: FileUp,
    },
    {
      title: "Extraction Rules",
      url: `/dxc-apm/${account}/rules`,
      icon: Settings,
    },
    {
      title: "Admin",
      url: `/dxc-apm/${account}/admin`,
      icon: Shield,
    },
  ];

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium uppercase tracking-wide">
            {account.toUpperCase()} Account
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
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
