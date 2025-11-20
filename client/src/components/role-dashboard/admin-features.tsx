import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Trash2, Database } from "lucide-react";
import { useLocation } from "wouter";

interface AdminFeaturesProps {
  account: string;
}

export function AdminFeatures({ account }: AdminFeaturesProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Upload Employee Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Upload Excel file with employee details. Acts as ERP/HRM database. Prevents duplicates automatically.
          </p>
          <Button
            className="w-full gap-2"
            onClick={() => setLocation(`/dxc-apm/${account}/admin/upload-employees`)}
            data-testid="button-upload-employees"
          >
            <Upload className="h-4 w-4" />
            Upload Excel
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            Manage Employees
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            View, search, and manage all employee records in the system
          </p>
          <Button
            className="w-full gap-2"
            variant="outline"
            onClick={() => setLocation(`/dxc-apm/${account}/admin/employees`)}
            data-testid="button-manage-employees"
          >
            <Database className="h-4 w-4" />
            View Employees
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-destructive" />
            Manage Projects
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Delete projects and manage project lifecycle
          </p>
          <Button
            className="w-full gap-2"
            variant="destructive"
            onClick={() => setLocation(`/dxc-apm/${account}/admin/projects`)}
            data-testid="button-manage-projects"
          >
            <Trash2 className="h-4 w-4" />
            Manage Projects
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
