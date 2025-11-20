import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface ExtractedField {
  key: string;
  label: string;
  value: string;
  confidence?: number;
  type: "text" | "textarea" | "date";
}

interface ExtractionPreviewProps {
  fields: ExtractedField[];
  onFieldChange: (key: string, value: string) => void;
}

export function ExtractionPreview({ fields, onFieldChange }: ExtractionPreviewProps) {
  const groupedFields: Record<string, ExtractedField[]> = {
    "Basic Information": [],
    "Timeline": [],
    "Requirements": [],
  };

  fields.forEach((field) => {
    if (["projectName", "pwoNumber", "client", "status"].includes(field.key)) {
      groupedFields["Basic Information"].push(field);
    } else if (["plannedStartDate", "plannedEndDate", "budget"].includes(field.key)) {
      groupedFields["Timeline"].push(field);
    } else {
      groupedFields["Requirements"].push(field);
    }
  });

  return (
    <div className="space-y-6">
      {Object.entries(groupedFields).map(([section, sectionFields]) => (
        sectionFields.length > 0 && (
          <Card key={section}>
            <CardHeader>
              <CardTitle className="text-lg">{section}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {sectionFields.map((field) => (
                <div key={field.key} className="space-y-2" data-testid={`field-${field.key}`}>
                  <div className="flex items-center justify-between">
                    <Label htmlFor={field.key} className="text-sm font-medium">
                      {field.label}
                    </Label>
                    {field.confidence !== undefined && (
                      <Badge
                        variant="secondary"
                        className="text-xs gap-1"
                        data-testid={`badge-confidence-${field.key}`}
                      >
                        {field.confidence >= 0.8 ? (
                          <CheckCircle2 className="h-3 w-3 text-green-600" />
                        ) : (
                          <AlertCircle className="h-3 w-3 text-yellow-600" />
                        )}
                        {Math.round(field.confidence * 100)}%
                      </Badge>
                    )}
                  </div>
                  {field.type === "textarea" ? (
                    <Textarea
                      id={field.key}
                      value={field.value}
                      onChange={(e) => onFieldChange(field.key, e.target.value)}
                      className="min-h-24"
                      data-testid={`input-${field.key}`}
                    />
                  ) : (
                    <Input
                      id={field.key}
                      value={field.value}
                      onChange={(e) => onFieldChange(field.key, e.target.value)}
                      type={field.type === "date" ? "date" : "text"}
                      data-testid={`input-${field.key}`}
                    />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )
      ))}
    </div>
  );
}
