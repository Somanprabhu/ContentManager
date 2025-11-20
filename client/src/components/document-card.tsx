import { FileText, MoreVertical, Download, Eye } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface DocumentCardProps {
  id: string;
  name: string;
  type: "pdf" | "docx" | "txt";
  projectName: string;
  client: string;
  status: "pending" | "completed" | "error";
  uploadDate: string;
  onView: () => void;
}

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  completed: "bg-green-500/10 text-green-700 dark:text-green-400",
  error: "bg-red-500/10 text-red-700 dark:text-red-400",
};

export function DocumentCard({
  id,
  name,
  type,
  projectName,
  client,
  status,
  uploadDate,
  onView,
}: DocumentCardProps) {
  return (
    <Card className="hover-elevate" data-testid={`card-document-${id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold leading-tight truncate" data-testid={`text-document-name-${id}`}>
              {name}
            </h3>
            <Badge variant="secondary" className="mt-1 text-xs uppercase">
              {type}
            </Badge>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" data-testid={`button-menu-${id}`}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onView} data-testid={`button-view-${id}`}>
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem data-testid={`button-download-${id}`}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-muted-foreground text-xs">Project</p>
            <p className="font-medium truncate" data-testid={`text-project-${id}`}>{projectName}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Client</p>
            <p className="font-medium truncate" data-testid={`text-client-${id}`}>{client}</p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t">
        <p className="text-xs text-muted-foreground" data-testid={`text-upload-date-${id}`}>{uploadDate}</p>
        <Badge
          className={`${statusColors[status]} text-xs`}
          data-testid={`badge-status-${id}`}
        >
          {status}
        </Badge>
      </CardFooter>
    </Card>
  );
}
