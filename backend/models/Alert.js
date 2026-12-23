const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
  stopId: { type: mongoose.Schema.Types.ObjectId, ref: "Stop", required: true },
  type: {
    type: String,
    enum: ["Flood", "Traffic", "Detour", "Long Queue"],
    required: true
  },
  message: { type: String, required: true, maxlength: 240 },
  createdAt: { type: Date, default: Date.now },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 2 * 60 * 60 * 1000) // Auto-expires in 2 hours
  }
});

// MongoDB TTL index automatically deletes expired alerts
alertSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Alert", alertSchema);