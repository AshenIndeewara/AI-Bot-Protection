const axios = require("axios");

async function analyzeTraffic(trafficData) {
  try {
    const response = await axios.post(
      "http://localhost:8000/analyze",
      trafficData,
      { timeout: 5000 }
    );

    const result = response.data;

    return result.classification || "human";

  } catch (err) {
    console.warn("AI engine unreachable, defaulting to human:", err.message);
    return "human"; 
  }
}

module.exports = { analyzeTraffic };