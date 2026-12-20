
const { validationResult } = require("express-validator");
const mongoose = require("mongoose");

const Ticket = require("../models/Ticket");
const User = require("../models/User");

// Check whether a ticket belongs to the logged-in customer
const isOwner = (ticket, user) =>
  ticket.createdBy.toString() === user._id.toString();

// Add an entry to the ticket activity history
const addActivity = (ticket, action, userId) => {
  ticket.activity.push({
    action,
    performedBy: userId,
    timestamp: new Date(),
  });
};

// Create a ticket
const createTicket = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { title, description, category, priority } = req.body;

    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority: priority || "medium",
      createdBy: req.user._id,
      activity: [
        {
          action: "Ticket created",
          performedBy: req.user._id,
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Ticket created successfully",
      ticket,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create ticket",
    });
  }
};

// Get tickets accessible to the logged-in user
const getTickets = async (req, res) => {
  try {
    const {
      status,
      priority,
      category,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(
      Math.max(parseInt(limit, 10) || 10, 1),
      50
    );

    const filter = {};

    // Customers can only see their own tickets
    if (req.user.role === "customer") {
      filter.createdBy = req.user._id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const total = await Ticket.countDocuments(filter);

    const tickets = await Ticket.find(filter)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    return res.status(200).json({
      success: true,
      count: tickets.length,
      total,
      currentPage: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      tickets,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve tickets",
    });
  }
};

// Get a single ticket
const getTicketById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    const ticket = await Ticket.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .populate("activity.performedBy", "name");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    if (
      req.user.role === "customer" &&
      ticket.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this ticket",
      });
    }

    return res.status(200).json({
      success: true,
      ticket,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve ticket",
    });
  }
};

// Update ticket details
const updateTicket = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    if (req.user.role === "customer") {
      if (!isOwner(ticket, req.user)) {
        return res.status(403).json({
          success: false,
          message: "You cannot update this ticket",
        });
      }

      if (ticket.status !== "open") {
        return res.status(403).json({
          success: false,
          message: "Only open tickets can be edited by customers",
        });
      }
    }

    const allowedFields =
      req.user.role === "agent"
        ? ["title", "description", "category", "priority"]
        : ["title", "description", "category"];

    const changedFields = [];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        ticket[field] = req.body[field];
        changedFields.push(field);
      }
    }

    if (changedFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    addActivity(
      ticket,
      `Ticket details updated: ${changedFields.join(", ")}`,
      req.user._id
    );

    await ticket.save();

    return res.status(200).json({
      success: true,
      message: "Ticket updated successfully",
      ticket,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update ticket",
    });
  }
};

// Update ticket status (agents only)
const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "open",
      "in_progress",
      "resolved",
      "closed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const previousStatus = ticket.status;
    ticket.status = status;

    addActivity(
      ticket,
      `Status changed from ${previousStatus} to ${status}`,
      req.user._id
    );

    await ticket.save();

    return res.status(200).json({
      success: true,
      message: "Ticket status updated successfully",
      ticket,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update ticket status",
    });
  }
};

// Assign ticket to an agent (agents only)
const assignTicket = async (req, res) => {
  try {
    const { assignedTo } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    if (!mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "A valid agent ID is required",
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    const agent = await User.findOne({
      _id: assignedTo,
      role: "agent",
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Agent not found",
      });
    }

    ticket.assignedTo = agent._id;

    addActivity(
      ticket,
      `Ticket assigned to ${agent.name}`,
      req.user._id
    );

    await ticket.save();

    return res.status(200).json({
      success: true,
      message: "Ticket assigned successfully",
      ticket,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to assign ticket",
    });
  }
};

// Delete an open ticket owned by the customer
const deleteTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    if (!isOwner(ticket, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this ticket",
      });
    }

    if (ticket.status !== "open") {
      return res.status(403).json({
        success: false,
        message: "Only open tickets can be deleted",
      });
    }

    await ticket.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Ticket deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete ticket",
    });
  }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  updateTicketStatus,
  assignTicket,
  deleteTicket,
};
