const axios = require('axios');

const { ensureDeviceId } = require('../lib/device-manager');

async function sendEmailCode(email, turnstileResponse, did = ensureDeviceId()) {
  const response = await axios.post('https://www.weshop.ai/api/emailCode', {
    email,
    turnstileResponse
  }, {
    headers: {
      'accept': 'application/json, text/plain, */*',
      'accept-language': 'en-US,en;q=0.9,bn;q=0.8',
      'content-type': 'application/json',
      'did': did,
      'sec-ch-ua': '"Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"',
      'weshop-language': 'en-US',
      'Referer': 'https://www.weshop.ai/'
    }
  });
  console.log('Email code sent:', response.status, response.data);
  return response.data;
}

module.exports = { sendEmailCode };

