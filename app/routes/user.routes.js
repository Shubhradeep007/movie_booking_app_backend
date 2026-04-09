const express = require("express");
const { body } = require("express-validator");
const { getProfile, updateProfile } = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/profile", getProfile);

router.patch(
  "/profile",
  upload.single("profilePicture"), 
  [
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Name cannot be empty."),
    body("email")
      .optional()
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address."),
  ],
  updateProfile
);

module.exports = router;
