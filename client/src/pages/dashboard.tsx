import { useState } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DocumentCard } from "@/components/document-card";
import { Search, Filter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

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
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">All Projects</h1>
        <p className="text-muted-foreground mt-1">
          Manage and track all your client project documents
        </p>
      </div>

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
          onClick={() => setLocation("/upload")}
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
              onView={() => setLocation(`/project/${doc.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
