import { RuleEditor, type ExtractionRule } from "../rule-editor";
import { useState } from "react";

export default function RuleEditorExample() {
  const [rules, setRules] = useState<ExtractionRule[]>([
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
  ]);

  const handleRuleChange = (
    id: string,
    field: keyof ExtractionRule,
    value: string
  ) => {
    setRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, [field]: value } : rule))
    );
    console.log(`Rule ${id} field ${field} changed to:`, value);
  };

  const handleRuleDelete = (id: string) => {
    setRules((prev) => prev.filter((rule) => rule.id !== id));
    console.log(`Rule ${id} deleted`);
  };

  const handleRuleAdd = () => {
    const newRule: ExtractionRule = {
      id: Date.now().toString(),
      fieldName: "",
      valueType: "single-line",
      pattern: "",
    };
    setRules((prev) => [...prev, newRule]);
    console.log("New rule added");
  };

  return (
    <div className="p-8 max-w-2xl">
      <RuleEditor
        rules={rules}
        onRuleChange={handleRuleChange}
        onRuleDelete={handleRuleDelete}
        onRuleAdd={handleRuleAdd}
      />
    </div>
  );
}
