import { useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Upload, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function UploadEmployees() {
  const [, params] = useRoute("/dxc-apm/:account/admin/upload-employees");
  const account = params?.account || "hpe";
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{
    created: number;
    skipped: number;
  } | null>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const reader = new FileReader();
      return new Promise((resolve, reject) => {
        reader.onload = async (e) => {
          try {
            const text = e.target?.result as string;
            const lines = text.split("\n");
            const headers = lines[0].split(",").map((h) => h.trim());

            const employees = lines.slice(1).filter(line => line.trim()).map((line) => {
              const values = line.split(",").map((v) => v.trim());
              const employee: any = {};
              
              headers.forEach((header, index) => {
                const key = header.toLowerCase().replace(/\s+/g, "");
                const value = values[index]?.replace(/^"|"$/g, "");
                
                if (key === "employeeid") employee.employeeId = value;
                else if (key === "name") employee.name = value;
                else if (key === "email") employee.email = value;
                else if (key === "role") employee.role = value;
                else if (key === "department") employee.department = value;
                else if (key === "location") employee.location = value;
                else if (key === "availability") employee.availability = value || "available";
                else if (key === "experienceyears") employee.experienceYears = parseInt(value) || 0;
                else if (key === "costperhour") employee.costPerHour = value;
                else if (key === "phonenumber") employee.phoneNumber = value;
                else if (key === "skills") employee.skills = value ? value.split(";").map(s => s.trim()) : [];
              });
              
              return employee;
            });

            const result = await apiRequest("POST", "/api/employees/bulk", {
              employees,
            });
            
            resolve(result);
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsText(file);
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setUploadStatus({
        created: data.created,
        skipped: data.skipped,
      });
      toast({
        title: "Upload Successful",
        description: `Created ${data.created} employees, skipped ${data.skipped} duplicates`,
      });
    },
    onError: () => {
      toast({
        title: "Upload Failed",
        description: "Failed to upload employee data",
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith(".csv")) {
      setSelectedFile(file);
      setUploadStatus(null);
    } else {
      toast({
        title: "Invalid File",
        description: "Please select a CSV file",
        variant: "destructive",
      });
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/dxc-apm/${account}/admin`}>
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold" data-testid="text-page-title">
            Upload Employee Data
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload CSV file with employee information
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload CSV File
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <FileSpreadsheet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                data-testid="input-file"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer"
              >
                <Button asChild>
                  <span>Select CSV File</span>
                </Button>
              </label>
              {selectedFile && (
                <p className="mt-4 text-sm text-muted-foreground" data-testid="text-selected-file">
                  Selected: {selectedFile.name}
                </p>
              )}
            </div>

            {selectedFile && (
              <Button
                onClick={handleUpload}
                disabled={uploadMutation.isPending}
                className="w-full"
                data-testid="button-upload"
              >
                {uploadMutation.isPending ? "Uploading..." : "Upload Employees"}
              </Button>
            )}

            {uploadStatus && (
              <div className="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-green-900 dark:text-green-100">
                    Upload Complete
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                    Created: {uploadStatus.created} employees
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Skipped: {uploadStatus.skipped} duplicates
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setLocation(`/dxc-apm/${account}/admin/employees`)}
                    className="mt-3"
                    data-testid="button-view-employees"
                  >
                    View Employees
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>CSV Format Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-medium mb-2">Required Columns:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• employeeId - Unique identifier</li>
                <li>• name - Full name</li>
                <li>• email - Email address</li>
                <li>• role - Job role/title</li>
              </ul>
            </div>
            <div>
              <p className="font-medium mb-2">Optional Columns:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• department</li>
                <li>• location</li>
                <li>• availability (available, partially-available, allocated, unavailable)</li>
                <li>• experienceYears (number)</li>
                <li>• costPerHour</li>
                <li>• phoneNumber</li>
                <li>• skills (semicolon-separated)</li>
              </ul>
            </div>
            <div className="p-3 bg-muted rounded text-xs font-mono overflow-x-auto">
              <div>employeeId,name,email,role,department</div>
              <div>EMP001,John Doe,john@example.com,Developer,Engineering</div>
              <div>EMP002,Jane Smith,jane@example.com,Manager,Operations</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
