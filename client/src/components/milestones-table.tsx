import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface Milestone {
  milestone: string;
  plannedDate: string;
  acceptanceCriteria: string;
  owner: string;
  paymentPercent: number;
  amount: string;
  status: "pending" | "in-progress" | "completed";
}

interface MilestonesTableProps {
  milestones: Milestone[];
}

const statusColors = {
  pending: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  "in-progress": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  completed: "bg-green-500/10 text-green-700 dark:text-green-400",
};

export function MilestonesTable({ milestones }: MilestonesTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Milestones & Deliverables</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Milestone</TableHead>
                <TableHead>Planned Date</TableHead>
                <TableHead>Acceptance Criteria</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="text-right">Payment %</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {milestones.map((milestone, index) => (
                <TableRow key={index} className="hover-elevate" data-testid={`row-milestone-${index}`}>
                  <TableCell className="font-medium" data-testid={`text-milestone-${index}`}>
                    {milestone.milestone}
                  </TableCell>
                  <TableCell data-testid={`text-date-${index}`}>{milestone.plannedDate}</TableCell>
                  <TableCell className="max-w-md" data-testid={`text-criteria-${index}`}>
                    {milestone.acceptanceCriteria}
                  </TableCell>
                  <TableCell data-testid={`text-owner-${index}`}>{milestone.owner}</TableCell>
                  <TableCell className="text-right" data-testid={`text-payment-${index}`}>
                    {milestone.paymentPercent}%
                  </TableCell>
                  <TableCell className="text-right font-mono" data-testid={`text-amount-${index}`}>
                    {milestone.amount}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={`${statusColors[milestone.status]} text-xs`}
                      data-testid={`badge-status-${index}`}
                    >
                      {milestone.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
