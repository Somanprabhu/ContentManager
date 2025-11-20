import { useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Upload, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import * as XLSX from "xlsx";

export default function UploadEmployees() {
  const [, params] = useRoute("/dxc-apm/:account/admin/upload-employees");
  const account = params?.account || "hpe";
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{
    created: number;
    skipped: number;
    errors?: Array<{ index: number; employeeId?: string; issues: string[] }>;
  } | null>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const data = e.target?.result;
            const workbook = XLSX.read(data, { type: "array" });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            // Get headers from the first row to validate
            const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
            const headers: string[] = [];
            for (let C = range.s.c; C <= range.e.c; ++C) {
              const address = XLSX.utils.encode_cell({ r: range.s.r, c: C });
              const cell = worksheet[address];
              if (cell && cell.v) {
                headers.push(String(cell.v));
              }
            }
            
            // Validate required headers are present
            const normalizeHeader = (h: string) => h.toLowerCase().replace(/\s+/g, "").replace(/_/g, "");
            const normalizedHeaders = headers.map(normalizeHeader);
            
            const hasEmployeeId = normalizedHeaders.some(h => 
              h === "employeeid" || h === "empid" || h === "id"
            );
            const hasName = normalizedHeaders.some(h => 
              h === "name" || h === "fullname" || h === "employeename"
            );
            const hasEmail = normalizedHeaders.some(h => 
              h === "email" || h === "emailaddress"
            );
            const hasRole = normalizedHeaders.some(h => 
              h === "role" || h === "jobtitle" || h === "position"
            );
            
            if (!hasEmployeeId || !hasName || !hasEmail || !hasRole) {
              const missing = [];
              if (!hasEmployeeId) missing.push("employeeId (or EmpId, ID)");
              if (!hasName) missing.push("name (or Full Name)");
              if (!hasEmail) missing.push("email (or Email Address)");
              if (!hasRole) missing.push("role (or Job Title, Position)");
              throw new Error(`Missing required columns: ${missing.join(", ")}`);
            }
            
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

            const employees = jsonData
              .map((row: any) => {
                const employee: any = {};
                
                // Map columns with flexible header matching
                Object.keys(row).forEach((header) => {
                  const key = normalizeHeader(header);
                  const value = row[header];
                  
                  if (!value || value === "") return; // Skip empty values
                  
                  if (key === "employeeid" || key === "empid" || key === "id") {
                    employee.employeeId = String(value);
                  } else if (key === "name" || key === "fullname" || key === "employeename") {
                    employee.name = String(value);
                  } else if (key === "email" || key === "emailaddress") {
                    employee.email = String(value);
                  } else if (key === "role" || key === "jobtitle" || key === "position") {
                    employee.role = String(value);
                  } else if (key === "department" || key === "dept") {
                    employee.department = String(value);
                  } else if (key === "location" || key === "office") {
                    employee.location = String(value);
                  } else if (key === "availability" || key === "status") {
                    employee.availability = String(value);
                  } else if (key === "experienceyears" || key === "experience" || key === "yearsofexperience") {
                    const parsed = parseInt(value);
                    if (!isNaN(parsed)) employee.experienceYears = parsed;
                  } else if (key === "costperhour" || key === "cost" || key === "rate" || key === "hourlyrate") {
                    employee.costPerHour = String(value);
                  } else if (key === "phonenumber" || key === "phone" || key === "mobile" || key === "contact") {
                    employee.phoneNumber = String(value);
                  } else if (key === "skills" || key === "skillset" || key === "expertise") {
                    employee.skills = String(value).split(/[;,]/).map(s => s.trim()).filter(Boolean);
                  }
                });
                
                return employee;
              })
              // Filter out empty rows and rows missing required fields
              .filter((employee: any) => {
                return employee.employeeId && 
                       employee.name && 
                       employee.email && 
                       employee.role;
              });
            
            // Validate we have at least one valid employee
            if (employees.length === 0) {
              throw new Error("No valid employee rows found. Please ensure rows have data in all required columns.");
            }

            const result = await apiRequest("POST", "/api/employees/bulk", {
              employees,
            });
            
            resolve(result);
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsArrayBuffer(file);
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setUploadStatus({
        created: data.created,
        skipped: data.skipped,
        errors: data.errors,
      });
      
      const hasErrors = data.errors && data.errors.length > 0;
      const title = hasErrors 
        ? "Upload Completed with Errors" 
        : "Upload Successful";
      const description = hasErrors
        ? `Created ${data.created} employees, skipped ${data.skipped} duplicates, ${data.errors.length} rows had errors`
        : `Created ${data.created} employees, skipped ${data.skipped} duplicates`;
      
      toast({
        title,
        description,
        variant: hasErrors ? "destructive" : "default",
      });
    },
    onError: (error: any) => {
      let errorMessage = "Failed to upload employee data";
      
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.error) {
        errorMessage = error.error;
      }
      
      // If there are details about which rows failed, include them
      if (error?.details && Array.isArray(error.details)) {
        errorMessage += "\n\nDetails:\n" + error.details.slice(0, 5).join("\n");
        if (error.details.length > 5) {
          errorMessage += `\n... and ${error.details.length - 5} more issues`;
        }
      }
      
      toast({
        title: "Upload Failed",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && (file.name.endsWith(".csv") || file.name.endsWith(".xlsx") || file.name.endsWith(".xls"))) {
      setSelectedFile(file);
      setUploadStatus(null);
    } else {
      toast({
        title: "Invalid File",
        description: "Please select a CSV or Excel file (.csv, .xlsx, .xls)",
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
            Upload CSV or Excel file with employee information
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
                accept=".csv,.xlsx,.xls"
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
                  <span>Select CSV or Excel File</span>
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
              <div className="space-y-3">
                <div className={`flex items-start gap-3 p-4 rounded-lg border ${
                  uploadStatus.errors && uploadStatus.errors.length > 0
                    ? "bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900"
                    : "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900"
                }`}>
                  <CheckCircle2 className={`h-5 w-5 mt-0.5 ${
                    uploadStatus.errors && uploadStatus.errors.length > 0
                      ? "text-yellow-600 dark:text-yellow-400"
                      : "text-green-600 dark:text-green-400"
                  }`} />
                  <div className="flex-1">
                    <p className={`font-medium ${
                      uploadStatus.errors && uploadStatus.errors.length > 0
                        ? "text-yellow-900 dark:text-yellow-100"
                        : "text-green-900 dark:text-green-100"
                    }`}>
                      {uploadStatus.errors && uploadStatus.errors.length > 0
                        ? "Upload Completed with Errors"
                        : "Upload Complete"}
                    </p>
                    <p className={`text-sm mt-1 ${
                      uploadStatus.errors && uploadStatus.errors.length > 0
                        ? "text-yellow-700 dark:text-yellow-300"
                        : "text-green-700 dark:text-green-300"
                    }`}>
                      Created: {uploadStatus.created} employees
                    </p>
                    <p className={`text-sm ${
                      uploadStatus.errors && uploadStatus.errors.length > 0
                        ? "text-yellow-700 dark:text-yellow-300"
                        : "text-green-700 dark:text-green-300"
                    }`}>
                      Skipped: {uploadStatus.skipped} duplicates
                    </p>
                    {uploadStatus.errors && uploadStatus.errors.length > 0 && (
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        Errors: {uploadStatus.errors.length} rows
                      </p>
                    )}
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
                
                {uploadStatus.errors && uploadStatus.errors.length > 0 && (
                  <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                    <p className="font-medium text-destructive mb-2">
                      Row-Level Errors ({uploadStatus.errors.length})
                    </p>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {uploadStatus.errors.slice(0, 10).map((error, idx) => (
                        <div key={idx} className="text-sm p-2 bg-background/50 rounded border border-border">
                          <p className="font-medium">
                            Row {error.index}
                            {error.employeeId && ` (ID: ${error.employeeId})`}
                          </p>
                          <ul className="list-disc list-inside text-muted-foreground mt-1">
                            {error.issues.map((issue, issueIdx) => (
                              <li key={issueIdx}>{issue}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {uploadStatus.errors.length > 10 && (
                        <p className="text-sm text-muted-foreground text-center">
                          ... and {uploadStatus.errors.length - 10} more errors
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>File Format Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-medium mb-2">Supported Formats:</p>
              <p className="text-sm text-muted-foreground">CSV (.csv), Excel (.xlsx, .xls)</p>
            </div>
            <div>
              <p className="font-medium mb-2">Required Columns:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• employeeId (or EmpId, ID) - Unique identifier</li>
                <li>• name (or Full Name, Employee Name) - Full name</li>
                <li>• email (or Email Address) - Email address</li>
                <li>• role (or Job Title, Position) - Job role/title</li>
              </ul>
            </div>
            <div>
              <p className="font-medium mb-2">Optional Columns:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• department (or Dept)</li>
                <li>• location (or Office)</li>
                <li>• availability (or Status)</li>
                <li>• experienceYears (or Experience, Years of Experience)</li>
                <li>• costPerHour (or Cost, Rate, Hourly Rate)</li>
                <li>• phoneNumber (or Phone, Mobile, Contact)</li>
                <li>• skills (or Skillset, Expertise) - semicolon or comma separated</li>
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
