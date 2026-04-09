const express = require("express");
const { body } = require("express-validator");
const {
  createTheater,
  assignMovieToScreen,
} = require("../controllers/theater.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");

const router = express.Router();

router.use(authMiddleware, requireRole("admin"));

router.post(
  "/",
  [
    body("name").trim().notEmpty().withMessage("Theater name is required."),
    body("location").trim().notEmpty().withMessage("Location is required."),
    body("totalScreens")
      .isInt({ min: 1 })
      .withMessage("Total screens must be a positive integer."),
  ],
  createTheater
);

router.post(
  "/:theaterId/assign-movie",
  [
    body("screenNumber")
      .isInt({ min: 1 })
      .withMessage("Screen number must be a positive integer."),
    body("movieId").notEmpty().withMessage("Movie ID is required."),
    body("showTimings")
      .isArray({ min: 1 })
      .withMessage("At least one show timing is required."),
    body("showTimings.*.time")
      .notEmpty()
      .withMessage("Show time is required for each timing."),
    body("showTimings.*.date")
      .isISO8601()
      .withMessage("Valid show date is required for each timing."),
    body("showTimings.*.availableSeats")
      .isInt({ min: 1 })
      .withMessage("Available seats must be a positive integer."),
  ],
  assignMovieToScreen
);

module.exports = router;
