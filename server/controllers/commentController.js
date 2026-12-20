const mongoose = require("mongoose");
const { validationResult } = require("express-validator");

const Ticket = require("../models/Ticket");
const Comment = require("../models/Comment");

// Verify that the user can access the ticket
const findAccessibleTicket = async (ticketId, user) => {
  const ticket = await Ticket.findById(ticketId);
  if (!mongoose.isValidObjectId(ticketId)) {
    return { error: "invalid_id" };
  }

  if (!ticket) {
    return { error: "not_found" };
  }

  if (
    user.role === "customer" &&
    ticket.createdBy.toString() !== user._id.toString()
  ) {
    return { error: "forbidden" };
  }

  return { ticket };
};

// Add a comment
const addComment = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { ticket, error } = await findAccessibleTicket(
      req.params.id,
      req.user
    );

    if (error === "invalid_id") {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    if (error === "not_found") {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    if (error === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You cannot comment on this ticket",
      });
    }

    const comment = await Comment.create({
      ticket: ticket._id,
      user: req.user._id,
      message: req.body.message,
    });

    ticket.activity.push({
      action: "Comment added",
      performedBy: req.user._id,
      timestamp: new Date(),
    });

    await ticket.save();

    await comment.populate("user", "name email");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Add comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to add comment",
    });
  }
};

// Get comments for a ticket
const getComments = async (req, res) => {
  try {
    const { ticket, error } = await findAccessibleTicket(
      req.params.id,
      req.user
    );

    if (error === "invalid_id") {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    if (error === "not_found") {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    if (error === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You cannot access comments on this ticket",
      });
    }

    const comments = await Comment.find({
      ticket: ticket._id,
    })
      .populate("user", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    console.error("Get comments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve comments",
    });
  }
};

module.exports = {
  addComment,
  getComments,
};
