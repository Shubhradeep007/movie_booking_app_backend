const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const Booking = require("../models/booking.model");
const User = require("../models/user.model");
const createTransporter = require("../config/emailConfig");
const { bookingSummaryTemplate } = require("../utils/emailTemplates");
const { successResponse, errorResponse } = require("../utils/responseHelper");

const getMoviesTotalBookings = async (req, res) => {
  try {
    const report = await Booking.aggregate([

      { $match: { status: "confirmed" } },

      {
        $group: {
          _id: "$movie",
          totalTickets: { $sum: "$numberOfTickets" },
          totalRevenue: { $sum: "$totalAmount" },
        },
      },

      {
        $lookup: {
          from: "movies",
          localField: "_id",
          foreignField: "_id",
          as: "movieDetails",
        },
      },

      { $unwind: { path: "$movieDetails", preserveNullAndEmptyArrays: true } },

      {
        $project: {
          _id: 0,
          movieId: "$_id",
          movieName: "$movieDetails.name",
          genre: "$movieDetails.genre",
          language: "$movieDetails.language",
          totalTickets: 1,
          totalRevenue: 1,
        },
      },

      { $sort: { totalTickets: -1 } },
    ]);

    return successResponse(res, report, "Movies total bookings report fetched.");
  } catch (error) {
    console.error("Movies Total Bookings Report Error:", error);
    return errorResponse(res, "Failed to generate report.", 500);
  }
};

const getBookingsByTheater = async (req, res) => {
  try {
    const report = await Booking.aggregate([

      { $match: { status: "confirmed" } },

      {
        $group: {
          _id: {
            theater: "$theater",
            movie: "$movie",
            showTiming: "$showTiming",
            showDate: "$showDate",
          },
          totalTickets: { $sum: "$numberOfTickets" },
          totalRevenue: { $sum: "$totalAmount" },
        },
      },

      {
        $lookup: {
          from: "theaters",
          localField: "_id.theater",
          foreignField: "_id",
          as: "theaterDetails",
        },
      },

      {
        $lookup: {
          from: "movies",
          localField: "_id.movie",
          foreignField: "_id",
          as: "movieDetails",
        },
      },

      { $unwind: { path: "$theaterDetails", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$movieDetails", preserveNullAndEmptyArrays: true } },

      {
        $group: {
          _id: "$_id.theater",
          theaterName: { $first: "$theaterDetails.name" },
          location: { $first: "$theaterDetails.location" },
          shows: {
            $push: {
              movieName: "$movieDetails.name",
              showTiming: "$_id.showTiming",
              showDate: "$_id.showDate",
              totalTickets: "$totalTickets",
              totalRevenue: "$totalRevenue",
            },
          },
          grandTotalTickets: { $sum: "$totalTickets" },
        },
      },

      {
        $project: {
          _id: 0,
          theaterId: "$_id",
          theaterName: 1,
          location: 1,
          shows: 1,
          grandTotalTickets: 1,
        },
      },

      { $sort: { grandTotalTickets: -1 } },
    ]);

    return successResponse(res, report, "Bookings by theater report fetched.");
  } catch (error) {
    console.error("Bookings By Theater Report Error:", error);
    return errorResponse(res, "Failed to generate report.", 500);
  }
};

const sendBookingSummary = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return errorResponse(res, "Invalid user ID.", 400);
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);

    const user = await User.findById(userObjectId).select("name email");
    if (!user) {
      return errorResponse(res, "User not found.", 404);
    }

    const bookings = await Booking.aggregate([

      { $match: { user: userObjectId } },

      {
        $lookup: {
          from: "movies",
          localField: "movie",
          foreignField: "_id",
          as: "movieDetails",
        },
      },
      { $unwind: { path: "$movieDetails", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "theaters",
          localField: "theater",
          foreignField: "_id",
          as: "theaterDetails",
        },
      },
      {
        $unwind: { path: "$theaterDetails", preserveNullAndEmptyArrays: true },
      },

      {
        $project: {
          _id: 0,
          movieName: "$movieDetails.name",
          theaterName: "$theaterDetails.name",
          screenNumber: 1,
          showDate: 1,
          showTiming: 1,
          numberOfTickets: 1,
          totalAmount: 1,
          status: 1,
          bookedAt: 1,
        },
      },

      { $sort: { bookedAt: -1 } },
    ]);

    const emailHtml = bookingSummaryTemplate(user.name, bookings);

    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Movie Ticket Booking" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Your Movie Booking Summary - Movie Ticket Booking",
      html: emailHtml,
    });

    return successResponse(
      res,
      { sentTo: user.email, totalBookings: bookings.length },
      `Booking summary email sent to ${user.email} successfully.`
    );
  } catch (error) {
    console.error("Send Booking Summary Error:", error);
    return errorResponse(res, "Failed to send booking summary email.", 500);
  }
};

module.exports = {
  getMoviesTotalBookings,
  getBookingsByTheater,
  sendBookingSummary,
};
