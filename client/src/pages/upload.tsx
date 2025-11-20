import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { UploadZone } from "@/components/upload-zone";
import { ExtractionPreview } from "@/components/extraction-preview";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

//todo: remove mock functionality
const mockExtractedFields = [
  {
    key: "projectName",
    label: "Project Name",
    value: "HPE Cloud Migration",
    confidence: 0.95,
    type: "text" as const,
  },
  {
    key: "pwoNumber",
    label: "PWO Number",
    value: "PWO-2025-001",
    confidence: 0.88,
    type: "text" as const,
  },
  {
    key: "client",
    label: "Client",
    value: "HPE Enterprise",
    confidence: 0.92,
    type: "text" as const,
  },
  {
    key: "status",
    label: "Project Status",
    value: "Active",
    confidence: 0.85,
    type: "text" as const,
  },
  {
    key: "plannedStartDate",
    label: "Planned Start Date",
    value: "2025-01-15",
    confidence: 0.9,
    type: "date" as const,
  },
  {
    key: "plannedEndDate",
    label: "Planned End Date",
    value: "2025-06-30",
    confidence: 0.87,
    type: "date" as const,
  },
  {
    key: "budget",
    label: "Estimated Budget",
    value: "$250,000",
    confidence: 0.82,
    type: "text" as const,
  },
];

export default function Upload() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/dxc-apm/:account/upload");
  const account = params?.account || "hpe";
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [extractedFields, setExtractedFields] = useState(mockExtractedFields);
  const [isExtracted, setIsExtracted] = useState(false);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setIsProcessing(true);
    setProcessingProgress(0);
    setIsExtracted(false);

    //todo: remove mock functionality - simulate processing
    const interval = setInterval(() => {
      setProcessingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);
          setIsExtracted(true);
          toast({
            title: "Extraction Complete",
            description: "Document has been processed successfully.",
          });
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    console.log("Processing file:", file.name);
  };

  const handleFieldChange = (key: string, value: string) => {
    setExtractedFields((prev) =>
      prev.map((field) => (field.key === key ? { ...field, value } : field))
    );
  };

  const handleSave = () => {
    console.log("Saving extracted data:", extractedFields);
    toast({
      title: "Project Saved",
      description: "Document and extracted data have been saved successfully.",
    });
    setTimeout(() => {
      setLocation(`/dxc-apm/${account}`);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Upload Document</h1>
        <p className="text-muted-foreground mt-1">
          Upload a project document for {account.toUpperCase()} account
        </p>
      </div>

      {!selectedFile && <UploadZone onFileSelect={handleFileSelect} />}

      {selectedFile && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-base truncate" data-testid="text-selected-file">
                  {selectedFile.name}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
              {isExtracted && (
                <CheckCircle2 className="h-5 w-5 text-green-600" data-testid="icon-extraction-complete" />
              )}
            </div>
          </CardHeader>
          {isProcessing && (
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Processing document...</span>
                  <span className="font-medium">{processingProgress}%</span>
                </div>
                <Progress value={processingProgress} data-testid="progress-processing" />
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {isExtracted && (
        <>
          <ExtractionPreview
            fields={extractedFields}
            onFieldChange={handleFieldChange}
          />
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={() => setLocation(`/dxc-apm/${account}`)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button onClick={handleSave} data-testid="button-save">
              Save Project
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
