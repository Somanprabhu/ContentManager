import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileCode, Users, FileText } from "lucide-react";

interface PDLFeaturesProps {
  account: string;
}

export function PDLFeatures({ account }: PDLFeaturesProps) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Skill Identification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Analyze project requirements to identify required skills and team composition
          </p>
          <Button className="w-full gap-2" data-testid="button-analyze-skills">
            <Users className="h-4 w-4" />
            Analyze Skills
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileCode className="h-5 w-5 text-primary" />
            TDS Template
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Generate Technical Design Specification templates from project data
          </p>
          <Button className="w-full gap-2" data-testid="button-generate-tds">
            <FileCode className="h-4 w-4" />
            Generate TDS
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            FDS Template
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Generate Functional Design Specification templates from requirements
          </p>
          <Button className="w-full gap-2" data-testid="button-generate-fds">
            <FileText className="h-4 w-4" />
            Generate FDS
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
