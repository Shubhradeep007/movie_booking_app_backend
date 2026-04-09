const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const Booking = require("../models/booking.model");
const Theater = require("../models/theater.model");
const { successResponse, errorResponse } = require("../utils/responseHelper");

const TICKET_PRICE = 200;

const getTheatersForMovie = async (req, res) => {
  try {
    const { movieId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(movieId)) {
      return errorResponse(res, "Invalid movie ID.", 400);
    }

    const movieObjectId = new mongoose.Types.ObjectId(movieId);

    const theaters = await Theater.aggregate([

      {
        $match: {
          "screens.movie": movieObjectId,
        },
      },

      { $unwind: "$screens" },

      {
        $match: {
          "screens.movie": movieObjectId,
        },
      },

      {
        $project: {
          _id: 1,
          theaterName: "$name",
          location: "$location",
          screenNumber: "$screens.screenNumber",
          totalSeats: "$screens.totalSeats",
          showTimings: "$screens.showTimings",
        },
      },
    ]);

    if (!theaters.length) {
      return errorResponse(res, "No theaters found for this movie.", 404);
    }

    return successResponse(res, theaters, "Theaters fetched successfully.");
  } catch (error) {
    console.error("Get Theaters For Movie Error:", error);
    return errorResponse(res, "Failed to fetch theaters.", 500);
  }
};

const bookTickets = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const {
      movieId,
      theaterId,
      screenNumber,
      showTiming,
      showDate,
      numberOfTickets,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(movieId)) {
      return errorResponse(res, "Invalid movie ID.", 400);
    }
    if (!mongoose.Types.ObjectId.isValid(theaterId)) {
      return errorResponse(res, "Invalid theater ID.", 400);
    }

    const movieObjectId = new mongoose.Types.ObjectId(movieId);
    const showDateObj = new Date(showDate);

    const theater = await Theater.findOne({
      _id: theaterId,
      "screens.screenNumber": screenNumber,
      "screens.movie": movieObjectId,
    });

    if (!theater) {
      return errorResponse(
        res,
        "Theater or screen not found for this movie.",
        404
      );
    }

    const screen = theater.screens.find(
      (s) =>
        s.screenNumber === screenNumber &&
        s.movie.equals(movieObjectId)
    );

    if (!screen) {
      return errorResponse(res, "Screen not found.", 404);
    }

    const show = screen.showTimings.find((st) => {
      const showDateStored = new Date(st.date);
      return (
        st.time === showTiming &&
        showDateStored.toDateString() === showDateObj.toDateString()
      );
    });

    if (!show) {
      return errorResponse(
        res,
        "Show not found for the given timing and date.",
        404
      );
    }

    if (show.availableSeats < numberOfTickets) {
      return errorResponse(
        res,
        `Only ${show.availableSeats} seat(s) available for this show.`,
        400
      );
    }

    await Theater.updateOne(
      { _id: theaterId },
      {
        $inc: {
          "screens.$[screen].showTimings.$[show].availableSeats": -numberOfTickets,
        },
      },
      {
        arrayFilters: [
          { "screen.screenNumber": screenNumber, "screen.movie": movieObjectId },
          {
            "show.time": showTiming,
            "show.date": {
              $gte: new Date(showDateObj.setHours(0, 0, 0, 0)),
              $lt: new Date(showDateObj.setHours(23, 59, 59, 999)),
            },
          },
        ],
      }
    );

    const totalAmount = numberOfTickets * TICKET_PRICE;

    const booking = await Booking.create({
      user: req.user.userId,
      movie: movieId,
      theater: theaterId,
      screenNumber,
      showTiming,
      showDate: showDateObj,
      numberOfTickets,
      totalAmount,
      status: "confirmed",
    });

    return successResponse(
      res,
      {
        bookingId: booking._id,
        movie: movieId,
        theater: theaterId,
        screenNumber,
        showTiming,
        showDate: booking.showDate,
        numberOfTickets,
        totalAmount,
        status: booking.status,
        bookedAt: booking.bookedAt,
      },
      "Tickets booked successfully!",
      201
    );
  } catch (error) {
    console.error("Book Tickets Error:", error);
    return errorResponse(res, "Booking failed. Please try again.", 500);
  }
};

const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return errorResponse(res, "Invalid booking ID.", 400);
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.user.userId,
    });

    if (!booking) {
      return errorResponse(res, "Booking not found or access denied.", 404);
    }

    if (booking.status === "cancelled") {
      return errorResponse(res, "Booking is already cancelled.", 400);
    }

    booking.status = "cancelled";
    await booking.save();

    const showDateObj = new Date(booking.showDate);

    await Theater.updateOne(
      { _id: booking.theater },
      {
        $inc: {
          "screens.$[screen].showTimings.$[show].availableSeats":
            booking.numberOfTickets,
        },
      },
      {
        arrayFilters: [
          {
            "screen.screenNumber": booking.screenNumber,
            "screen.movie": booking.movie,
          },
          {
            "show.time": booking.showTiming,
            "show.date": {
              $gte: new Date(showDateObj.setHours(0, 0, 0, 0)),
              $lt: new Date(showDateObj.setHours(23, 59, 59, 999)),
            },
          },
        ],
      }
    );

    return successResponse(
      res,
      { bookingId: booking._id, status: booking.status },
      "Booking cancelled successfully. Seats have been restored."
    );
  } catch (error) {
    console.error("Cancel Booking Error:", error);
    return errorResponse(res, "Failed to cancel booking.", 500);
  }
};

const getBookingHistory = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    const bookings = await Booking.aggregate([

      { $match: { user: userId } },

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
          _id: 1,
          movieName: "$movieDetails.name",
          movieGenre: "$movieDetails.genre",
          theaterName: "$theaterDetails.name",
          theaterLocation: "$theaterDetails.location",
          screenNumber: 1,
          showTiming: 1,
          showDate: 1,
          numberOfTickets: 1,
          totalAmount: 1,
          status: 1,
          bookedAt: 1,
        },
      },

      { $sort: { bookedAt: -1 } },
    ]);

    return successResponse(res, bookings, "Booking history fetched successfully.");
  } catch (error) {
    console.error("Booking History Error:", error);
    return errorResponse(res, "Failed to fetch booking history.", 500);
  }
};

module.exports = {
  getTheatersForMovie,
  bookTickets,
  cancelBooking,
  getBookingHistory,
};
