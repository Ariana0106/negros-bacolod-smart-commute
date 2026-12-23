const mongoose = require("mongoose");

const stopSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  barangay: { type: String, required: true, trim: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  photoUrl: { type: String, default: "" },
  boardingNote: { type: String, default: "" }
});

module.exports = mongoose.model("Stop", stopSchema);