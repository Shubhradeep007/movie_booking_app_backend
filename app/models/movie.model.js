const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Movie name is required"],
      trim: true,
    },
    genre: {
      type: [String],
      required: [true, "At least one genre is required"],
    },
    language: {
      type: String,
      required: [true, "Language is required"],
      trim: true,
    },
    duration: {
      type: Number, 
      required: [true, "Duration is required"],
    },
    cast: {
      type: [String],
      default: [],
    },
    director: {
      type: String,
      required: [true, "Director name is required"],
      trim: true,
    },
    releaseDate: {
      type: Date,
      required: [true, "Release date is required"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);
