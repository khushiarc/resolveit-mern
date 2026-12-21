import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import EmptyState from "./EmptyState";

const RecentTickets = ({ tickets = [], agentView = false }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status) => {
    return status.replace("_", " ");
  };

  if (tickets.length === 0) {
    return (
      <EmptyState
        title="No tickets yet"
        description="There are currently no tickets to display."
      />
    );
  }

  return (
    <div className="recent-tickets">
      <div className="recent-tickets-header">
        <div>
          <h3>Recent Tickets</h3>
          <p>Latest support requests</p>
        </div>

        <Link to="/tickets" className="view-all-link">
          View all <ArrowRight size={15} />
        </Link>
      </div>

      <div className="ticket-table-wrapper">
        <table className="ticket-table">
          <thead>
            <tr>
              <th>Ticket</th>
              {agentView && <th>Customer</th>}
              <th>Priority</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>

          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket._id}>
                <td>
                  <div className="ticket-title-cell">
                    <strong>{ticket.title}</strong>
                    <span>{ticket.category}</span>
                  </div>
                </td>

                {agentView && <td>{ticket.createdBy?.name || "Unknown"}</td>}

                <td>
                  <span className={`priority-badge ${ticket.priority}`}>
                    {ticket.priority}
                  </span>
                </td>

                <td>
                  <span className={`status-badge ${ticket.status}`}>
                    {formatStatus(ticket.status)}
                  </span>
                </td>

                <td>{formatDate(ticket.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentTickets;
