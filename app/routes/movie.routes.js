const express = require("express");
const { body } = require("express-validator");
const {
  createMovie,
  getAllMovies,
  updateMovie,
  deleteMovie,
} = require("../controllers/movie.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");

const router = express.Router();

router.get("/", getAllMovies);

router.post(
  "/",
  authMiddleware,
  requireRole("admin"),
  [
    body("name").trim().notEmpty().withMessage("Movie name is required."),
    body("genre")
      .isArray({ min: 1 })
      .withMessage("At least one genre is required."),
    body("language").trim().notEmpty().withMessage("Language is required."),
    body("duration")
      .isInt({ min: 1 })
      .withMessage("Duration must be a positive integer (minutes)."),
    body("director").trim().notEmpty().withMessage("Director name is required."),
    body("releaseDate").isISO8601().withMessage("Valid release date is required."),
  ],
  createMovie
);

router.put(
  "/:id",
  authMiddleware,
  requireRole("admin"),
  [
    body("name").optional().trim().notEmpty().withMessage("Name cannot be empty."),
    body("duration")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Duration must be a positive integer."),
    body("releaseDate")
      .optional()
      .isISO8601()
      .withMessage("Valid date required."),
  ],
  updateMovie
);

router.delete("/:id", authMiddleware, requireRole("admin"), deleteMovie);

module.exports = router;
