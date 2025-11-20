import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface Stakeholder {
  org: string;
  name: string;
  role: string;
  email: string;
}

interface StakeholdersTableProps {
  stakeholders: Stakeholder[];
}

export function StakeholdersTable({ stakeholders }: StakeholdersTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Stakeholders</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Email</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stakeholders.map((stakeholder, index) => (
                <TableRow key={index} className="hover-elevate" data-testid={`row-stakeholder-${index}`}>
                  <TableCell className="font-medium" data-testid={`text-org-${index}`}>{stakeholder.org}</TableCell>
                  <TableCell data-testid={`text-name-${index}`}>{stakeholder.name}</TableCell>
                  <TableCell data-testid={`text-role-${index}`}>{stakeholder.role}</TableCell>
                  <TableCell data-testid={`text-email-${index}`}>{stakeholder.email}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
