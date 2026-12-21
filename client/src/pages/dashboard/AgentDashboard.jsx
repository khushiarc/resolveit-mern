import {
  Ticket,
  Clock3,
  CheckCircle2,
  UserRoundX,
  AlertTriangle,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";
import RecentTickets from "../../components/dashboard/RecentTickets";

const AgentDashboard = ({ tickets }) => {
  const stats = {
    total: tickets.length,

    open: tickets.filter((ticket) => ticket.status === "open").length,

    inProgress: tickets.filter((ticket) => ticket.status === "in_progress")
      .length,

    resolved: tickets.filter((ticket) => ticket.status === "resolved").length,

    unassigned: tickets.filter((ticket) => !ticket.assignedTo).length,

    highPriority: tickets.filter(
      (ticket) =>
        ticket.priority === "high" &&
        !["resolved", "closed"].includes(ticket.status),
    ).length,
  };

  return (
    <section className="role-dashboard">
      <div className="page-heading">
        <div>
          <p className="dashboard-eyebrow">AGENT WORKSPACE</p>
          <h1>Support Dashboard</h1>
          <p>Monitor and manage customer support requests.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Tickets"
          value={stats.total}
          icon={Ticket}
          description="All customer requests"
        />

        <StatCard
          title="Open Tickets"
          value={stats.open}
          icon={AlertTriangle}
          description="Waiting for action"
        />

        <StatCard
          title="In Progress"
          value={stats.inProgress}
          icon={Clock3}
          description="Being handled"
        />

        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          description="Successfully resolved"
        />

        <StatCard
          title="Unassigned"
          value={stats.unassigned}
          icon={UserRoundX}
          description="Awaiting assignment"
        />

        <StatCard
          title="High Priority"
          value={stats.highPriority}
          icon={AlertTriangle}
          description="Active high-priority tickets"
        />
      </div>

      <RecentTickets tickets={tickets.slice(0, 5)} agentView />
    </section>
  );
};

export default AgentDashboard;
