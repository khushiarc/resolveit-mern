import { Ticket, Clock3, CheckCircle2, AlertCircle } from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";
import RecentTickets from "../../components/dashboard/RecentTickets";

const CustomerDashboard = ({ tickets }) => {
  const stats = {
    total: tickets.length,
    open: tickets.filter((ticket) => ticket.status === "open").length,
    inProgress: tickets.filter((ticket) => ticket.status === "in_progress")
      .length,
    resolved: tickets.filter((ticket) => ticket.status === "resolved").length,
  };

  const recentTickets = tickets.slice(0, 5);

  return (
    <section className="role-dashboard">
      <div className="page-heading">
        <div>
          <p className="dashboard-eyebrow">CUSTOMER WORKSPACE</p>
          <h1>My Dashboard</h1>
          <p>Track your support requests and their progress.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Tickets"
          value={stats.total}
          icon={Ticket}
          description="All your support requests"
        />

        <StatCard
          title="Open Tickets"
          value={stats.open}
          icon={AlertCircle}
          description="Awaiting action"
        />

        <StatCard
          title="In Progress"
          value={stats.inProgress}
          icon={Clock3}
          description="Currently being handled"
        />

        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          description="Successfully resolved"
        />
      </div>

      <RecentTickets tickets={recentTickets} />
    </section>
  );
};

export default CustomerDashboard;
