const express = require("express");
const { body } = require("express-validator");
const {
  getTheatersForMovie,
  bookTickets,
  cancelBooking,
  getBookingHistory,
} = require("../controllers/booking.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/theaters/:movieId", getTheatersForMovie);

router.get("/history", getBookingHistory);

router.post(
  "/book",
  [
    body("movieId").notEmpty().withMessage("Movie ID is required."),
    body("theaterId").notEmpty().withMessage("Theater ID is required."),
    body("screenNumber")
      .isInt({ min: 1 })
      .withMessage("Screen number must be a positive integer."),
    body("showTiming").notEmpty().withMessage("Show timing is required."),
    body("showDate").isISO8601().withMessage("Valid show date is required."),
    body("numberOfTickets")
      .isInt({ min: 1 })
      .withMessage("Number of tickets must be at least 1."),
  ],
  bookTickets
);

router.delete("/cancel/:bookingId", cancelBooking);

module.exports = router;
