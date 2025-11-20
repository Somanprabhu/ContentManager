import { MilestonesTable } from "../milestones-table";

export default function MilestonesTableExample() {
  const milestones = [
    {
      milestone: "Requirements Analysis",
      plannedDate: "2025-02-01",
      acceptanceCriteria: "All requirements documented and approved",
      owner: "Sarah Johnson",
      paymentPercent: 20,
      amount: "$50,000",
      status: "completed" as const,
    },
    {
      milestone: "Infrastructure Setup",
      plannedDate: "2025-03-15",
      acceptanceCriteria: "Cloud infrastructure deployed and tested",
      owner: "Michael Chen",
      paymentPercent: 30,
      amount: "$75,000",
      status: "in-progress" as const,
    },
    {
      milestone: "Migration Complete",
      plannedDate: "2025-05-30",
      acceptanceCriteria: "All systems migrated with zero downtime",
      owner: "Robert Smith",
      paymentPercent: 50,
      amount: "$125,000",
      status: "pending" as const,
    },
  ];

  return (
    <div className="p-8">
      <MilestonesTable milestones={milestones} />
    </div>
  );
}
