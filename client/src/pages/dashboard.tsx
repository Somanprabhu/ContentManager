import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DocumentCard } from "@/components/document-card";
import { Search, Filter, HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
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

//todo: remove mock functionality
const mockDocuments = [
  {
    id: "1",
    name: "HPE Cloud Migration Project.pdf",
    type: "pdf" as const,
    projectName: "HPE Cloud Migration",
    client: "HPE Enterprise",
    status: "completed" as const,
    uploadDate: "Nov 15, 2025",
  },
  {
    id: "2",
    name: "Azure Infrastructure Spec.docx",
    type: "docx" as const,
    projectName: "Azure Infrastructure Setup",
    client: "Microsoft Partners",
    status: "completed" as const,
    uploadDate: "Nov 18, 2025",
  },
  {
    id: "3",
    name: "Data Center Modernization.pdf",
    type: "pdf" as const,
    projectName: "Data Center Modernization",
    client: "Dell Technologies",
    status: "pending" as const,
    uploadDate: "Nov 20, 2025",
  },
  {
    id: "4",
    name: "Network Security Audit.txt",
    type: "txt" as const,
    projectName: "Security Enhancement",
    client: "Cisco Systems",
    status: "error" as const,
    uploadDate: "Nov 19, 2025",
  },
  {
    id: "5",
    name: "SAP Implementation Plan.pdf",
    type: "pdf" as const,
    projectName: "SAP Migration",
    client: "SAP Global",
    status: "completed" as const,
    uploadDate: "Nov 12, 2025",
  },
  {
    id: "6",
    name: "Oracle Database Upgrade.docx",
    type: "docx" as const,
    projectName: "Database Modernization",
    client: "Oracle Corp",
    status: "pending" as const,
    uploadDate: "Nov 16, 2025",
  },
];

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/dxc-apm/:account");
  const account = params?.account || "hpe";
  const { role } = useRole();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showFaq, setShowFaq] = useState(false);

  const filteredDocuments = mockDocuments.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.client.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || doc.status === statusFilter;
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

      {filteredDocuments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No documents found</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((doc) => (
            <DocumentCard
              key={doc.id}
              {...doc}
              onView={() => setLocation(`/dxc-apm/${account}/project/${doc.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
