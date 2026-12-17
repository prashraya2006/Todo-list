const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Central Middleware Layers
app.use(cors());
app.use(express.json());

// Health Check Endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Collaborative To-Do List REST API is operational",
  });
});

// REST API Task Routes
app.use("/api/tasks", taskRoutes);

// 404 & Global Error-Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5500;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});