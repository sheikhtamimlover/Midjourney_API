const axios = require('axios');
const fs = require('fs');
const { imageSize } = require('image-size');
const { ensureDeviceId } = require('../lib/device-manager');

async function getPreSignedUrl(imageDetails) {

  try {

    const cookiesData = JSON.parse(fs.readFileSync('cookies.json','utf8'));
    const token = cookiesData.accessToken;

    const did = ensureDeviceId();

    const res = await axios.post(
      "https://www.weshop.ai/api/v1/asset/upload/preSign",
      imageDetails,
      {
        headers:{
          "accept":"application/json, text/plain, */*",
          "content-type":"application/json",
          "did":did,
          "origin":"https://www.weshop.ai",
          "referer":"https://www.weshop.ai/tools/midjourney",
          "user-agent":"Mozilla/5.0",
          "weshop-language":"en-US",
          "Cookie":`weshopaitoken=${token}`
        }
      }
    );

    console.log("✅ PreSign:",res.status);

    return res.data;

  } catch(err){

    console.log("❌ PreSign error:",err.message);
    return null;

  }

}

async function confirmUpload(uploadId){

  try{

    const cookiesData = JSON.parse(fs.readFileSync('cookies.json','utf8'));
    const token = cookiesData.accessToken;

    const did = ensureDeviceId();

    const res = await axios.post(
      "https://www.weshop.ai/api/v1/asset/upload/confirm/image",
      {
        uploadId,
        nsfwCheck:false
      },
      {
        headers:{
          "accept":"application/json, text/plain, */*",
          "content-type":"application/json",
          "did":did,
          "origin":"https://www.weshop.ai",
          "referer":"https://www.weshop.ai/tools/midjourney",
          "user-agent":"Mozilla/5.0",
          "weshop-language":"en-US",
          "Cookie":`weshopaitoken=${token}`
        }
      }
    );

    console.log("✅ Confirm:",res.data);

    return res.data?.data?.image || null;

  }catch(err){

    console.log("❌ Confirm error:",err.message);
    return null;

  }

}

async function uploadImage(imageInput){

  try{

    let buffer;

    if(imageInput.startsWith("http")){

      console.log("🌐 Downloading:",imageInput);

      const res = await axios({
        method:"GET",
        url:imageInput,
        responseType:"arraybuffer"
      });

      buffer = Buffer.from(res.data);

    }else{

      buffer = fs.readFileSync(imageInput);

    }

    const dimensions = imageSize(buffer);

    const width = dimensions.width;
    const height = dimensions.height;
    const format = dimensions.type;

    const filename = `${Date.now()}.${format}`;

    const imageDetails = {
      filename,
      contentType:`image/${format}`,
      contentLength:buffer.length,
      height,
      width,
      format,
      scene:"TaskOriginImg",
      noShowToast:true
    };

    console.log("📤 Uploading:",filename,width+"x"+height);

    const presign = await getPreSignedUrl(imageDetails);

    if(!presign || !presign.data){
      console.log("❌ presign failed");
      return null;
    }

    const {preSignedPutUrl:uploadUrl,uploadId,httpHeader} = presign.data;

    const putHeaders = Object.fromEntries(
      Object.entries(httpHeader).map(([k,v])=>[k,v[0]])
    );

    const uploadRes = await axios.put(uploadUrl,buffer,{
      headers:putHeaders,
      maxBodyLength:Infinity
    });

    console.log("✅ Upload:",uploadRes.status);

    const finalImage = await confirmUpload(uploadId);

    console.log("🎉 Final:",finalImage);

    return finalImage;

  }catch(err){

    console.log("❌ Upload error:",err.message);
    return null;

  }

}

module.exports = {
  getPreSignedUrl,
  confirmUpload,
  uploadImage
};