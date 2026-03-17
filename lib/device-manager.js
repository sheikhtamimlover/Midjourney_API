const fs = require('fs');

const COOKIES_PATH = 'cookies.json';

function generateDeviceId() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 64; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function getDeviceId() {
  try {
    const cookiesData = JSON.parse(fs.readFileSync(COOKIES_PATH, 'utf8'));
    return cookiesData.deviceId || null;
  } catch {
    return null;
  }
}

function saveDeviceId(deviceId) {
  try {
    const cookiesData = JSON.parse(fs.readFileSync(COOKIES_PATH, 'utf8'));
    cookiesData.deviceId = deviceId;
    fs.writeFileSync(COOKIES_PATH, JSON.stringify(cookiesData, null, 2));
    console.log('💾 Device ID saved:', deviceId.substring(0, 8) + '...');
  } catch (err) {
    console.error('❌ Failed to save device ID:', err.message);
  }
}

function ensureDeviceId() {
  let deviceId = getDeviceId();
  if (!deviceId) {
    deviceId = generateDeviceId();
    saveDeviceId(deviceId);
  }
  console.log('🆔 Using device ID:', deviceId.substring(0, 8) + '...');
  return deviceId;
}

module.exports = { getDeviceId, generateDeviceId, saveDeviceId, ensureDeviceId };

