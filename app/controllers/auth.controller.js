const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { validationResult } = require("express-validator");
const User = require("../models/user.model");
const Role = require("../models/role.model");
const generateToken = require("../utils/generateToken");
const createTransporter = require("../config/emailConfig");
const { verificationEmailTemplate } = require("../utils/emailTemplates");
const { successResponse, errorResponse } = require("../utils/responseHelper");

const signup = async (req, res) => {
  try {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse(res, "Email is already registered.", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const userRole = await Role.findOne({ name: "user" });
    if (!userRole) {
      return errorResponse(
        res,
        "Default role not configured. Run seed.js first.",
        500
      );
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: userRole._id,
      verificationToken,
      isVerified: false,
    });

    const verificationLink = `${process.env.BASE_URL}/api/auth/verify-email?token=${verificationToken}`;

    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: `"Movie Ticket Booking" <${process.env.EMAIL_USER}>`,
        to: newUser.email,
        subject: "Verify your email - Movie Ticket Booking",
        html: verificationEmailTemplate(newUser.name, verificationLink),
      });
    } catch (emailError) {
      await User.findByIdAndDelete(newUser._id);
      console.error("Signup Email Error:", emailError.message);
      return errorResponse(
        res,
        "Failed to send verification email. Please confirm your Google App Password in .env.",
        500
      );
    }

    return successResponse(
      res,
      { email: newUser.email },
      "Registration successful! Please check your email to verify your account.",
      201
    );
  } catch (error) {
    console.error("Signup Error:", error);
    return errorResponse(res, "Signup failed. Please try again.", 500);
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return errorResponse(res, "Verification token is missing.", 400);
    }

    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return errorResponse(res, "Invalid or expired verification token.", 400);
    }

    user.isVerified = true;
    user.verificationToken = null;
    await user.save();

    return successResponse(res, null, "Email verified successfully! You can now log in.");
  } catch (error) {
    console.error("Verify Email Error:", error);
    return errorResponse(res, "Email verification failed.", 500);
  }
};

const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const { email, password } = req.body;

    const [userWithRole] = await User.aggregate([
      { $match: { email: email.toLowerCase() } },
      {
        $lookup: {
          from: "roles",
          localField: "role",
          foreignField: "_id",
          as: "roleDetails",
        },
      },
      { $unwind: { path: "$roleDetails", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          name: 1,
          email: 1,
          password: 1,
          isVerified: 1,
          roleName: "$roleDetails.name",
        },
      },
    ]);

    if (!userWithRole) {
      return errorResponse(res, "Invalid email or password.", 401);
    }

    if (!userWithRole.isVerified) {
      return errorResponse(
        res,
        "Please verify your email before logging in.",
        403
      );
    }

    const isMatch = await bcrypt.compare(password, userWithRole.password);
    if (!isMatch) {
      return errorResponse(res, "Invalid email or password.", 401);
    }

    const token = generateToken(userWithRole._id, userWithRole.roleName);

    return successResponse(
      res,
      {
        token,
        user: {
          id: userWithRole._id,
          name: userWithRole.name,
          email: userWithRole.email,
          role: userWithRole.roleName,
        },
      },
      "Login successful."
    );
  } catch (error) {
    console.error("Login Error:", error);
    return errorResponse(res, "Login failed. Please try again.", 500);
  }
};

module.exports = { signup, verifyEmail, login };
