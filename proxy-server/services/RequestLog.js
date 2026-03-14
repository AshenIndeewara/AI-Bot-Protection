const mongoose = require("mongoose");

const RequestLogSchema = new mongoose.Schema({
  ip:             { type: String, required: true },
  userAgent:      { type: String },
  path:           { type: String },
  method:         { type: String },
  rps:            { type: Number },
  cookies:        { type: String },
  classification: { type: String, enum: ["human","crawler","scraper","ddos","bot"] },
  decision:       { type: String, enum: ["allow","block","challenge"] },
  timestamp:      { type: Date, default: Date.now }
});

module.exports = mongoose.model("RequestLog", RequestLogSchema);