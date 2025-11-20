import { useState } from "react";
import { useRoute } from "wouter";
import { RuleEditor, type ExtractionRule } from "@/components/rule-editor";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

//todo: remove mock functionality
const initialRules: ExtractionRule[] = [
  {
    id: "1",
    fieldName: "Project Name",
    valueType: "single-line",
    pattern: "# HPE Project",
  },
  {
    id: "2",
    fieldName: "PWO Number",
    valueType: "single-line",
    pattern: "PWO Number:",
  },
  {
    id: "3",
    fieldName: "Client",
    valueType: "single-line",
    pattern: "Client:",
  },
  {
    id: "4",
    fieldName: "Business Requirements",
    valueType: "multi-line",
    pattern: "## Business Requirements",
  },
  {
    id: "5",
    fieldName: "Stakeholders",
    valueType: "table",
    pattern: "## Stakeholders (HPE)",
  },
];

export default function Rules() {
  const [, params] = useRoute("/dxc-apm/:account/rules");
  const account = params?.account || "hpe";
  const { toast } = useToast();
  const [rules, setRules] = useState<ExtractionRule[]>(initialRules);

  const handleRuleChange = (
    id: string,
    field: keyof ExtractionRule,
    value: string
  ) => {
    setRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, [field]: value } : rule))
    );
  };

  const handleRuleDelete = (id: string) => {
    setRules((prev) => prev.filter((rule) => rule.id !== id));
    toast({
      title: "Rule Deleted",
      description: "Extraction rule has been removed.",
    });
  };

  const handleRuleAdd = () => {
    const newRule: ExtractionRule = {
      id: Date.now().toString(),
      fieldName: "",
      valueType: "single-line",
      pattern: "",
    };
    setRules((prev) => [...prev, newRule]);
    toast({
      title: "Rule Added",
      description: "New extraction rule has been created.",
    });
  };

  const handleSave = () => {
    console.log("Saving extraction rules:", rules);
    toast({
      title: "Rules Saved",
      description: "Extraction rules have been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Extraction Rules</h1>
          <p className="text-muted-foreground mt-1">
            Configure data extraction for {account.toUpperCase()} account documents
          </p>
        </div>
        <Button onClick={handleSave} data-testid="button-save-rules">
          Save Changes
        </Button>
      </div>

      <RuleEditor
        rules={rules}
        onRuleChange={handleRuleChange}
        onRuleDelete={handleRuleDelete}
        onRuleAdd={handleRuleAdd}
      />
    </div>
  );
}
