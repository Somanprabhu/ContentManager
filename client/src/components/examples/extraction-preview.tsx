import { ExtractionPreview } from "../extraction-preview";
import { useState } from "react";

export default function ExtractionPreviewExample() {
  const [fields, setFields] = useState([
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
      key: "plannedStartDate",
      label: "Planned Start Date",
      value: "2025-01-15",
      confidence: 0.85,
      type: "date" as const,
    },
  ]);

  const handleFieldChange = (key: string, value: string) => {
    setFields((prev) =>
      prev.map((field) => (field.key === key ? { ...field, value } : field))
    );
    console.log(`Field ${key} changed to:`, value);
  };

  return (
    <div className="p-8 max-w-2xl">
      <ExtractionPreview fields={fields} onFieldChange={handleFieldChange} />
    </div>
  );
}
