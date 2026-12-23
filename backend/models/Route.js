const mongoose = require("mongoose");

const routeSchema = new mongoose.Schema({
  signboard: { type: String, required: true, trim: true },
  vehicleType: {
    type: String,
    enum: ["Traditional", "Modern"],
    default: "Traditional"
  },
  direction: { type: String, default: "Bidirectional" },
  stops: [{ type: mongoose.Schema.Types.ObjectId, ref: "Stop", required: true }]
});

module.exports = mongoose.model("Route", routeSchema);