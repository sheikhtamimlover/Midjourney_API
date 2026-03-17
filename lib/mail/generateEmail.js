const axios = require('axios');

async function generateTempEmail() {
    try {
        const response = await axios.post(
            'https://api.internal.temp-mail.io/api/v3/email/new',
            { min_name_length: 10, max_name_length: 10 },
            {
                headers: {
                    'accept': 'application/json, text/plain, */*',
                    'accept-language': 'en-US,en;q=0.9',
                    'application-name': 'web',
                    'application-version': '3.0.0',
                    'content-type': 'application/json',
                    'cookie': '_ga=GA1.1.1317417593.1738157129; _ga_3DVKZSPS3D=GS1.1.1738313064.4.0.1738313064.60.0.0',
                    'origin': 'https://temp-mail.io',
                    'priority': 'u=1, i',
                    'referer': 'https://temp-mail.io/',
                    'sec-ch-ua': '"Not A(Brand";v="8", "Chromium";v="132", "Google Chrome";v="132"',
                    'sec-ch-ua-mobile': '?0',
                    'sec-ch-ua-platform': '"Windows"',
                    'sec-fetch-dest': 'empty',
                    'sec-fetch-mode': 'cors',
                    'sec-fetch-site': 'same-site',
                    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36'
                }
            }
        );

        return response.data; // Returns { email: "...", token: "..." }
    } catch (error) {
        throw new Error(`Failed to generate temp email: ${error.message}`);
    }
}

module.exports = { generateTempEmail };