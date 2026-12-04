// Backblaze B2 File Access Functions

/**
 * Get signed URL for private file access
 * @param {string} fileKey - The file key in Backblaze
 * @param {number} validSeconds - URL validity in seconds (default: 300)
 * @returns {Promise<Object>} - Response with signed URL
 */
export const getSignedFileUrl = async (fileKey, validSeconds = 300) => {
  try {
    console.log('🔗 [Server] Getting signed URL for key:', fileKey, 'valid for:', validSeconds, 'seconds');
    
    const response = await fetch(`${API_BASE_URL}/backblaze/signed/${encodeURIComponent(fileKey)}?validSeconds=${validSeconds}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to get signed URL');
    }

    console.log('✅ [Server] Signed URL obtained successfully');
    return data;
    
  } catch (error) {
    console.error('❌ [Server] Signed URL generation failed:', error);
    throw error;
  }
};

/**
 * Get download URL for file by ID and name
 * @param {string} fileId - The file ID in database
 * @param {string} fileName - The original file name
 * @param {number} validSeconds - URL validity in seconds (default: 300)
 * @returns {Promise<Object>} - Response with download URL
 */
export const getDownloadFileUrl = async (fileId, fileName, validSeconds = 300) => {
  try {
    console.log('📥 [Server] Getting download URL for:', fileId, fileName, 'valid for:', validSeconds, 'seconds');
    
    const response = await fetch(`${API_BASE_URL}/backblaze/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify({
        fileId,
        originalFileName: fileName,
        validSeconds
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to get download URL');
    }

    console.log('✅ [Server] Download URL obtained successfully');
    return data;
    
  } catch (error) {
    console.error('❌ [Server] Download URL generation failed:', error);
    throw error;
  }
};

/**
 * Get proxy URL for file access (for public files with CORS issues)
 * @param {string} fileId - The file ID in database
 * @param {string} fileName - The original file name
 * @returns {string} - Proxy URL
 */
export const getProxyFileUrl = (fileId, fileName) => {
  const proxyUrl = `${API_BASE_URL}/backblaze/proxy-file?fileId=${encodeURIComponent(fileId)}&fileName=${encodeURIComponent(fileName)}`;
  console.log('🔗 [Server] Generated proxy URL:', proxyUrl);
  return proxyUrl;
};

/**
 * Smart file URL resolver - tries multiple approaches
 * @param {Object} fileData - File data object with _id, key, title, url
 * @param {number} validSeconds - URL validity in seconds (default: 300)
 * @returns {Promise<string>} - Accessible file URL
 */
export const getSmartFileUrl = async (fileData, validSeconds = 300) => {
  try {
    // First try signed URL (for private files)
    console.log('🔗 [Server] Trying signed URL approach...');
    const signedResponse = await getSignedFileUrl(fileData.key, validSeconds);
    return signedResponse.data.downloadUrl;
  } catch (error) {
    console.log('⚠️ [Server] Signed URL failed, trying download URL...');
    
    try {
      // Try download URL approach
      const downloadResponse = await getDownloadFileUrl(fileData._id, fileData.title, validSeconds);
      return downloadResponse.data.downloadUrl;
    } catch (downloadError) {
      console.log('⚠️ [Server] Download URL failed, falling back to proxy...');
      
      // Fallback to proxy URL (for public files with CORS issues)
      return getProxyFileUrl(fileData._id, fileData.title);
    }
  }
};

/**
 * Handle file download with smart URL resolution
 * @param {Object} fileData - File data object
 * @param {string} customFileName - Optional custom filename for download
 */
export const handleSmartFileDownload = async (fileData, customFileName = null) => {
  try {
    console.log('📥 [Server] Starting smart file download for:', fileData.title);
    
    const fileUrl = await getSmartFileUrl(fileData);
    const fileName = customFileName || fileData.title;
    
    // Create download link
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName;
    link.target = '_blank';
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log('✅ [Server] File download initiated successfully');
    
  } catch (error) {
    console.error('❌ [Server] File download failed:', error);
    throw error;
  }
};

/**
 * Handle file preview with smart URL resolution
 * @param {Object} fileData - File data object
 * @returns {Promise<string>} - Preview URL
 */
export const handleSmartFilePreview = async (fileData) => {
  try {
    console.log('👁️ [Server] Starting smart file preview for:', fileData.title);
    
    const fileUrl = await getSmartFileUrl(fileData);
    
    console.log('✅ [Server] File preview URL obtained:', fileUrl);
    return fileUrl;
    
  } catch (error) {
    console.error('❌ [Server] File preview failed:', error);
    throw error;
  }
};

/**
 * Handle file reading with smart URL resolution
 * @param {Object} fileData - File data object
 * @returns {Promise<Response>} - File response
 */
export const handleSmartFileRead = async (fileData) => {
  try {
    console.log('📖 [Server] Starting smart file read for:', fileData.title);
    
    const fileUrl = await getSmartFileUrl(fileData);
    
    const response = await fetch(fileUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    console.log('✅ [Server] File read successful');
    return response;
    
  } catch (error) {
    console.error('❌ [Server] File read failed:', error);
    throw error;
  }
};

/**
 * Direct file access through backend proxy (most reliable)
 * @param {Object} fileData - File data object
 * @returns {Promise<Response>} - File response
 */
export const handleDirectFileAccess = async (fileData) => {
  try {
    console.log('🔗 [Server] Direct file access for:', fileData.title);
    
    const proxyUrl = getProxyFileUrl(fileData._id, fileData.title);
    
    const response = await fetch(proxyUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    console.log('✅ [Server] Direct file access successful');
    return response;
    
  } catch (error) {
    console.error('❌ [Server] Direct file access failed:', error);
    throw error;
  }
}; 