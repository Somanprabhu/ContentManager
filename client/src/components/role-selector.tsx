import { useRole } from "@/contexts/role-context";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { User, Users, Briefcase, Shield } from "lucide-react";

const roleInfo = {
  cdl: {
    label: "Client Delivery Org",
    badge: "CDL",
    icon: User,
    color: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
  pdl: {
    label: "Project Delivery Org",
    badge: "PDL",
    icon: Users,
    color: "bg-green-500/10 text-green-700 dark:text-green-400",
  },
  pmo: {
    label: "PMO",
    badge: "PMO",
    icon: Briefcase,
    color: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  },
  admin: {
    label: "Administrator",
    badge: "ADMIN",
    icon: Shield,
    color: "bg-red-500/10 text-red-700 dark:text-red-400",
  },
};

export function RoleSelector() {
  const { role, setRole } = useRole();
  const currentRole = roleInfo[role];
  const Icon = currentRole.icon;

  return (
    <div className="flex items-center gap-2">
      <Badge className={`${currentRole.color} gap-1`} data-testid="badge-current-role">
        <Icon className="h-3 w-3" />
        {currentRole.badge}
      </Badge>
      <Select value={role} onValueChange={(value) => setRole(value as typeof role)}>
        <SelectTrigger className="w-64" data-testid="select-role">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(roleInfo)
            .filter(([key]) => key !== "admin")
            .map(([key, info]) => {
              const RoleIcon = info.icon;
              return (
                <SelectItem key={key} value={key} data-testid={`option-role-${key}`}>
                  <div className="flex items-center gap-2">
                    <RoleIcon className="h-4 w-4" />
                    <span>{info.label}</span>
                  </div>
                </SelectItem>
              );
            })}
        </SelectContent>
      </Select>
    </div>
  );
}
