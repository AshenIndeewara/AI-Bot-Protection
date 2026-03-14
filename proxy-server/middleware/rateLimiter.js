const { RateLimiterMemory } = require("rate-limiter-flexible");

const limiter = new RateLimiterMemory({
  points: 100,
  duration: 60
});

async function rateLimiter(req, res) {
  const ip = req.ip;

  try {
    await limiter.consume(ip);
  } catch (rej) {
    const retryAfter = Math.ceil(rej.msBeforeNext / 1000);
    res.set("Retry-After", retryAfter);
    res.status(429).json({
      error: "Too many requests",
      retryAfter
    });
    throw new Error("Rate limit exceeded");
  }
}

module.exports = { rateLimiter };