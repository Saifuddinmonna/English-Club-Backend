import B2 from 'backblaze-b2';

// Initialize Backblaze B2 client
const b2 = new B2({
  applicationKeyId: process.env.B2_KEY_ID,
  applicationKey: process.env.B2_APP_KEY,
});

const bucketId = process.env.B2_BUCKET_ID;
const bucketName = process.env.B2_BUCKET_NAME;

// Get the correct download host from environment or use default
const getDownloadHost = () => {
  // You can set this in your .env file
  return process.env.B2_DOWNLOAD_HOST || 'f005.backblazeb2.com';
};

// Authorize B2 before any operation
export async function authorizeB2() {
  try {
    await b2.authorize();
    console.log('✅ [Backblaze] Authorization successful');
  } catch (error) {
    console.error('❌ [Backblaze] Authorization failed:', error);
    throw error;
  }
}

// Refresh authorization if needed
export async function refreshAuthorization() {
  try {
    await b2.authorize();
    console.log('✅ [Backblaze] Authorization refreshed');
  } catch (error) {
    console.error('❌ [Backblaze] Authorization refresh failed:', error);
    throw error;
  }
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
  
  const downloadHost = getDownloadHost();
  
  return {
    url: `https://${downloadHost}/file/${bucketName}/${fileName}`,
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
  
  try {
    // Normalize key for B2
    const normalizedKey = normalizeB2Key(key);
    
    console.log('🔗 [Backblaze] Generating signed URL for key:', normalizedKey);
    
    // Get download authorization
    const { data } = await b2.getDownloadAuthorization({
      bucketId,
      fileNamePrefix: normalizedKey,
      validDurationInSeconds: validSeconds,
    });
    
    const downloadHost = getDownloadHost();
    
    // Construct the download URL with proper authorization
    const downloadUrl = `https://${downloadHost}/file/${bucketName}/${normalizedKey}?Authorization=${encodeURIComponent(data.authorizationToken)}`;
    
    console.log('✅ [Backblaze] Signed URL generated successfully');
    console.log('🔗 [Backblaze] Download URL:', downloadUrl.substring(0, 100) + '...');
    
    return downloadUrl;
    
  } catch (error) {
    console.error('❌ [Backblaze] Signed URL generation failed:', error);
    throw error;
  }
}

// Enhanced function: Get file by ID and original name for private bucket access
export async function getFileByFileIdAndName(fileId, originalFileName, validSeconds = 300) {
  await authorizeB2();
  
  try {
    console.log('🔗 [Backblaze] Getting file by ID:', fileId);
    
    // Get file info by ID
    const fileInfo = await b2.getFileInfo({ fileId });
    
    console.log('✅ [Backblaze] File info retrieved:', fileInfo.data.fileName);
    
    // Generate download authorization
    const { data } = await b2.getDownloadAuthorization({
      bucketId,
      fileNamePrefix: fileInfo.data.fileName,
      validDurationInSeconds: validSeconds,
    });
    
    const downloadHost = getDownloadHost();
    
    // Construct download URL with proper authorization
    const downloadUrl = `https://${downloadHost}/file/${bucketName}/${fileInfo.data.fileName}?Authorization=${encodeURIComponent(data.authorizationToken)}`;
    
    console.log('✅ [Backblaze] Download URL generated successfully');
    console.log('🔗 [Backblaze] Download URL:', downloadUrl.substring(0, 100) + '...');
    
    return {
      success: true,
      fileId: fileInfo.data.fileId,
      fileName: fileInfo.data.fileName,
      originalFileName: originalFileName,
      contentLength: fileInfo.data.contentLength,
      contentType: fileInfo.data.contentType,
      uploadTimestamp: fileInfo.data.uploadTimestamp,
      downloadUrl: downloadUrl,
      bucketName: bucketName,
      validSeconds: validSeconds,
      authorizationToken: data.authorizationToken // Include token for debugging
    };
  } catch (error) {
    console.error('❌ [Backblaze] File access failed:', error);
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

// Get file stream for proxy endpoint
export async function getFileStream(fileId, originalFileName) {
  await authorizeB2();
  
  try {
    console.log('🔍 [Backblaze] Getting file stream for ID:', fileId);
    
    // Get file info by ID
    const fileInfo = await b2.getFileInfo({ fileId });
    
    console.log('✅ [Backblaze] File info retrieved:', fileInfo.data.fileName);
    
    // Generate download authorization
    const { data } = await b2.getDownloadAuthorization({
      bucketId,
      fileNamePrefix: fileInfo.data.fileName,
      validDurationInSeconds: 300,
    });
    
    const downloadHost = getDownloadHost();
    
    // Construct download URL
    const downloadUrl = `https://${downloadHost}/file/${bucketName}/${fileInfo.data.fileName}?Authorization=${encodeURIComponent(data.authorizationToken)}`;
    
    console.log('🔗 [Backblaze] Download URL generated for streaming');
    
    // Fetch file stream using node-fetch or native fetch
    let response;
    try {
      // Try native fetch first (Node.js 18+)
      response = await fetch(downloadUrl);
    } catch (fetchError) {
      // Fallback to node-fetch if available
      const { default: nodeFetch } = await import('node-fetch');
      response = await nodeFetch(downloadUrl);
    }
    
    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.status} ${response.statusText}`);
    }
    
    console.log('✅ [Backblaze] File stream fetched successfully');
    
    return {
      success: true,
      stream: response.body,
      contentType: fileInfo.data.contentType,
      contentLength: fileInfo.data.contentLength,
      originalFileName: originalFileName,
      fileName: fileInfo.data.fileName
    };
  } catch (error) {
    console.error('❌ [Backblaze] File stream failed:', error);
    return {
      success: false,
      error: error.message,
      message: 'File not found or access denied'
    };
  }
}

// New function: Get direct file access URL for private files
export async function getDirectFileAccess(fileId, originalFileName, validSeconds = 3600) {
  await authorizeB2();
  
  try {
    console.log('🔗 [Backblaze] Getting direct file access for ID:', fileId);
    
    // Get file info by ID
    const fileInfo = await b2.getFileInfo({ fileId });
    
    console.log('✅ [Backblaze] File info retrieved:', fileInfo.data.fileName);
    
    // Generate download authorization with longer validity
    const { data } = await b2.getDownloadAuthorization({
      bucketId,
      fileNamePrefix: fileInfo.data.fileName,
      validDurationInSeconds: validSeconds,
    });
    
    const downloadHost = getDownloadHost();
    
    // Construct download URL with proper authorization header format
    // Use the authorization token in the URL parameter
    const downloadUrl = `https://${downloadHost}/file/${bucketName}/${fileInfo.data.fileName}?Authorization=${encodeURIComponent(data.authorizationToken)}`;
    
    console.log('✅ [Backblaze] Direct file access URL generated');
    console.log('🔗 [Backblaze] Download URL:', downloadUrl.substring(0, 100) + '...');
    
    return {
      success: true,
      fileId: fileInfo.data.fileId,
      fileName: fileInfo.data.fileName,
      originalFileName: originalFileName,
      contentLength: fileInfo.data.contentLength,
      contentType: fileInfo.data.contentType,
      downloadUrl: downloadUrl,
      validSeconds: validSeconds,
      expiresAt: new Date(Date.now() + validSeconds * 1000),
      authorizationToken: data.authorizationToken, // Include token for debugging
      // Add additional properties for frontend compatibility
      url: downloadUrl,
      title: originalFileName
    };
  } catch (error) {
    console.error('❌ [Backblaze] Direct file access failed:', error);
    return {
      success: false,
      error: error.message,
      message: 'File not found or access denied'
    };
  }
}