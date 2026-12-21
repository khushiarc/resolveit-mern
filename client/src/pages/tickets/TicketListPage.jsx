import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Ticket as TicketIcon, RefreshCw } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import LoadingState from "../../components/dashboard/LoadingState";
import EmptyState from "../../components/dashboard/EmptyState";

const PAGE_SIZE = 10;

const categories = [
  "Technical Support",
  "Orders and Payments",
  "Repairs and Maintenance",
  "Appointments and Bookings",
  "General Enquiries",
  "Complaints and Feedback",
];

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const TicketListPage = ({ assignedOnly = false }) => {
  const { user } = useAuth();

  const isAgent = user?.role === "agent";

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const firstResponse = await api.get("/tickets", {
        params: { page: 1, limit: 50 },
      });

      const firstData = firstResponse.data;
      let allTickets = firstData.tickets || [];

      const totalPages = firstData.totalPages || 1;

      for (let currentPage = 2; currentPage <= totalPages; currentPage += 1) {
        const response = await api.get("/tickets", {
          params: { page: currentPage, limit: 50 },
        });

        allTickets = allTickets.concat(response.data.tickets || []);
      }

      setTickets(allTickets);
    } catch (err) {
      console.error("Ticket list loading error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load tickets. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  useEffect(() => {
    setPage(1);
  }, [search, status, priority, category, assignedOnly]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        ticket.title?.toLowerCase().includes(searchText) ||
        ticket.description?.toLowerCase().includes(searchText) ||
        ticket._id?.toLowerCase().includes(searchText);

      const matchesStatus = !status || ticket.status === status;
      const matchesPriority = !priority || ticket.priority === priority;
      const matchesCategory = !category || ticket.category === category;

      const assignedUserId =
        typeof ticket.assignedTo === "object"
          ? ticket.assignedTo?._id
          : ticket.assignedTo;

      const matchesAssigned = !assignedOnly || assignedUserId === user?._id;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory &&
        matchesAssigned
      );
    });
  }, [tickets, search, status, priority, category, assignedOnly, user]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE));

  const currentTickets = filteredTickets.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  if (!isAgent && assignedOnly) {
    return (
      <EmptyState
        title="Access restricted"
        description="Only support agents can view assigned tickets."
      />
    );
  }

  if (loading) return <LoadingState />;

  if (error) {
    return (
      <div className="dashboard-error">
        <h3>Unable to load tickets</h3>
        <p>{error}</p>
        <button className="retry-button" onClick={fetchTickets}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <section className="ticket-list-page">
      <div className="ticket-list-heading">
        <div className="page-heading">
          <p className="dashboard-eyebrow">
            {isAgent ? "SUPPORT WORKSPACE" : "CUSTOMER WORKSPACE"}
          </p>
          <h1>
            {assignedOnly
              ? "Assigned Tickets"
              : isAgent
                ? "All Tickets"
                : "My Tickets"}
          </h1>
          <p>
            {assignedOnly
              ? "View and manage tickets assigned to you."
              : isAgent
                ? "View and manage customer support requests."
                : "Track and manage your support requests."}
          </p>
        </div>

        <button
          type="button"
          className="ticket-refresh-button"
          onClick={fetchTickets}
          title="Refresh tickets"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="ticket-list-summary">
        <div className="ticket-summary-icon">
          <TicketIcon size={21} />
        </div>
        <div>
          <strong>{filteredTickets.length}</strong>
          <span>
            {filteredTickets.length === 1 ? "Ticket found" : "Tickets found"}
          </span>
        </div>
      </div>

      <div className="ticket-filters">
        <div className="ticket-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search title, description or ticket ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search tickets"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          aria-label="Filter by priority"
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="clear-filters-button"
          onClick={() => {
            setSearch("");
            setStatus("");
            setPriority("");
            setCategory("");
          }}
        >
          Clear filters
        </button>
      </div>

      {currentTickets.length === 0 ? (
        <EmptyState
          title={
            tickets.length === 0 ? "No tickets yet" : "No matching tickets"
          }
          description={
            tickets.length === 0
              ? isAgent
                ? "Customer support requests will appear here."
                : "Create your first support ticket to get started."
              : "Try changing your search or filter criteria."
          }
        />
      ) : (
        <div className="recent-tickets ticket-list-card">
          <div className="ticket-table-wrapper">
            <table className="ticket-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  {isAgent && !assignedOnly && <th>Customer</th>}
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>

              <tbody>
                {currentTickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td>
                      <Link
                        className="ticket-list-title"
                        to={`/tickets/${ticket._id}`}
                      >
                        <strong>{ticket.title}</strong>
                        <span>#{ticket._id.slice(-6).toUpperCase()}</span>
                      </Link>
                    </td>

                    {isAgent && !assignedOnly && (
                      <td>{ticket.createdBy?.name || "Unknown"}</td>
                    )}

                    <td>{ticket.category}</td>

                    <td>
                      <span className={`priority-badge ${ticket.priority}`}>
                        {ticket.priority}
                      </span>
                    </td>

                    <td>
                      <span className={`status-badge ${ticket.status}`}>
                        {ticket.status?.replace("_", " ")}
                      </span>
                    </td>

                    <td>{formatDate(ticket.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ticket-pagination">
            <span>
              Showing{" "}
              {filteredTickets.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
              {"–"}
              {Math.min(page * PAGE_SIZE, filteredTickets.length)} of{" "}
              {filteredTickets.length}
            </span>

            <div>
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default TicketListPage;
