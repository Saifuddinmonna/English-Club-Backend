import B2 from 'backblaze-b2';

// Initialize Backblaze B2 client
const b2 = new B2({
  applicationKeyId: process.env.B2_KEY_ID,
  applicationKey: process.env.B2_APP_KEY,
});

const bucketId = process.env.B2_BUCKET_ID;
const bucketName = process.env.B2_BUCKET_NAME;

// Authorize B2 before any operation
export async function authorizeB2() {
  await b2.authorize();
}

// Utility to sanitize file names for safe B2 storage
// This function must only single-encode (never double-encode) so that B2 and database always match
function sanitizeFileName(originalName) {
  // Only encodeURIComponent, no double encoding
  return encodeURIComponent(originalName);
}

// Upload a file to Backblaze B2
export async function uploadFileToB2(file, folder = '') {
  await authorizeB2();
  const safeName = sanitizeFileName(file.originalname);
  const fileName = `${folder}/${Date.now()}_${safeName}`;
  const uploadUrl = await b2.getUploadUrl({ bucketId });
  const uploadResult = await b2.uploadFile({
    uploadUrl: uploadUrl.data.uploadUrl,
    uploadAuthToken: uploadUrl.data.authorizationToken,
    fileName,
    data: file.buffer,
    mime: file.mimetype,
  });
  return {
    url: `https://f000.backblazeb2.com/file/${bucketName}/${fileName}`,
    key: fileName,
    title: file.originalname,
    fileId: uploadResult.data.fileId,
    fileName: uploadResult.data.fileName,
    contentLength: uploadResult.data.contentLength,
    contentType: uploadResult.data.contentType,
    uploadTimestamp: uploadResult.data.uploadTimestamp
  };
}

// Helper to get fileId by fileName
async function getFileIdByName(fileName) {
  await authorizeB2();
  const res = await b2.listFileNames({ bucketId, prefix: fileName, maxFileCount: 1 });
  return res.data.files[0]?.fileId;
}

// Delete a file from Backblaze B2
export async function deleteFileFromB2(keyOrFileId) {
  await authorizeB2();
  
  // If it's a file ID (starts with number and underscore)
  if (keyOrFileId.match(/^\d+_/)) {
    try {
      // Get file info by ID first
      const fileInfo = await b2.getFileInfo({ fileId: keyOrFileId });
      await b2.deleteFileVersion({ 
        fileName: fileInfo.data.fileName, 
        fileId: keyOrFileId 
      });
    } catch (error) {
      console.error('Error deleting file by ID:', error);
      throw error;
    }
  } else {
    // If it's a file name/key, get fileId first
    const fileId = await getFileIdByName(keyOrFileId);
    if (fileId) {
      await b2.deleteFileVersion({ fileName: keyOrFileId, fileId });
    }
  }
}

// Normalize file key for B2 (handle spaces, +, and encoding issues)
function normalizeB2Key(key) {
  // If key contains spaces but not +, try replacing spaces with +
  if (key.includes(' ')) {
    return key.replace(/ /g, '+');
  }
  return key;
}

// Generate signed (download authorization) URL for a private file
export async function getSignedDownloadUrl(key, validSeconds = 300) {
  await authorizeB2();
  // Normalize key for B2
  const normalizedKey = normalizeB2Key(key);
  const { data } = await b2.getDownloadAuthorization({
    bucketId,
    fileNamePrefix: normalizedKey,
    validDurationInSeconds: validSeconds,
  });
  // Construct the download URL
  return `https://f000.backblazeb2.com/file/${bucketName}/${normalizedKey}?Authorization=${data.authorizationToken}`;
}

// Get file by ID and original name for private bucket access
export async function getFileByFileIdAndName(fileId, originalFileName, validSeconds = 300) {
  await authorizeB2();
  
  try {
    // Get file info by ID
    const fileInfo = await b2.getFileInfo({ fileId });
    
    // Generate download authorization
    const { data } = await b2.getDownloadAuthorization({
      bucketId,
      fileNamePrefix: fileInfo.data.fileName,
      validDurationInSeconds: validSeconds,
    });
    
    // Construct download URL
    const downloadUrl = `https://f000.backblazeb2.com/file/${bucketName}/${fileInfo.data.fileName}?Authorization=${data.authorizationToken}`;
    
    return {
      success: true,
      fileId: fileInfo.data.fileId,
      fileName: fileInfo.data.fileName,
      originalFileName: originalFileName,
      contentLength: fileInfo.data.contentLength,
      contentType: fileInfo.data.contentType,
      uploadTimestamp: fileInfo.data.uploadTimestamp,
      downloadUrl: downloadUrl,
      bucketName: bucketName
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: 'File not found or access denied'
    };
  }
}

// Get file info by ID only (for verification)
export async function getFileInfoById(fileId) {
  await authorizeB2();
  
  try {
    const fileInfo = await b2.getFileInfo({ fileId });
    return {
      success: true,
      fileId: fileInfo.data.fileId,
      fileName: fileInfo.data.fileName,
      contentLength: fileInfo.data.contentLength,
      contentType: fileInfo.data.contentType,
      uploadTimestamp: fileInfo.data.uploadTimestamp
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: 'File not found'
    };
  }
}