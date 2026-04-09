const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const User = require("../models/user.model");
const { successResponse, errorResponse } = require("../utils/responseHelper");

const getProfile = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    const [profile] = await User.aggregate([

      { $match: { _id: userId } },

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
          _id: 1,
          name: 1,
          email: 1,
          profilePicture: 1,
          createdAt: 1,
          role: "$roleDetails.name",
        },
      },
    ]);

    if (!profile) {
      return errorResponse(res, "User not found.", 404);
    }

    return successResponse(res, profile, "Profile fetched successfully.");
  } catch (error) {
    console.error("Get Profile Error:", error);
    return errorResponse(res, "Failed to fetch profile.", 500);
  }
};

const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const { name, email } = req.body;
    const updateData = {};

    if (name) updateData.name = name.trim();
    if (email) {

      const existingUser = await User.findOne({
        email: email.toLowerCase(),
        _id: { $ne: req.user.userId },
      });
      if (existingUser) {
        return errorResponse(res, "Email is already in use.", 409);
      }
      updateData.email = email.toLowerCase();
    }

    if (req.file) {
      updateData.profilePicture = req.file.path;
    }

    if (Object.keys(updateData).length === 0) {
      return errorResponse(res, "No fields provided to update.", 400);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updateData },
      { new: true, select: "-password -verificationToken" }
    );

    if (!updatedUser) {
      return errorResponse(res, "User not found.", 404);
    }

    return successResponse(res, updatedUser, "Profile updated successfully.");
  } catch (error) {
    console.error("Update Profile Error:", error);
    return errorResponse(res, "Failed to update profile.", 500);
  }
};

module.exports = { getProfile, updateProfile };
