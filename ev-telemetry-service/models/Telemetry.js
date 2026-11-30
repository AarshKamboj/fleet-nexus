const mongoose = require('mongoose');

const telemetrySchema = new mongoose.Schema({
  vehicleId: { type: String, required: true, index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  metrics: {
    soc: Number,
    soh: Number,
    voltage: Number,
    cellTemp: Number,
    vibration: Number
  },
  isAnomaly: { type: Boolean, default: false },
  anomalyType: { type: String, default: null }
});

module.exports = mongoose.model('Telemetry', telemetrySchema);