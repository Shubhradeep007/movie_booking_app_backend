const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    enum: ["user", "admin"],
    unique: true,
    required: true,
  },
});

module.exports = mongoose.model("Role", roleSchema);
