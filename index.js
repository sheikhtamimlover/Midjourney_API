const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { sendEmailCode } = require('./weshop/sendEmailCode');
const { emailLogin } = require('./weshop/emailLogin');
const { getUserInfo } = require('./weshop/userInfo');
const { generateTempEmail } = require('./lib/mail/generateEmail');
const { checkInboxForCode } = require('./lib/mail/inboxCheck');
const { solveCaptcha } = require('./lib/captcha-solver');
const { generateRequest } = require('./weshop/generateRequest');
const { pollTaskStatus } = require('./weshop/taskPoller');

const app = express();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only image files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(uploadsDir));

async function ensureAuth() {
  console.log('💰 Checking balance...');
  const info = await getUserInfo();
  const balance = info?.data?.powerBalanceAmount || 0;
  console.log(`Current balance: ${balance}`);
  
  if (balance > 39) {
    console.log('✅ Balance OK, proceeding to task...');
    return true;
  }
  
  console.log(`⚠️ Low balance (${balance} ≤39), creating NEW account...`);
  
  console.log('1️⃣ Temp email...');
  const emailData = await generateTempEmail();
  const email = emailData.email;
  console.log('📧 Email:', email);
  
  console.log('2️⃣ Captcha...');
  const token = await solveCaptcha();
  
  console.log('3️⃣ Email code...');
  await sendEmailCode(email, token);
  
  console.log('4️⃣ Inbox check...');
  const code = await checkInboxForCode(email);
  console.log('✅ Code:', code ? code : 'Failed');
  
  console.log('5️⃣ Login...');
  const loginRes = await emailLogin(email, code);
  
  if (loginRes.success) {
    console.log('✅ NEW account ready!');
    const newInfo = await getUserInfo();
    console.log('💰 New balance:', newInfo?.data?.powerBalanceAmount);
    return true;
  }
  
  console.log('❌ Login FAILED');
  return false;
}

// File upload endpoint
app.post('/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({
      success: true,
      url: fileUrl,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/mj', async (req, res) => {
  try {
    const { prompt, model = 'Midjourney_6_1', ratio = '1:1', imageUrl, imageFile } = req.query;
    
    if (!prompt) {
      return res.status(400).json({ error: 'prompt required' });
    }
    
    console.log(`🎨 MJ: "${prompt}" (${model}, ${ratio})${imageUrl || imageFile ? ' with image' : ''}`);
    
    // PER-REQUEST balance check & auto-switch
    if (!await ensureAuth()) {
      return res.status(401).json({ error: 'Auth failed' });
    }

    let taskId;
    // Determine if using uploaded file or external URL
    const finalImageUrl = imageFile ? `http://localhost:${process.env.PORT || 3000}${imageFile}` : imageUrl;
    
    if (finalImageUrl) {
      console.log('🖼️ Uploading image...');
      const { uploadImage } = require('./weshop/imageUpload');
      const uploadedImageUrl = await uploadImage(finalImageUrl);
      if (!uploadedImageUrl) {
        return res.status(400).json({ error: 'Image upload failed' });
      }
      console.log('📝 Generating image task...');
      taskId = await generateRequest(prompt, model, ratio, uploadedImageUrl);
    } else {
      console.log('📝 Generating task...');
      taskId = await generateRequest(prompt, model, ratio);
    }
    
    if (!taskId) {
      return res.status(400).json({ error: 'Task generate failed' });
    }
    
    console.log('⏳ Polling...', taskId);
    const result = await pollTaskStatus(taskId);
    
    if (result) {
      res.json({
        success: true,
        taskId,
        status: result.status,
        balance: (await getUserInfo())?.data?.powerBalanceAmount,
        images: result.result?.map(r => ({
          final: r.finalImage,
          preview: r.previewImage
        })) || []
      });
    } else {
      res.status(500).json({ error: 'Task failed/timeout' });
    }
  } catch (error) {
    console.error('❌ /mj error:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server: http://localhost:${PORT}/mj?prompt=cat`);
  console.log('💡 Auto new account if balance ≤39 per request!');
});



