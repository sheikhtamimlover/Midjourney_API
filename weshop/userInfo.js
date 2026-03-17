const axios = require("axios");
const fs = require("fs");
const { ensureDeviceId } = require("../lib/device-manager.js");


async function getUserInfo() {
  try {
    const cookiesData = JSON.parse(fs.readFileSync("cookies.json", "utf8"));
    const token = cookiesData.accessToken;

    if (!token) {
      console.log("❌ No token found in cookies.json");
      return;
    }

    const res = await axios.get(
      "https://www.weshop.ai/api/user?noLogin=true",
      {
        headers: {
          "did": ensureDeviceId(),
          "weshop-language": "en-US",
          "cookie": `weshopaitoken=${token}`
        }
      }
    );

console.log(`User info: { powerBalanceAmount: ${res.data.data.powerBalanceAmount} }`);
    return res.data;
  } catch (error) {
    console.error("UserInfo error:", error.message);
  }
}

module.exports = { getUserInfo };
