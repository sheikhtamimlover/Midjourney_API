const axios = require("axios")
const url = "https://weshop.ai"
const siteKey = "0x4AAAAAAA4E9yACaWaMyV4z"
async function solveCaptcha() {
  console.log('🔐 Solving captcha...');
  const solverUrl = `https://smfahim.xyz/tools/captchasolver/v1?url=${url}&sitekey=${siteKey}`;
  const response = await axios.get(solverUrl);
  if (response.data.success) {
    console.log('✅ Captcha token ready:', response.data.token.substring(0, 50) + '...');
    return response.data.token;
  }
  throw new Error('Captcha solve failed: ' + JSON.stringify(response.data));
}

module.exports = { solveCaptcha };