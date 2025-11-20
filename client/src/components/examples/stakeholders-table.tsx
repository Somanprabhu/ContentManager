import { StakeholdersTable } from "../stakeholders-table";

export default function StakeholdersTableExample() {
  const stakeholders = [
    {
      org: "HPE",
      name: "Sarah Johnson",
      role: "Project Manager",
      email: "sarah.j@hpe.com",
    },
    {
      org: "HPE",
      name: "Michael Chen",
      role: "Technical Lead",
      email: "michael.c@hpe.com",
    },
    {
      org: "Accenture",
      name: "Robert Smith",
      role: "System Integrator",
      email: "r.smith@accenture.com",
    },
  ];

  return (
    <div className="p-8">
      <StakeholdersTable stakeholders={stakeholders} />
    </div>
  );
}
