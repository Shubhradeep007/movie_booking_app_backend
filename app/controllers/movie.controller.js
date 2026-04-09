const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const Movie = require("../models/movie.model");
const { successResponse, errorResponse } = require("../utils/responseHelper");

const createMovie = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const { name, genre, language, duration, cast, director, releaseDate } =
      req.body;

    const movie = await Movie.create({
      name,
      genre,
      language,
      duration,
      cast: cast || [],
      director,
      releaseDate,
    });

    return successResponse(res, movie, "Movie created successfully.", 201);
  } catch (error) {
    console.error("Create Movie Error:", error);
    return errorResponse(res, "Failed to create movie.", 500);
  }
};

const getAllMovies = async (req, res) => {
  try {
    const movies = await Movie.aggregate([

      { $match: { isActive: true } },

      {
        $lookup: {
          from: "theaters",
          let: { movieId: "$_id" },
          pipeline: [
            { $unwind: "$screens" },
            {
              $match: {
                $expr: { $eq: ["$screens.movie", "$$movieId"] },
              },
            },
            {
              $project: {
                theaterName: "$name",
                location: "$location",
                screenNumber: "$screens.screenNumber",
                totalSeats: "$screens.totalSeats",
                showTimings: "$screens.showTimings",
              },
            },
          ],
          as: "theaters",
        },
      },

      {
        $addFields: {
          totalTheaters: { $size: "$theaters" },
        },
      },

      {
        $project: {
          name: 1,
          genre: 1,
          language: 1,
          duration: 1,
          cast: 1,
          director: 1,
          releaseDate: 1,
          isActive: 1,
          totalTheaters: 1,
          theaters: 1,
          createdAt: 1,
        },
      },

      { $sort: { createdAt: -1 } },
    ]);

    return successResponse(res, movies, "Movies fetched successfully.");
  } catch (error) {
    console.error("Get Movies Error:", error);
    return errorResponse(res, "Failed to fetch movies.", 500);
  }
};

const updateMovie = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, "Validation failed", 422, errors.array());
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid movie ID.", 400);
    }

    const updatedMovie = await Movie.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedMovie) {
      return errorResponse(res, "Movie not found.", 404);
    }

    return successResponse(res, updatedMovie, "Movie updated successfully.");
  } catch (error) {
    console.error("Update Movie Error:", error);
    return errorResponse(res, "Failed to update movie.", 500);
  }
};

const deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid movie ID.", 400);
    }

    const movie = await Movie.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true }
    );

    if (!movie) {
      return errorResponse(res, "Movie not found.", 404);
    }

    return successResponse(res, { id: movie._id }, "Movie deactivated (soft deleted) successfully.");
  } catch (error) {
    console.error("Delete Movie Error:", error);
    return errorResponse(res, "Failed to delete movie.", 500);
  }
};

module.exports = { createMovie, getAllMovies, updateMovie, deleteMovie };
