import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send, Ticket } from "lucide-react";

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

const CreateTicketPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    priority: "medium",
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setApiError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Please enter a ticket title.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Please describe your issue.";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category.";
    }

    if (!priorities.includes(formData.priority)) {
      newErrors.priority = "Please select a valid priority.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
      };

      const response = await api.post("/tickets", payload);

      setCreatedTicket(response.data.ticket);
    } catch (error) {
      console.error("Create ticket error:", error);

      const responseData = error.response?.data;

      if (responseData?.errors && Array.isArray(responseData.errors)) {
        const validationErrors = {};

        responseData.errors.forEach((item) => {
          if (item.path) {
            validationErrors[item.path] = item.msg;
          }
        });

        if (Object.keys(validationErrors).length > 0) {
          setErrors(validationErrors);
        } else {
          setApiError(
            responseData.message || "Please check your ticket details.",
          );
        }
      } else {
        setApiError(
          responseData?.message ||
            "Unable to create your ticket. Please try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (user?.role !== "customer") {
    return (
      <div className="dashboard-error">
        <h3>Access restricted</h3>
        <p>Only customers can create support tickets.</p>
        <Link to="/tickets" className="ticket-back-link">
          Return to tickets
        </Link>
      </div>
    );
  }

  if (createdTicket) {
    return (
      <section className="create-ticket-page">
        <div className="ticket-success-card">
          <div className="ticket-success-icon">
            <Ticket size={30} />
          </div>

          <p className="dashboard-eyebrow">TICKET SUBMITTED</p>
          <h1>Your ticket has been created!</h1>

          <p>
            Your support request has been submitted successfully. Our team will
            review it.
          </p>

          <div className="created-ticket-reference">
            <span>Ticket reference</span>
            <strong>#{createdTicket._id?.slice(-6).toUpperCase()}</strong>
          </div>

          <div className="ticket-success-details">
            <span>Title</span>
            <strong>{createdTicket.title}</strong>

            <span>Category</span>
            <strong>{createdTicket.category}</strong>

            <span>Priority</span>
            <strong className={`priority-badge ${createdTicket.priority}`}>
              {createdTicket.priority}
            </strong>

            <span>Status</span>
            <strong className="status-badge open">Open</strong>
          </div>

          <button
            type="button"
            className="create-ticket-submit"
            onClick={() => navigate("/tickets")}
          >
            View My Tickets
          </button>

          <button
            type="button"
            className="create-another-link"
            onClick={() => {
              setCreatedTicket(null);
              setFormData({
                title: "",
                description: "",
                category: "",
                priority: "medium",
              });
            }}
          >
            Create another ticket
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="create-ticket-page">
      <Link to="/tickets" className="ticket-back-link">
        <ArrowLeft size={16} />
        Back to My Tickets
      </Link>

      <div className="page-heading">
        <p className="dashboard-eyebrow">CUSTOMER SUPPORT</p>
        <h1>Create a Ticket</h1>
        <p>
          Tell us what you need help with. Our support team will get back to
          you.
        </p>
      </div>

      <form className="create-ticket-form" onSubmit={handleSubmit} noValidate>
        {apiError && (
          <div className="ticket-form-error" role="alert">
            {apiError}
          </div>
        )}

        <div className="ticket-form-group">
          <label htmlFor="title">Ticket Title *</label>
          <input
            id="title"
            name="title"
            type="text"
            placeholder="Briefly describe your issue"
            value={formData.title}
            onChange={handleChange}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "title-error" : undefined}
            disabled={submitting}
          />
          {errors.title && (
            <span className="ticket-field-error" id="title-error">
              {errors.title}
            </span>
          )}
        </div>

        <div className="ticket-form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            rows={6}
            placeholder="Explain your issue, what happened and what help you need..."
            value={formData.description}
            onChange={handleChange}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "description-error" : undefined
            }
            disabled={submitting}
          />
          {errors.description && (
            <span className="ticket-field-error" id="description-error">
              {errors.description}
            </span>
          )}
        </div>

        <div className="ticket-form-row">
          <div className="ticket-form-group">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              aria-invalid={Boolean(errors.category)}
              disabled={submitting}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <span className="ticket-field-error">{errors.category}</span>
            )}
          </div>

          <div className="ticket-form-group">
            <label htmlFor="priority">Priority *</label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              aria-invalid={Boolean(errors.priority)}
              disabled={submitting}
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </option>
              ))}
            </select>
            {errors.priority && (
              <span className="ticket-field-error">{errors.priority}</span>
            )}
          </div>
        </div>

        <p className="ticket-form-note">
          Your ticket will be created with an Open status. You can track its
          progress from My Tickets.
        </p>

        <button
          type="submit"
          className="create-ticket-submit"
          disabled={submitting}
        >
          <Send size={16} />
          {submitting ? "Submitting..." : "Submit Ticket"}
        </button>
      </form>
    </section>
  );
};

export default CreateTicketPage;
