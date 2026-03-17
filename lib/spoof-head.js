const crypto = require("crypto");

const UserAgent = require('user-agents');

const SpoofHead = (extra = {}) => {
  const ua = new UserAgent().toString();
  const ip = [103, crypto.randomInt(1, 255), crypto.randomInt(1, 255), crypto.randomInt(1, 255)].join(".");  // Realistic range

  const genericHeaders = {
    "user-agent": ua,
    "x-forwarded-for": ip,
    "x-real-ip": ip,
    "client-ip": ip,
    "x-client-ip": ip,
    "x-cluster-client-ip": ip,
    "x-original-forwarded-for": ip
  };

  // Handle cookies
  let cookieHeader = '';
  if (extra.cookies) {
    const cookiePairs = extra.cookies.map(c => `${c.name}=${c.value}`).join('; ');
    if (cookiePairs) {
      cookieHeader = `Cookie: ${cookiePairs}`;
      delete extra.cookies; // Remove to avoid invalid header
    }
  }

  return {
    ...genericHeaders,
    ...extra,
    ...(cookieHeader && { [cookieHeader.split(': ')[0]]: cookieHeader.split(': ')[1] })
  };
};

module.exports = SpoofHead;