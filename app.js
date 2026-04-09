require("dotenv").config();
const express = require("express");
const path = require("path");
const connectDB = require("./app/config/db");

const authRoutes = require("./app/routes/auth.routes");
const userRoutes = require("./app/routes/user.routes");
const movieRoutes = require("./app/routes/movie.routes");
const theaterRoutes = require("./app/routes/theater.routes");
const bookingRoutes = require("./app/routes/booking.routes");
const reportRoutes = require("./app/routes/report.routes");

const app = express();

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/theaters", theaterRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reports", reportRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🎬 Movie Ticket Booking API is running",
    version: "1.0.0",
  });
});

app.use((err, req, res, next) => {
  console.error("Global Error:", err.stack);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "File size too large. Max allowed is 2MB.",
    });
  }

  if (err.message === "Only jpg, jpeg, and png files are allowed!") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

module.exports = app;
