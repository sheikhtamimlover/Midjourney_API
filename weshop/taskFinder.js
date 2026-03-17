const axios = require("axios");
const fs = require('fs');
const { ensureDeviceId } = require('../lib/device-manager');

async function getFirstTaskId() {
  try {
    const cookiesData = JSON.parse(fs.readFileSync('cookies.json', 'utf8'));
    const token = cookiesData.accessToken;
    if (!token) {
      console.log('❌ No token for taskFinder');
      return null;
    }

    const did = ensureDeviceId();

    const res = await axios.post("https://www.weshop.ai/api/v1/agent/task/save?agentName=midjourney&agentVersion=v1.0", {
      agentVersion: "v1.0",
      batchCount: "0",
      agentName: "midjourney",
      noShowToast: true
    }, {
      headers: {

        "accept": "application/json, text/plain, */*",
        "accept-language": "en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7,bn-BD;q=0.6,bn;q=0.5",
        "content-type": "application/json",
        "did": did,
        "origin": "https://www.weshop.ai",
        "priority": "u=1, i",
        "referer": "https://www.weshop.ai/tools/midjourney",
        "sec-ch-ua": '"Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"',
        "sec-ch-ua-mobile": "?1",
        "sec-ch-ua-platform": '"Android"',
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "same-origin",
        "user-agent": "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36",
        "weshop-language": "en-US",
        "cookie": `weshopaitoken=${token}`
      }
    });

    if (res.data.success) {
      console.log('Task ID:', res.data.data.taskId);
      return res.data.data.taskId;
    }
  } catch (err) {
    console.error('TaskFinder error:', err.message);
  }
  return null;
}

module.exports = { getFirstTaskId };
