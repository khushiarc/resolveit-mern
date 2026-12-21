import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const categories = [
  "Technical Support",
  "Orders and Payments",
  "Repairs and Maintenance",
  "Appointments and Bookings",
  "General Enquiries",
  "Complaints and Feedback",
];

const priorities = ["low", "medium", "high"];

function EditTicketPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isAgent = user?.role === "agent";

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    priority: "medium",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/tickets/${id}`);
        const ticket = response.data.ticket;

        if (!ticket) {
          setError("Ticket not found.");
          return;
        }

        if (!isAgent) {
          const ownerId = ticket.createdBy?._id || ticket.createdBy;

          if (ownerId?.toString() !== user?._id?.toString()) {
            setError("You are not allowed to edit this ticket.");
            return;
          }

          if (ticket.status !== "open") {
            setError("Only open tickets can be edited by customers.");
            return;
          }
        }

        setFormData({
          title: ticket.title || "",
          description: ticket.description || "",
          category: ticket.category || "",
          priority: ticket.priority || "medium",
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load ticket details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [id, isAgent, user?._id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (formData.title.trim().length < 5) {
      errors.title = "Title must contain at least 5 characters.";
    } else if (formData.title.trim().length > 100) {
      errors.title = "Title cannot exceed 100 characters.";
    }

    if (formData.description.trim().length < 10) {
      errors.description = "Description must contain at least 10 characters.";
    } else if (formData.description.trim().length > 2000) {
      errors.description = "Description cannot exceed 2000 characters.";
    }

    if (!categories.includes(formData.category)) {
      errors.category = "Please select a valid category.";
    }

    if (isAgent && !priorities.includes(formData.priority)) {
      errors.priority = "Please select a valid priority.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
    };

    // Customers are not allowed to update priority.
    if (isAgent) {
      payload.priority = formData.priority;
    }

    try {
      setSaving(true);
      setError("");

      await api.patch(`/tickets/${id}`, payload);

      navigate(`/tickets/${id}`, {
        state: {
          successMessage: "Ticket updated successfully.",
        },
      });
    } catch (err) {
      const responseErrors = err.response?.data?.errors;

      if (Array.isArray(responseErrors)) {
        const nextErrors = {};

        responseErrors.forEach((item) => {
          const field = item.path || item.param;
          if (field) nextErrors[field] = item.msg;
        });

        setFieldErrors(nextErrors);
      }

      setError(
        err.response?.data?.message ||
          "Failed to update ticket. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="edit-ticket-state">Loading ticket details...</div>;
  }

  if (error && !formData.title) {
    return (
      <div className="edit-ticket-state">
        <h2>Unable to edit ticket</h2>
        <p>{error}</p>
        <Link to="/tickets" className="edit-ticket-secondary">
          Back to Tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="edit-ticket-page">
      <Link to={`/tickets/${id}`} className="edit-ticket-back">
        <ArrowLeft size={17} />
        Back to Ticket
      </Link>

      <div className="edit-ticket-heading">
        <h1>Edit Ticket</h1>
        <p>Update the details of your support request.</p>
      </div>

      <form className="edit-ticket-card" onSubmit={handleSubmit}>
        {error && <div className="edit-ticket-error">{error}</div>}

        <div className="edit-ticket-field">
          <label htmlFor="title">Ticket Title</label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            minLength={5}
            maxLength={100}
            required
          />
          {fieldErrors.title && (
            <span className="edit-ticket-field-error">{fieldErrors.title}</span>
          )}
        </div>

        <div className="edit-ticket-field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={6}
            value={formData.description}
            onChange={handleChange}
            minLength={10}
            maxLength={2000}
            required
          />
          {fieldErrors.description && (
            <span className="edit-ticket-field-error">
              {fieldErrors.description}
            </span>
          )}
        </div>

        <div className="edit-ticket-field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {fieldErrors.category && (
            <span className="edit-ticket-field-error">
              {fieldErrors.category}
            </span>
          )}
        </div>

        {isAgent && (
          <div className="edit-ticket-field">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </option>
              ))}
            </select>
            {fieldErrors.priority && (
              <span className="edit-ticket-field-error">
                {fieldErrors.priority}
              </span>
            )}
          </div>
        )}

        <div className="edit-ticket-actions">
          <Link to={`/tickets/${id}`} className="edit-ticket-secondary">
            Cancel
          </Link>

          <button
            type="submit"
            className="edit-ticket-submit"
            disabled={saving}
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditTicketPage;
