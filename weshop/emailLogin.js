const axios = require('axios');
const SpoofHead = require('../lib/spoof-head');
const tough = require('tough-cookie');
const { wrapper } = require('axios-cookiejar-support');
const fs = require('fs');

const cookieJar = new tough.CookieJar();
const client = wrapper(axios.create({ jar: cookieJar }));

function sleep(min, max) {
  const time = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, time));
}

const { ensureDeviceId } = require('../lib/device-manager');

async function emailLogin(email, code, fingerprintCookies = []) {

  await sleep(2000, 4000); // random delay

  const deviceId = ensureDeviceId();

  const response = await client.post(
    'https://www.weshop.ai/api/emailLogin',
    { email, code },
    {
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9,bn;q=0.8',
        'content-type': 'application/json',
        'did': deviceId,
        'origin': 'https://www.weshop.ai',
        'priority': 'u=1, i',
        'referer': 'https://www.weshop.ai/',
        'sec-ch-ua': '"Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"Windows"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'weshop-language': 'en-US',
        ...SpoofHead({ cookies: fingerprintCookies })
      }
    }
  );

  console.log('Login response:', response.data);

  if (response.data.success) {
    const cookiesData = response.data.data;
    fs.writeFileSync('cookies.json', JSON.stringify(cookiesData, null, 2));
    console.log('✅ Tokens saved to cookies.json');
  } else {
    console.log('Login failed:', response.data.msg);
  }

  return response.data;
}

module.exports = { emailLogin };