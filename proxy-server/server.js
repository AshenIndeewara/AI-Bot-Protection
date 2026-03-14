require("dotenv").config({ path: "../config/.env" });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { analyzeTraffic } = require("./services/aiService");
const { decide } = require("./services/decisionEngine");
const { rateLimiter } = require("./middleware/rateLimiter");
const { logRequest } = require("./middleware/logger");
const RequestLog = require("./services/RequestLog");

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/aishield")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err));

app.use(async (req, res, next) => {
  const trafficData = {
    ip: req.ip,
    ua: req.headers["user-agent"] || "unknown",
    path: req.path,
    method: req.method,
    cookies: req.headers.cookie ? "present" : "none",
    rps: 1,
    timestamp: new Date()
  };

  try {
    await rateLimiter(req, res);

    const uaLower = trafficData.ua.toLowerCase();
    const BLOCKED_USER_AGENTS = [
      "curl", "python-requests", "postmanruntime", "wget", 
      "bot", "scraper", "spider"
    ];

    if (BLOCKED_USER_AGENTS.some(agent => uaLower.includes(agent))) {
      const classification = "bot";
      const decision = "block";
      await logRequest({ ...trafficData, classification, decision });
      return res.status(403).json({ error: "Access denied", reason: "bot (user-agent detection)" });
    }

    const classification = await analyzeTraffic(trafficData);

    const decision = decide(classification);

    await logRequest({ ...trafficData, classification, decision });

    if (decision === "block") {
      return res.status(403).json({ error: "Access denied", reason: classification });
    }

    if (decision === "challenge") {
      return res.status(429).json({ error: "Rate limited", reason: classification });
    }
    next();

  } catch (err) {
    console.error("Proxy error:", err.message);
    next();
  }
});

app.get("/", (req, res) => {
  res.json({ message: "Request passed AI Shield successfully" });
});

app.get("/api/stats", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [total, blocked, challenged, allowed] = await Promise.all([
    RequestLog.countDocuments(),
    RequestLog.countDocuments({ decision: "block" }),
    RequestLog.countDocuments({ decision: "challenge" }),
    RequestLog.countDocuments({ decision: "allow" }),
  ]);

  const recent = await RequestLog.find()
    .sort({ timestamp: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    total,
    blocked,
    challenged,
    allowed,
    recent,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  });
});

app.listen(process.env.BACKEND_PORT || 3001, () => {
  console.log("AI Shield Proxy running on port " + (process.env.BACKEND_PORT || 3001));
});