const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const Theater = require("../models/theater.model");
const Movie = require("../models/movie.model");
const { successResponse, errorResponse } = require("../utils/responseHelper");

const createTheater = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const { name, location, totalScreens } = req.body;

    const theater = await Theater.create({ name, location, totalScreens });

    return successResponse(res, theater, "Theater created successfully.", 201);
  } catch (error) {
    console.error("Create Theater Error:", error);
    return errorResponse(res, "Failed to create theater.", 500);
  }
};

const assignMovieToScreen = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const { theaterId } = req.params;
    const { screenNumber, movieId, showTimings } = req.body;

    if (!mongoose.Types.ObjectId.isValid(theaterId)) {
      return errorResponse(res, "Invalid theater ID.", 400);
    }
    if (!mongoose.Types.ObjectId.isValid(movieId)) {
      return errorResponse(res, "Invalid movie ID.", 400);
    }

    const theater = await Theater.findById(theaterId);
    if (!theater) {
      return errorResponse(res, "Theater not found.", 404);
    }

    const movie = await Movie.findOne({ _id: movieId, isActive: true });
    if (!movie) {
      return errorResponse(res, "Movie not found or is inactive.", 404);
    }

    if (screenNumber > theater.totalScreens || screenNumber < 1) {
      return errorResponse(
        res,
        `Invalid screen number. This theater has ${theater.totalScreens} screen(s).`,
        400
      );
    }

    const screenExists = theater.screens.some(
      (s) => s.screenNumber === screenNumber
    );

    let updatedTheater;

    if (screenExists) {

      updatedTheater = await Theater.findOneAndUpdate(
        { _id: theaterId, "screens.screenNumber": screenNumber },
        {
          $set: {
            "screens.$.movie": movieId,
            "screens.$.showTimings": showTimings,
          },
        },
        { new: true }
      );
    } else {

      const screenData = theater.screens.find((s) => s.screenNumber === screenNumber);
      const totalSeats = showTimings[0]?.availableSeats || 100; 

      updatedTheater = await Theater.findByIdAndUpdate(
        theaterId,
        {
          $push: {
            screens: {
              screenNumber,
              totalSeats,
              movie: movieId,
              showTimings,
            },
          },
        },
        { new: true }
      );
    }

    return successResponse(
      res,
      updatedTheater,
      `Movie assigned to Screen ${screenNumber} successfully.`
    );
  } catch (error) {
    console.error("Assign Movie Error:", error);
    return errorResponse(res, "Failed to assign movie to screen.", 500);
  }
};

module.exports = { createTheater, assignMovieToScreen };
