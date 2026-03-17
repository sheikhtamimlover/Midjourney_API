# Midjourney_API (Enhanced by Sheikh Tamim / ST)

[![Visitors](https://visitor-badge.glitch.me/badge?page_id=sheikhtamimlover.Midjourney_API)](https://github.com/sheikhtamimlover/Midjourney_API)
[![Repo Size](https://img.shields.io/github/repo-size/sheikhtamimlover/Midjourney_API?color=blue)](https://github.com/sheikhtamimlover/Midjourney_API)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![GitHub stars](https://img.shields.io/github/stars/sheikhtamimlover/Midjourney_API?style=social)](https://github.com/sheikhtamimlover/Midjourney_API/stargazers)

![Preview 1](./photo/image1.png)
![Preview 2](./photo/image2.png)

## 🔧 What It Does
A Node.js Express API server that automates Midjourney-style image generation through WeShop.ai, including:
- Automated account creation/login using temp email and captcha
- Balance checking + auto-recharge account flow
- Prompt + model + ratio + optional image remix
- Polling for generated task status and returning final image URLs

## 📦 Quick Setup
```bash
git clone https://github.com/sheikhtamimlover/Midjourney_API.git
cd Midjourney_API
npm install
node index.js
```

Default server URL:
- `http://localhost:3000`

## 🧪 API Endpoint
### 1) Simple generation
```
http://localhost:3000/mj?prompt="cute cat in space"
```

### 2) Set model + ratio
```
http://localhost:3000/mj?prompt="cyberpunk city"&model=Midjourney_6_1&ratio=16:9
```

### 3) Image remix (optional imageUrl)
```
http://localhost:3000/mj?prompt="anime remix"&imageUrl=https://example.com/image.jpg
```

### cURL Example
```bash
curl "http://localhost:3000/mj?prompt=Neon+cyberpunk+city&model=Midjourney_6_1&ratio=16:9"
```

## 🔢 Query Parameters
- `prompt` (required): Text prompt for image generation.
- `model` (optional): Midjourney model (e.g., `Midjourney_6_1`, `Midjourney_Niji_6`, `Midjourney_7`).
- `ratio` (optional): Aspect ratios like `1:1`, `4:3`, `16:9`, `9:16`.
- `imageUrl` (optional): Source image URL for remix-style generation.

## 📄 Sample Response
```json
{
  "success": true,
  "taskId": "xxxxxxxx",
  "status": "Success",
  "balance": 124,
  "images": [
    {"final": "https://.../final.png", "preview": "https://.../preview.png"}
  ]
}
```

## 📁 Core Files
- `index.js`: Express server and `/mj` endpoint.
- `weshop/emailLogin.js`: temp email login/captcha code.
- `weshop/userInfo.js`: balance checks.
- `weshop/taskFinder.js`: fetch taskId.
- `weshop/generateRequest.js`: submit prompt/model details.
- `weshop/taskPoller.js`: execute task + poll status.
- `weshop/imageUpload.js`: upload images with pre-signed URL.
- `lib/captcha-solver.js`: solves captcha token.
- `lib/device-manager.js`: persistent deviceId + device info.
- `lib/mail/generateEmail.js`, `lib/mail/inboxCheck.js`: temp-mail mailbox checks.

## ⚠️ Notes
- Keep `cookies.json` available (session storage). Removing it forces new login flow.
- Generation can consume power points (balance usage varies).
- Task execution may take up to 3–4 minutes.

## 📬 Contact / Author
- Instagram: [@sheikh.tamim_lover](https://www.instagram.com/sheikh.tamim_lover)
- Email: tamimsheikh142@gmail.com

---
💡 If you want a copy-ready starter command, use:
```bash
curl "http://localhost:3000/mj?prompt=Epic+fantasy+mountain&model=Midjourney_6_1&ratio=1:1"
```
## 🚀 About This Repo
**Author / Maintainer:** Sheikh Tamim (`ST`, GitHub: `sheikhtamimlover`)

This repository is an enhanced fork of the original WeShop-Midjourney project by [smfahimbd](https://github.com/smfahimbd/WeShop-Midjourney). 

- Main original project: https://github.com/smfahimbd/WeShop-Midjourney
- This enhanced repo: https://github.com/sheikhtamimlover/Midjourney_API
