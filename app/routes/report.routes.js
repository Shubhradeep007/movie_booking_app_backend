const express = require("express");
const { body } = require("express-validator");
const {
  getMoviesTotalBookings,
  getBookingsByTheater,
  sendBookingSummary,
} = require("../controllers/report.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");

const router = express.Router();

router.use(authMiddleware, requireRole("admin"));

router.get("/movies-total-bookings", getMoviesTotalBookings);

router.get("/bookings-by-theater", getBookingsByTheater);

router.post(
  "/send-booking-summary",
  [body("userId").notEmpty().withMessage("User ID is required.")],
  sendBookingSummary
);

module.exports = router;
