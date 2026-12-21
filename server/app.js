
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");

const app = express();

const allowedOrigins = [
  "https://resolveit-mern.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/resolveit-mern-[a-z0-9-]+-khushiarcs-projects\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  })
);

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL,
  })
);

app.use(express.json());

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ResolveIT API is running!",
  });
});

// Authentication endpoints
app.use("/api/auth", authRoutes);

// Ticket endpoints
app.use("/api/tickets", ticketRoutes);

module.exports = app;
