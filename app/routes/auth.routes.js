const express = require("express");
const { body } = require("express-validator");
const { signup, verifyEmail, login } = require("../controllers/auth.controller");

const router = express.Router();

router.post(
  "/signup",
  [
    body("name").trim().notEmpty().withMessage("Name is required."),
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address."),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long."),
  ],
  signup
);

router.get("/verify-email", verifyEmail);

router.post(
  "/login",
  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address."),
    body("password").notEmpty().withMessage("Password is required."),
  ],
  login
);

module.exports = router;
