import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, TrendingUp } from "lucide-react";

interface CDLFeaturesProps {
  projectCount: number;
  account: string;
}

export function CDLFeatures({ projectCount, account }: CDLFeaturesProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Project Status Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Projects</span>
              <span className="font-semibold" data-testid="text-total-projects">{projectCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">In Progress</span>
              <span className="font-semibold text-blue-600" data-testid="text-in-progress">3</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Yet to Start</span>
              <span className="font-semibold text-yellow-600" data-testid="text-yet-to-start">2</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Completed</span>
              <span className="font-semibold text-green-600" data-testid="text-completed">1</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            QBR Reporting
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Generate Quarterly Business Review reports based on current project status
          </p>
          <Button className="w-full gap-2" data-testid="button-generate-qbr">
            <FileText className="h-4 w-4" />
            Generate QBR Report
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
