// Handle 404 for unknown routes
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

// Global error-handling middleware (prevents leaking raw stack traces)
const errorHandler = (err, req, res, next) => {
  console.error("Server Error:", err.message);

  // Handle malformed JSON syntax in request body
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload format",
    });
  }

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: messages.join(", "),
    });
  }

  // Handle invalid MongoDB ObjectId format
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid Task ID format",
    });
  }

  // Default 500 Internal Server Error for database drops or unexpected crashes
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal Server Error" : err.message,
  });
};

module.exports = { notFound, errorHandler };