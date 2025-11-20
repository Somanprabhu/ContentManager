import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Plus } from "lucide-react";

export interface ExtractionRule {
  id: string;
  fieldName: string;
  valueType: "single-line" | "multi-line" | "table";
  pattern: string;
}

interface RuleEditorProps {
  rules: ExtractionRule[];
  onRuleChange: (id: string, field: keyof ExtractionRule, value: string) => void;
  onRuleDelete: (id: string) => void;
  onRuleAdd: () => void;
}

export function RuleEditor({
  rules,
  onRuleChange,
  onRuleDelete,
  onRuleAdd,
}: RuleEditorProps) {
  return (
    <div className="space-y-4">
      {rules.map((rule) => (
        <Card key={rule.id} data-testid={`card-rule-${rule.id}`}>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Extraction Rule</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRuleDelete(rule.id)}
                data-testid={`button-delete-rule-${rule.id}`}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`field-${rule.id}`}>Field Name</Label>
              <Input
                id={`field-${rule.id}`}
                value={rule.fieldName}
                onChange={(e) => onRuleChange(rule.id, "fieldName", e.target.value)}
                placeholder="e.g., Project Name"
                data-testid={`input-field-name-${rule.id}`}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`type-${rule.id}`}>Value Type</Label>
              <Select
                value={rule.valueType}
                onValueChange={(value) => onRuleChange(rule.id, "valueType", value)}
              >
                <SelectTrigger id={`type-${rule.id}`} data-testid={`select-value-type-${rule.id}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single-line">Single Line</SelectItem>
                  <SelectItem value="multi-line">Multi Line</SelectItem>
                  <SelectItem value="table">Table</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`pattern-${rule.id}`}>Extraction Pattern</Label>
              <Input
                id={`pattern-${rule.id}`}
                value={rule.pattern}
                onChange={(e) => onRuleChange(rule.id, "pattern", e.target.value)}
                placeholder="e.g., PWO Number:"
                className="font-mono text-sm"
                data-testid={`input-pattern-${rule.id}`}
              />
            </div>
          </CardContent>
        </Card>
      ))}
      <Button onClick={onRuleAdd} className="w-full gap-2" data-testid="button-add-rule">
        <Plus className="h-4 w-4" />
        Add Extraction Rule
      </Button>
    </div>
  );
}
