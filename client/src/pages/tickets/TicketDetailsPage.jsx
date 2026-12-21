import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MessageSquare,
  Send,
  RefreshCw,
  Clock3,
  User,
  AlertCircle,
  Trash2,
  Pencil,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const statusLabels = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function TicketDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isAgent = user?.role === "agent";

  const isTicketOwner =
    String(user?._id || user?.id || "") ===
    String(ticket?.createdBy?._id || ticket?.createdBy || "");

  const handleDeleteTicket = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this ticket? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setActionError("");
      setSuccessMessage("");

      await api.delete(`/tickets/${id}`);

      navigate("/tickets", {
        replace: true,
        state: {
          successMessage: "Ticket deleted successfully.",
        },
      });
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to delete the ticket.",
      );
    }
  };

  const loadTicketDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [ticketResponse, commentsResponse] = await Promise.all([
        api.get(`/tickets/${id}`),
        api.get(`/tickets/${id}/comments`),
      ]);

      setTicket(ticketResponse.data.ticket);
      setComments(commentsResponse.data.comments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load ticket details. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTicketDetails();
  }, [loadTicketDetails]);

  const handleAddComment = async (event) => {
    event.preventDefault();

    const message = commentText.trim();

    if (!message) {
      setActionError("Please enter a comment.");
      return;
    }

    if (message.length > 1000) {
      setActionError("Comments cannot exceed 1000 characters.");
      return;
    }

    try {
      setSubmitting(true);
      setActionError("");
      setSuccessMessage("");

      const response = await api.post(`/tickets/${id}/comments`, {
        message,
      });

      setComments((previous) => [...previous, response.data.comment]);

      setCommentText("");
      setSuccessMessage("Comment added successfully.");

      const ticketResponse = await api.get(`/tickets/${id}`);
      setTicket(ticketResponse.data.ticket);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to add your comment.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (event) => {
    const newStatus = event.target.value;

    if (!newStatus || newStatus === ticket.status) return;

    try {
      setUpdatingStatus(true);
      setActionError("");
      setSuccessMessage("");

      await api.patch(`/tickets/${id}/status`, {
        status: newStatus,
      });

      await loadTicketDetails();
      setSuccessMessage("Ticket status updated successfully.");
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to update ticket status.",
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="ticket-details-state">
        <div className="ticket-details-spinner" />
        <p>Loading ticket details...</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="ticket-details-state">
        <AlertCircle size={32} />
        <h2>Unable to load ticket</h2>
        <p>{error || "Ticket not found."}</p>

        <div className="ticket-details-state-actions">
          <button
            type="button"
            className="ticket-secondary-button"
            onClick={loadTicketDetails}
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <Link to="/tickets" className="ticket-secondary-button">
            Back to Tickets
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ticket-details-page">
      <Link to="/tickets" className="ticket-back-link">
        <ArrowLeft size={17} />
        Back to Tickets
      </Link>

      <div className="ticket-details-heading">
        <div>
          <p className="ticket-reference">
            TICKET #{ticket._id.slice(-6).toUpperCase()}
          </p>

          <h1>{ticket.title}</h1>

          <p className="ticket-created-date">
            Created on {formatDate(ticket.createdAt)}
          </p>
        </div>

        <div className="ticket-heading-actions">
          <span className={`ticket-status-badge status-${ticket.status}`}>
            {statusLabels[ticket.status] || ticket.status}
          </span>

          {(isAgent || (isTicketOwner && ticket.status === "open")) && (
            <Link
              to={`/tickets/${id}/edit`}
              className="ticket-edit-button"
              title="Edit Ticket"
            >
              <Pencil size={17} />
              <span>Edit Ticket</span>
            </Link>
          )}

          {!isAgent && isTicketOwner && ticket.status === "open" && (
            <button
              type="button"
              className="ticket-delete-button"
              onClick={handleDeleteTicket}
              title="Delete Ticket"
            >
              <Trash2 size={17} />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="ticket-action-alert error">{actionError}</div>
      )}

      {successMessage && (
        <div className="ticket-action-alert success">{successMessage}</div>
      )}

      <div className="ticket-details-grid">
        <main className="ticket-details-main">
          <section className="ticket-details-card">
            <div className="ticket-section-heading">
              <h2>Ticket Description</h2>
            </div>

            <p className="ticket-description">{ticket.description}</p>

            <div className="ticket-information-grid">
              <div>
                <span className="ticket-info-label">Category</span>
                <strong>{ticket.category}</strong>
              </div>

              <div>
                <span className="ticket-info-label">Priority</span>
                <strong className={`priority-text priority-${ticket.priority}`}>
                  {priorityLabels[ticket.priority] || ticket.priority}
                </strong>
              </div>

              <div>
                <span className="ticket-info-label">Current Status</span>
                <strong>{statusLabels[ticket.status] || ticket.status}</strong>
              </div>
            </div>
          </section>

          <section className="ticket-details-card">
            <div className="ticket-section-heading">
              <div>
                <h2>Activity Timeline</h2>
                <p>Updates and actions related to this ticket.</p>
              </div>
              <Clock3 size={20} />
            </div>

            {ticket.activity?.length > 0 ? (
              <div className="ticket-activity-list">
                {[...ticket.activity]
                  .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                  .map((activity, index) => (
                    <div
                      className="ticket-activity-item"
                      key={activity._id || index}
                    >
                      <div className="ticket-activity-marker">
                        <Clock3 size={14} />
                      </div>

                      <div>
                        <p className="ticket-activity-action">
                          {activity.action}
                        </p>

                        <p className="ticket-activity-meta">
                          {activity.performedBy?.name || "A user"} ·{" "}
                          {formatDate(activity.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="ticket-muted-text">
                No activity has been recorded yet.
              </p>
            )}
          </section>

          <section className="ticket-details-card">
            <div className="ticket-section-heading">
              <div>
                <h2>Comments</h2>
                <p>{comments.length} comment(s) on this ticket.</p>
              </div>
              <MessageSquare size={20} />
            </div>

            {comments.length > 0 ? (
              <div className="ticket-comments-list">
                {comments.map((comment) => (
                  <article className="ticket-comment" key={comment._id}>
                    <div className="ticket-comment-avatar">
                      {getInitials(comment.user?.name || "User")}
                    </div>

                    <div className="ticket-comment-content">
                      <div className="ticket-comment-header">
                        <strong>{comment.user?.name || "Unknown user"}</strong>
                        <span>{formatDate(comment.createdAt)}</span>
                      </div>

                      <p>{comment.message}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="ticket-muted-text">
                No comments yet. Start the conversation below.
              </p>
            )}

            <form className="ticket-comment-form" onSubmit={handleAddComment}>
              <label htmlFor="ticket-comment">Add a comment</label>

              <textarea
                id="ticket-comment"
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Write your message..."
                rows={4}
                maxLength={1000}
                required
              />

              <div className="ticket-comment-form-footer">
                <span>{commentText.length}/1000 characters</span>

                <button
                  type="submit"
                  className="ticket-primary-button"
                  disabled={submitting || !commentText.trim()}
                >
                  <Send size={15} />
                  {submitting ? "Sending..." : "Send Comment"}
                </button>
              </div>
            </form>
          </section>
        </main>

        <aside className="ticket-details-sidebar">
          <section className="ticket-details-card">
            <div className="ticket-section-heading">
              <h2>People</h2>
              <User size={19} />
            </div>

            <div className="ticket-person">
              <span className="ticket-info-label">Created By</span>
              <strong>{ticket.createdBy?.name || "Unknown"}</strong>
              <span>{ticket.createdBy?.email || ""}</span>
            </div>

            <div className="ticket-person">
              <span className="ticket-info-label">Assigned Agent</span>
              <strong>{ticket.assignedTo?.name || "Not assigned"}</strong>
              <span>{ticket.assignedTo?.email || ""}</span>
            </div>
          </section>

          {isAgent && (
            <section className="ticket-details-card">
              <div className="ticket-section-heading">
                <h2>Manage Ticket</h2>
              </div>

              <label className="ticket-status-label" htmlFor="ticket-status">
                Update Status
              </label>

              <select
                id="ticket-status"
                className="ticket-status-select"
                value={ticket.status}
                onChange={handleStatusChange}
                disabled={updatingStatus}
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>

              {updatingStatus && (
                <p className="ticket-muted-text">Updating status...</p>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

export default TicketDetailsPage;
