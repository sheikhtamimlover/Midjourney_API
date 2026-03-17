const axios = require("axios");
const fs = require('fs');

async function pollTaskStatus(taskId, maxAttempts = 120, interval = 3000) {
  try {
    const cookiesData = JSON.parse(fs.readFileSync('cookies.json', 'utf8'));
    const token = cookiesData.accessToken;
    if (!token || !taskId) {
      console.log('❌ No token/taskId for polling');
      return null;
    }

    // Trigger task execution first
    console.log('🚀 Triggering task execute for taskId:', taskId);
    const { ensureDeviceId } = require('../lib/device-manager');
    const executeDid = ensureDeviceId();

    const executeRes = await axios.post(`https://www.weshop.ai/api/v1/agent/task/execute?agentName=midjourney&agentVersion=v1.0`, {
      taskId,
      agentName: "midjourney",
      agentVersion: "v1.0",
      noShowToast: true
    }, {
      headers: {
        "accept": "application/json, text/plain, */*",
        "accept-language": "en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7,bn-BD;q=0.6,bn;q=0.5",
        "content-type": "application/json",
        "did": executeDid,
        "platform": "h5",
        "priority": "u=1, i",
        "sec-ch-ua": '"Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"Windows"',
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "same-origin",
        "weshop-language": "en-US",
        "cookie": `weshopaitoken=${token}`,
        "Referer": "https://www.weshop.ai/tools/midjourney"
      }
    });

    console.log('Execute Response status:', executeRes.status);
    console.log('Full execute response:', JSON.stringify(executeRes.data, null, 2));

    if (executeRes.data.success && executeRes.data.data?.executionId) {
      console.log(`✅ Execution triggered! executionId: ${executeRes.data.data.executionId}`);
    }

    // Now proceed to polling
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const { ensureDeviceId } = require('../lib/device-manager');
      const did = ensureDeviceId();

      console.log(`Polling task ${taskId} (attempt ${attempt}/${maxAttempts})...`);

      const res = await axios.post("https://www.weshop.ai/api/v1/agent/task/executions", {
        taskId,
        noShowToast: true,
        page: 1,
        agentName: "midjourney"
      }, {
        headers: {
          "accept": "application/json, text/plain, */*",
          "accept-language": "en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7,bn-BD;q=0.6,bn;q=0.5",
          "content-type": "application/json",
          "did": did,
          "platform": "h5",
          "priority": "u=1, i",
          "sec-ch-ua": '"Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"',
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-platform": '"Windows"',
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-origin",
          "weshop-language": "en-US",
          "cookie": `weshopaitoken=${token}`,
          "Referer": "https://www.weshop.ai/tools/midjourney"
        }
      });

      if (res.data.success && res.data.data?.list?.length > 0) {
        const task = res.data.data.list[0];
        console.log(`Task Status: ${task.status}${task.result ? ` (Results: ${task.result.map(r => r.status).join(', ')})` : ''}`);
        
        // Ultra-minimal: logs ONLY for Success/Failed
        if (task.status === 'Success' || task.status === 'Failed') {
          // console.log(`🔥 FULL ${task.status.toUpperCase()} RESPONSE:`, JSON.stringify(res.data, null, 2));
          // console.log('Full task:', JSON.stringify(task, null, 2));
        }
        
        // Fail only on explicit errors
        const hasFailure = task.status === 'Failed' || task.status === 'Error' || 
          (task.result && task.result.some(r => ['Failed', 'Error'].includes(r.status)));
        if (hasFailure) {
          console.log(`❌ Task explicitly failed: status="${task.status}"`);
          return null;
        }
        
        // Success detection
        const isComplete = task.status === 'Success' || 
          (task.result && task.result.every(r => ['Success', 'Complete'].includes(r.status || '')) && 
           !task.result.some(r => ['Pending', 'Running'].includes(r.status)));
        if (isComplete) {
          console.log('✅ Task complete!');
          return task;
        }
        
        // Silent wait for Pending/Running
        
      } else {
        console.log(`📭 No executions yet (attempt ${attempt}/${maxAttempts}) - still starting up...`);
      }

      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, interval));
      }
    }
    console.log('⏰ Polling timeout');
  } catch (err) {
    console.error('Polling full error:', err);
    console.error('Polling error response:', err.response?.data);
    console.error('Polling error status:', err.response?.status);
    console.error('Polling error headers:', err.response?.headers);
  }
  return null;
}

module.exports = { pollTaskStatus };

