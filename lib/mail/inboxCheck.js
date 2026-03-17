const axios = require('axios');
const { convert } = require('html-to-text');

async function checkInboxForCode(email) {
    const maxRetries = 10;
    const delay = 5000; // 5 seconds

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`🔍 Checking inbox for ${email} (attempt ${attempt}/${maxRetries})...`);

            const response = await axios.get(`https://api.internal.temp-mail.io/api/v3/email/${email}/messages`, {
                headers: {
                    'accept': 'application/json, text/plain, */*',
                    'accept-language': 'en-US,en;q=0.9',
                    'application-name': 'web',
                    'application-version': '3.0.0',
                    'origin': 'https://temp-mail.io',
                    'referer': 'https://temp-mail.io/',
                    'sec-ch-ua': '"Not A(Brand";v="8", "Chromium";v="132", "Google Chrome";v="132"',
                    'sec-ch-ua-mobile': '?0',
                    'sec-ch-ua-platform': '"Windows"',
                    'sec-fetch-dest': 'empty',
                    'sec-fetch-mode': 'cors',
                    'sec-fetch-site': 'same-site',
                    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36'
                }
            });

            const messages = response.data;
            if (messages && messages.length > 0) {
                for (const message of messages) {
                    const plainText = convert(message.body_html, {
                        wordwrap: false,
                        preserveNewlines: true
                    });

                    // Look for 5-6 digit code in the email body
                    const codeMatch = plainText.match(/\b\d{5,6}\b/);
                    if (codeMatch) {
                        const code = codeMatch[0];
                        console.log(`✅ Found code: ${code}`);
                        return code;
                    }
                }
            }

            if (attempt < maxRetries) {
                console.log(`⏳ No code found yet. Waiting ${delay / 1000} seconds before retry...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        } catch (error) {
            console.error(`❌ Error checking inbox (attempt ${attempt}):`, error.message);
            if (attempt < maxRetries) {
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }

    throw new Error(`Failed to find verification code in inbox after ${maxRetries} attempts`);
}

module.exports = { checkInboxForCode };