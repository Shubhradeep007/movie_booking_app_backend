const mongoose = require("mongoose");

const showTimingSchema = new mongoose.Schema({
  time: {
    type: String,
    required: true,
  },
  availableSeats: {
    type: Number,
    required: true,
    min: 0,
  },
  date: {
    type: Date,
    required: true,
  },
});

const screenSchema = new mongoose.Schema({
  screenNumber: {
    type: Number,
    required: true,
  },
  totalSeats: {
    type: Number,
    required: true,
  },
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Movie",
    default: null,
  },
  showTimings: {
    type: [showTimingSchema],
    default: [],
  },
});

const theaterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Theater name is required"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    totalScreens: {
      type: Number,
      required: [true, "Total screens is required"],
    },
    screens: {
      type: [screenSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Theater", theaterSchema);
