import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StakeholdersTable } from "@/components/stakeholders-table";
import { MilestonesTable } from "@/components/milestones-table";
import { Download, FileText, ChevronLeft } from "lucide-react";
import { Link } from "wouter";

//todo: remove mock functionality
const mockProject = {
  id: "1",
  projectName: "HPE Cloud Migration",
  pwoNumber: "PWO-2025-001",
  client: "HPE Enterprise",
  systemIntegrator: "Accenture",
  status: "Active",
  plannedStartDate: "Jan 15, 2025",
  plannedEndDate: "Jun 30, 2025",
  plannedDuration: "6 months",
  budget: "$250,000",
  businessRequirements: [
    "Migrate legacy applications to cloud infrastructure",
    "Ensure zero downtime during migration",
    "Implement disaster recovery solution",
  ],
  functionalSpecs: [
    "Support for containerized applications",
    "Auto-scaling capabilities",
    "Integration with existing CI/CD pipeline",
  ],
  technicalSpecs: [
    "Azure Kubernetes Service (AKS)",
    "Azure DevOps for CI/CD",
    "Azure Monitor for observability",
  ],
  stakeholders: [
    {
      org: "HPE",
      name: "Sarah Johnson",
      role: "Project Manager",
      email: "sarah.j@hpe.com",
    },
    {
      org: "HPE",
      name: "Michael Chen",
      role: "Technical Lead",
      email: "michael.c@hpe.com",
    },
    {
      org: "Accenture",
      name: "Robert Smith",
      role: "System Integrator",
      email: "r.smith@accenture.com",
    },
  ],
  milestones: [
    {
      milestone: "Requirements Analysis",
      plannedDate: "Feb 1, 2025",
      acceptanceCriteria: "All requirements documented and approved",
      owner: "Sarah Johnson",
      paymentPercent: 20,
      amount: "$50,000",
      status: "completed" as const,
    },
    {
      milestone: "Infrastructure Setup",
      plannedDate: "Mar 15, 2025",
      acceptanceCriteria: "Cloud infrastructure deployed and tested",
      owner: "Michael Chen",
      paymentPercent: 30,
      amount: "$75,000",
      status: "in-progress" as const,
    },
    {
      milestone: "Migration Complete",
      plannedDate: "May 30, 2025",
      acceptanceCriteria: "All systems migrated with zero downtime",
      owner: "Robert Smith",
      paymentPercent: 50,
      amount: "$125,000",
      status: "pending" as const,
    },
  ],
};

export default function ProjectDetail() {
  const [, params] = useRoute("/dxc-apm/:account/project/:id");
  const account = params?.account || "hpe";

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
            {mockProject.projectName}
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
                {mockProject.pwoNumber}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Client</p>
              <p className="font-semibold" data-testid="text-client">
                {mockProject.client}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge className="mt-1" data-testid="badge-status">
                {mockProject.status}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Budget</p>
              <p className="font-semibold font-mono" data-testid="text-budget">
                {mockProject.budget}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Start Date</p>
              <p className="font-medium" data-testid="text-start-date">
                {mockProject.plannedStartDate}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">End Date</p>
              <p className="font-medium" data-testid="text-end-date">
                {mockProject.plannedEndDate}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="font-medium" data-testid="text-duration">
                {mockProject.plannedDuration}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">System Integrator</p>
              <p className="font-medium" data-testid="text-integrator">
                {mockProject.systemIntegrator}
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
              <ul className="space-y-2">
                {mockProject.businessRequirements.map((req, index) => (
                  <li key={index} className="flex gap-2" data-testid={`text-business-req-${index}`}>
                    <span className="text-primary">•</span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requirements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Functional Specifications</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {mockProject.functionalSpecs.map((spec, index) => (
                  <li key={index} className="flex gap-2" data-testid={`text-functional-spec-${index}`}>
                    <span className="text-primary">•</span>
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Technical Specifications</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {mockProject.technicalSpecs.map((spec, index) => (
                  <li key={index} className="flex gap-2" data-testid={`text-technical-spec-${index}`}>
                    <span className="text-primary">•</span>
                    <span className="font-mono text-sm">{spec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stakeholders">
          <StakeholdersTable stakeholders={mockProject.stakeholders} />
        </TabsContent>

        <TabsContent value="milestones">
          <MilestonesTable milestones={mockProject.milestones} />
        </TabsContent>

        <TabsContent value="document-preview">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Project Document Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-md bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium" data-testid="text-document-name">
                        {mockProject.projectName} - Project Charter.pdf
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Uploaded: {mockProject.plannedStartDate}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="gap-2" data-testid="button-view-document">
                    <FileText className="h-4 w-4" />
                    View Full Document
                  </Button>
                </div>

                <div className="border rounded-lg overflow-hidden bg-white dark:bg-muted/20">
                  <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">Executive Summary</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        This project aims to migrate HPE's legacy applications to a modern cloud infrastructure, 
                        ensuring zero downtime and implementing comprehensive disaster recovery solutions. The initiative 
                        will leverage Azure Kubernetes Service (AKS) for containerized workloads and integrate seamlessly 
                        with existing CI/CD pipelines.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">Project Objectives</h3>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {mockProject.businessRequirements.map((req, index) => (
                          <li key={index} className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">Technical Approach</h3>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {mockProject.technicalSpecs.map((spec, index) => (
                          <li key={index} className="flex gap-2">
                            <span className="text-primary">•</span>
                            <span className="font-mono">{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">Timeline & Budget</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Project Duration</p>
                          <p className="font-medium">{mockProject.plannedDuration}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total Budget</p>
                          <p className="font-medium font-mono">{mockProject.budget}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Start Date</p>
                          <p className="font-medium">{mockProject.plannedStartDate}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">End Date</p>
                          <p className="font-medium">{mockProject.plannedEndDate}</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="text-xs text-muted-foreground text-center">
                        This is a preview of the uploaded project document. Download the full document for complete details.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
