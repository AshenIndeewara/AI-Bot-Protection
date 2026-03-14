const blockedIPs = new Set();

function decide(classification) {
  switch (classification) {
    case "ddos":
      return "block";

    case "scraper":
      return "block";

    case "crawler":
      return "challenge";

    case "human":
    default:
      return "allow";
  }
}

function blockIP(ip) {
  blockedIPs.add(ip);
  console.log(`Blocked IP: ${ip}`);
}

function isBlocked(ip) {
  return blockedIPs.has(ip);
}

module.exports = { decide, blockIP, isBlocked };