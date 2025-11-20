import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Calendar, Presentation } from "lucide-react";
import { useLocation } from "wouter";

interface PMOFeaturesProps {
  account: string;
}

export function PMOFeatures({ account }: PMOFeaturesProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            PCR Upload
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Upload Project Change Request documents to revise schedules, budgets, and milestones
          </p>
          <Button
            className="w-full gap-2"
            onClick={() => setLocation(`/dxc-apm/${account}/upload-pcr`)}
            data-testid="button-upload-pcr"
          >
            <Upload className="h-4 w-4" />
            Upload PCR
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Project Revisions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Manage and track project change requests and milestone adjustments
          </p>
          <Button className="w-full gap-2" data-testid="button-view-revisions">
            <Calendar className="h-4 w-4" />
            View Revisions
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Presentation className="h-5 w-5 text-primary" />
            Weekly Status PPT
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Generate weekly status presentation aligned to project schedule dates
          </p>
          <Button className="w-full gap-2" data-testid="button-generate-weekly-status">
            <Presentation className="h-4 w-4" />
            Generate Status PPT
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
