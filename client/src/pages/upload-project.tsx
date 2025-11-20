import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChevronLeft, Upload, CheckCircle, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function UploadProject() {
  const [, params] = useRoute("/dxc-apm/:account/pmo/upload-project");
  const account = params?.account || "hpe";
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<{
    project: any;
    stakeholdersCount: number;
    milestonesCount: number;
    warnings?: {
      stakeholdersSkipped: number;
      milestonesSkipped: number;
    };
  } | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("accountName", account);
      formData.append("uploadedBy", "admin");

      const response = await fetch("/api/projects/upload-file", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Upload failed");
      }

      return await response.json();
    },
    onSuccess: (result) => {
      setUploadResult(result);
      queryClient.invalidateQueries({ queryKey: ["/api/projects", account] });
      toast({
        title: "Success",
        description: `Project uploaded successfully with ${result.stakeholdersCount} stakeholders and ${result.milestonesCount} milestones`,
      });
      setSelectedFile(null);
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to parse and upload project document",
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast({
        title: "Validation Error",
        description: "Please select a file to upload",
        variant: "destructive",
      });
      return;
    }
    uploadMutation.mutate(selectedFile);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation(`/dxc-apm/${account}/pmo`)}
          data-testid="button-back"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold" data-testid="text-page-title">
            Upload PWO
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload PWO/specification document (PDF or Word) to automatically extract project details
          </p>
        </div>
      </div>

      {uploadResult && (
        <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
          <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription>
            <div className="space-y-1">
              <p className="font-medium text-green-900 dark:text-green-100">
                Successfully uploaded: {uploadResult.project.projectName}
              </p>
              <p className="text-sm text-green-700 dark:text-green-300">
                PWO Number: {uploadResult.project.pwoNumber} | 
                Stakeholders: {uploadResult.stakeholdersCount} | 
                Milestones: {uploadResult.milestonesCount}
              </p>
              {uploadResult.warnings && (uploadResult.warnings.stakeholdersSkipped > 0 || uploadResult.warnings.milestonesSkipped > 0) && (
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-2">
                  ⚠️ Warnings: {uploadResult.warnings.stakeholdersSkipped} stakeholders and {uploadResult.warnings.milestonesSkipped} milestones skipped due to validation errors
                </p>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation(`/dxc-apm/${account}/project/${uploadResult.project.id}`)}
                className="mt-2"
                data-testid="button-view-project"
              >
                View Project Details
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            PWO Document Upload
          </CardTitle>
          <CardDescription>
            Upload a PWO/specification document (PDF or Word). The system will automatically extract:
            Project Name, PWO Number, Client, Status, Dates, Budget, Stakeholders, Requirements, and Milestones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="file-upload">Select PWO Document</Label>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <input
                    id="file-upload"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                    data-testid="input-file-upload"
                  />
                </div>
              </div>
              {selectedFile && (
                <div className="flex items-center gap-2 p-3 rounded-md bg-muted">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{selectedFile.name}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </span>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Supported formats: PDF (.pdf), Word (.doc, .docx)
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={uploadMutation.isPending || !selectedFile}
                data-testid="button-upload"
              >
                {uploadMutation.isPending ? "Processing..." : "Upload & Parse PWO"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedFile(null);
                  setUploadResult(null);
                }}
                disabled={!selectedFile}
                data-testid="button-clear"
              >
                Clear
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Parsing Rules</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-medium">Single-Line Fields:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-1">
                  <li>Project Name from first heading</li>
                  <li>PWO Number: [value]</li>
                  <li>Client: [value]</li>
                  <li>System Integrator(s): [value]</li>
                  <li>Project Status: [value]</li>
                  <li>Planned Start Date: [value]</li>
                  <li>Planned End Date: [value]</li>
                  <li>Estimated Budget: [value]</li>
                </ul>
              </div>
              <div>
                <p className="font-medium">Sections & Tables:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-1">
                  <li>## Stakeholders (HPE) - table</li>
                  <li>## Business Requirements - list</li>
                  <li>## Functional Specifications - list</li>
                  <li>## Technical Specifications - list</li>
                  <li>## Milestones & Deliverables - table</li>
                  <li>## Out of Scope - list</li>
                  <li>## Assumptions & Dependencies - list</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
