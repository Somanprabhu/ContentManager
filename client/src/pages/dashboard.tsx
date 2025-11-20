import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DocumentCard } from "@/components/document-card";
import { Search, Filter, HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRole } from "@/contexts/role-context";
import { CDLFeatures } from "@/components/role-dashboard/cdl-features";
import { PDLFeatures } from "@/components/role-dashboard/pdl-features";
import { PMOFeatures } from "@/components/role-dashboard/pmo-features";
import { AdminFeatures } from "@/components/role-dashboard/admin-features";
import type { Project } from "@shared/schema";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/dxc-apm/:account");
  const account = params?.account || "hpe";
  const { role } = useRole();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showFaq, setShowFaq] = useState(false);

  const { data: projects, isLoading, error } = useQuery<Project[]>({
    queryKey: ["/api/projects", account],
    queryFn: () => fetch(`/api/projects/${account}`).then(res => res.json()),
  });

  const filteredDocuments = (projects || []).filter((project) => {
    const matchesSearch =
      project.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.pwoNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || project.extractionStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">
            {account.toUpperCase()} Account Projects
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all project documents for {account.toUpperCase()}
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setShowFaq(!showFaq)}
          data-testid="button-toggle-faq"
        >
          <HelpCircle className="h-5 w-5" />
        </Button>
      </div>

      <Collapsible open={showFaq} onOpenChange={setShowFaq}>
        <CollapsibleContent>
          <Card className="bg-accent/50">
            <CardHeader>
              <CardTitle className="text-lg">Adding New Accounts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="font-medium mb-2">How to add a new account:</p>
                <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                  <li>Navigate to the account URL: <code className="bg-background px-2 py-0.5 rounded text-xs">/dxc-apm/[account-name]</code></li>
                  <li>Replace <code className="bg-background px-2 py-0.5 rounded text-xs">[account-name]</code> with your client name (e.g., microsoft, oracle, cisco)</li>
                  <li>The system will automatically create the account structure</li>
                  <li>Upload documents and configure extraction rules specific to that account</li>
                </ol>
              </div>
              <div>
                <p className="font-medium mb-2">Examples:</p>
                <ul className="space-y-1 text-muted-foreground">
                  <li><code className="bg-background px-2 py-0.5 rounded text-xs">/dxc-apm/hpe</code> - HPE Enterprise account</li>
                  <li><code className="bg-background px-2 py-0.5 rounded text-xs">/dxc-apm/microsoft</code> - Microsoft account</li>
                  <li><code className="bg-background px-2 py-0.5 rounded text-xs">/dxc-apm/oracle</code> - Oracle account</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {role === "cdl" && <CDLFeatures projectCount={filteredDocuments.length} account={account} />}
      {role === "pdl" && <PDLFeatures account={account} />}
      {role === "pmo" && <PMOFeatures account={account} />}
      {role === "admin" && <AdminFeatures account={account} />}

      <div className="flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects, clients, or documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
        <div className="flex gap-2 items-center">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={() => setLocation(`/dxc-apm/${account}/upload`)}
          data-testid="button-upload-document"
        >
          Upload Document
        </Button>
      </div>

      {error ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <p className="text-destructive font-medium">Failed to load projects</p>
              <p className="text-sm text-muted-foreground mt-2">
                Please try refreshing the page
              </p>
            </div>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No projects found</p>
          <p className="text-sm text-muted-foreground mt-2">
            Upload a document to create your first project
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((project) => (
            <DocumentCard
              key={project.id}
              id={project.id}
              name={project.documentName || `${project.projectName}.pdf`}
              type={project.documentType as "pdf" | "docx" | "txt" || "pdf"}
              projectName={project.projectName}
              client={project.client}
              status={project.extractionStatus as "completed" | "pending" | "error"}
              uploadDate={project.uploadedAt ? new Date(project.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "N/A"}
              onView={() => setLocation(`/dxc-apm/${account}/project/${project.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
