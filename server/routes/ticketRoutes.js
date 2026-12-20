
const express = require("express");
const { body } = require("express-validator");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  updateTicketStatus,
  assignTicket,
  deleteTicket,
} = require("../controllers/ticketController");

const router = express.Router();

const categories = [
  "Technical Support",
  "Orders and Payments",
  "Repairs and Maintenance",
  "Appointments and Bookings",
  "General Enquiries",
  "Complaints and Feedback",
];

const priorities = ["low", "medium", "high"];
const statuses = ["open", "in_progress", "resolved", "closed"];

const {
  addComment,
  getComments,
} = require("../controllers/commentController");

// All ticket routes require authentication
router.use(protect);

// Create ticket: customers only
router.post(
  "/",
  authorizeRoles("customer"),
  [
    body("title")
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage("Title must be between 5 and 100 characters"),

    body("description")
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage("Description must be between 10 and 2000 characters"),

    body("category")
      .isIn(categories)
      .withMessage("Select a valid ticket category"),

    body("priority")
      .optional()
      .isIn(priorities)
      .withMessage("Select a valid priority"),
  ],
  createTicket
);

// Get all accessible tickets
router.get("/", getTickets);

// Get one ticket
router.get("/:id", getTicketById);

// Update ticket details
router.patch(
  "/:id",
  [
    body("title")
      .optional()
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage("Title must be between 5 and 100 characters"),

    body("description")
      .optional()
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage("Description must be between 10 and 2000 characters"),

    body("category")
      .optional()
      .isIn(categories)
      .withMessage("Select a valid ticket category"),

    body("priority")
      .optional()
      .isIn(priorities)
      .withMessage("Select a valid priority"),
  ],
  updateTicket
);

// Update status: agents only
router.patch(
  "/:id/status",
  authorizeRoles("agent"),
  [
    body("status")
      .isIn(statuses)
      .withMessage("Select a valid ticket status"),
  ],
  updateTicketStatus
);

// Assign ticket: agents only
router.patch(
  "/:id/assign",
  authorizeRoles("agent"),
  [
    body("assignedTo")
      .isMongoId()
      .withMessage("A valid agent ID is required"),
  ],
  assignTicket
);

// Delete ticket: customers only
router.delete(
  "/:id",
  authorizeRoles("customer"),
  deleteTicket
);


// Add a comment to a ticket
router.post(
  "/:id/comments",
  [
    body("message")
      .trim()
      .isLength({ min: 1, max: 1000 })
      .withMessage("Comment must be between 1 and 1000 characters"),
  ],
  addComment
);

// Get comments for a ticket
router.get("/:id/comments", getComments);


module.exports = router;

