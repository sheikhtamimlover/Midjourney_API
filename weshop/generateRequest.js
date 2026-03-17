const axios = require("axios");
const fs = require('fs');
const { getFirstTaskId } = require('./taskFinder');

const { ensureDeviceId } = require('../lib/device-manager');

async function generateRequest(prompt, model, ratio, imageUrl = null) {
  try {
    const cookiesData = JSON.parse(fs.readFileSync('cookies.json', 'utf8'));
    const token = cookiesData.accessToken;
    if (!token) {
      console.log('❌ No token found in cookies.json for generateRequest');
      return;
    }
    const did = ensureDeviceId();
    
    const taskId = await getFirstTaskId();
    if (!taskId) {
      console.log('❌ No taskId from finder');
      return;
    }

    let res;
    if (imageUrl) {
      console.log('🖼️ Image save mode');
      res = await axios.post(`https://www.weshop.ai/api/v1/agent/task/save?agentName=midjourney&agentVersion=v1.0&taskId=${taskId}`, {
          "agentVersion":"v1.0",
          "agentName":"midjourney",
          taskId,
          "images":[imageUrl],
          "batchCount":"4",
"textDescription": prompt,
          "modelName": model,
          "aspectRatio": ratio
        }, {
        headers: {
          "accept": "application/json, text/plain, */*",
          "accept-language": "en-US,en;q=0.9",
          "content-type": "application/json",
          "did": did,
          "origin": "https://www.weshop.ai",
          "priority": "u=1, i",
          "referer": "https://www.weshop.ai/tools/midjourney",
          "sec-ch-ua": '"Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"',
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-platform": '"Windows"',
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36",
          "weshop-language": "en-US",
          "cookie": `weshopaitoken=${token}`
        }
      });
    } else {
      console.log('📝 Standard save mode');
      res = await axios.post(`https://www.weshop.ai/api/v1/agent/task/save?agentName=midjourney&agentVersion=v1.0&taskId=${taskId}`, {
          "agentVersion":"v1.0",
          "agentName":"midjourney",
          taskId,
          "images":[],
          "batchCount":"4",
"textDescription": prompt,
          "modelName": model,
          "aspectRatio": ratio
        }, {
        headers: {
          "accept": "application/json, text/plain, */*",
          "accept-language": "en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7,bn-BD;q=0.6,bn;q=0.5",
          "content-type": "application/json",
          "did": did,
          "origin": "https://www.weshop.ai",
          "platform": "h5",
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
    }

    console.log('Response status:', res.status);
    console.log('Full response:', JSON.stringify(res.data, null, 2));
    return res.data.data?.taskId || taskId;
  } catch (err) {
    console.error('Full error:', err);
    console.error('Error response:', err.response?.data);
    console.error('Error status:', err.response?.status);
    console.error('Error headers:', err.response?.headers);
  }
}

module.exports = { generateRequest };

