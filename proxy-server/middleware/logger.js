const RequestLog = require("../services/RequestLog");

async function logRequest(data) {
  try {
    const log = new RequestLog({
      ip:             data.ip,
      userAgent:      data.ua,
      path:           data.path,
      method:         data.method,
      rps:            data.rps,
      cookies:        data.cookies,
      classification: data.classification,
      decision:       data.decision,
      timestamp:      data.timestamp || new Date()
    });

    await log.save();
  } catch (err) {
    console.error("Logger error:", err.message);
  }
}

module.exports = { logRequest };