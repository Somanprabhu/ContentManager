import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { StakeholdersTable } from "@/components/stakeholders-table";
import { MilestonesTable } from "@/components/milestones-table";
import { Download, FileText, ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import type { Project, Stakeholder, Milestone } from "@shared/schema";

export default function ProjectDetail() {
  const [, params] = useRoute("/dxc-apm/:account/project/:id");
  const account = params?.account || "hpe";
  const projectId = params?.id;

  const { data: project, isLoading: isLoadingProject } = useQuery<Project>({
    queryKey: ["/api/projects", account, projectId],
    queryFn: () => fetch(`/api/projects/${account}/${projectId}`).then(res => res.json()),
    enabled: !!projectId,
  });

  const { data: stakeholders = [], isLoading: isLoadingStakeholders } = useQuery<Stakeholder[]>({
    queryKey: ["/api/stakeholders", projectId],
    queryFn: () => fetch(`/api/stakeholders/${projectId}`).then(res => res.json()),
    enabled: !!projectId,
  });

  const { data: milestones = [], isLoading: isLoadingMilestones } = useQuery<Milestone[]>({
    queryKey: ["/api/milestones", projectId],
    queryFn: () => fetch(`/api/milestones/${projectId}`).then(res => res.json()),
    enabled: !!projectId,
  });

  if (isLoadingProject) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/dxc-apm/${account}`}>
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold" data-testid="text-project-name">
            {project.projectName}
          </h1>
          <p className="text-muted-foreground mt-1">
            Project ID: {params?.id}
          </p>
        </div>
        <Button variant="outline" className="gap-2" data-testid="button-download">
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Project Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">PWO Number</p>
              <p className="font-semibold font-mono" data-testid="text-pwo-number">
                {project.pwoNumber}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Client</p>
              <p className="font-semibold" data-testid="text-client">
                {project.client}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge className="mt-1" data-testid="badge-status">
                {project.status}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Budget</p>
              <p className="font-semibold font-mono" data-testid="text-budget">
                {project.budget || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Start Date</p>
              <p className="font-medium" data-testid="text-start-date">
                {project.plannedStartDate || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">End Date</p>
              <p className="font-medium" data-testid="text-end-date">
                {project.plannedEndDate || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="font-medium" data-testid="text-duration">
                {project.plannedDuration || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">System Integrator</p>
              <p className="font-medium" data-testid="text-integrator">
                {project.systemIntegrator || "N/A"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="requirements" data-testid="tab-requirements">Requirements</TabsTrigger>
          <TabsTrigger value="stakeholders" data-testid="tab-stakeholders">Stakeholders</TabsTrigger>
          <TabsTrigger value="milestones" data-testid="tab-milestones">Milestones</TabsTrigger>
          <TabsTrigger value="document-preview" data-testid="tab-document-preview">Document Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              {project.businessRequirements && project.businessRequirements.length > 0 ? (
                <ul className="space-y-2">
                  {project.businessRequirements.map((req, index) => (
                    <li key={index} className="flex gap-2" data-testid={`text-business-req-${index}`}>
                      <span className="text-primary">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No business requirements specified</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requirements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Functional Specifications</CardTitle>
            </CardHeader>
            <CardContent>
              {project.functionalSpecs && project.functionalSpecs.length > 0 ? (
                <ul className="space-y-2">
                  {project.functionalSpecs.map((spec, index) => (
                    <li key={index} className="flex gap-2" data-testid={`text-functional-spec-${index}`}>
                      <span className="text-primary">•</span>
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No functional specifications specified</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Technical Specifications</CardTitle>
            </CardHeader>
            <CardContent>
              {project.technicalSpecs && project.technicalSpecs.length > 0 ? (
                <ul className="space-y-2">
                  {project.technicalSpecs.map((spec, index) => (
                    <li key={index} className="flex gap-2" data-testid={`text-technical-spec-${index}`}>
                      <span className="text-primary">•</span>
                      <span className="font-mono text-sm">{spec}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No technical specifications specified</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stakeholders">
          {isLoadingStakeholders ? (
            <Card>
              <CardContent className="py-8">
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          ) : (
            <StakeholdersTable stakeholders={stakeholders} />
          )}
        </TabsContent>

        <TabsContent value="milestones">
          {isLoadingMilestones ? (
            <Card>
              <CardContent className="py-8">
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          ) : (
            <MilestonesTable milestones={milestones as any} />
          )}
        </TabsContent>

        <TabsContent value="document-preview">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Project Document
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 space-y-6">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                  <FileText className="h-12 w-12 text-primary" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold" data-testid="text-document-title">
                    {project.documentName || `${project.projectName}.pdf`}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Uploaded on {project.uploadedAt ? new Date(project.uploadedAt).toLocaleDateString() : "N/A"}
                  </p>
                </div>
                <Button className="gap-2" size="lg" data-testid="button-open-document">
                  <FileText className="h-5 w-5" />
                  Open Document
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
