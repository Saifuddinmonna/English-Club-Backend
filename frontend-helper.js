// Frontend Helper Functions for Backblaze B2 Private Bucket Access
// This file contains helper functions to handle file access through backend endpoints
// to avoid CORS issues with direct Backblaze URLs

const API_BASE_URL = 'http://localhost:5000/api/v1/backblaze';

/**
 * Get signed URL for private file access
 * @param {string} fileKey - The file key in Backblaze
 * @param {number} validSeconds - URL validity in seconds (default: 300)
 * @returns {Promise<string>} - Signed URL
 */
export const getSignedFileUrl = async (fileKey, validSeconds = 300) => {
  try {
    console.log('🔗 [Frontend] Getting signed URL for key:', fileKey);
    
    const response = await fetch(`${API_BASE_URL}/signed/${encodeURIComponent(fileKey)}?validSeconds=${validSeconds}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Add your auth headers here if needed
        // 'Authorization': `Bearer ${token}`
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

    console.log('✅ [Frontend] Signed URL obtained successfully');
    return data.data.downloadUrl;
    
  } catch (error) {
    console.error('❌ [Frontend] Signed URL generation failed:', error);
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
  const proxyUrl = `${API_BASE_URL}/proxy-file?fileId=${encodeURIComponent(fileId)}&fileName=${encodeURIComponent(fileName)}`;
  console.log('🔗 [Frontend] Generated proxy URL:', proxyUrl);
  return proxyUrl;
};

/**
 * Get download URL for file by ID and name
 * @param {string} fileId - The file ID in database
 * @param {string} fileName - The original file name
 * @param {number} validSeconds - URL validity in seconds (default: 300)
 * @returns {Promise<string>} - Download URL
 */
export const getDownloadUrl = async (fileId, fileName, validSeconds = 300) => {
  try {
    console.log('🔗 [Frontend] Getting download URL for fileId:', fileId, 'fileName:', fileName);
    
    const response = await fetch(`${API_BASE_URL}/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Add your auth headers here if needed
        // 'Authorization': `Bearer ${token}`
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

    console.log('✅ [Frontend] Download URL obtained successfully');
    return data.data.downloadUrl;
    
  } catch (error) {
    console.error('❌ [Frontend] Download URL generation failed:', error);
    throw error;
  }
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
    console.log('🔗 [Frontend] Trying signed URL approach...');
    const signedUrl = await getSignedFileUrl(fileData.key, validSeconds);
    return signedUrl;
  } catch (error) {
    console.log('⚠️ [Frontend] Signed URL failed, trying download URL...');
    
    try {
      // Try download URL approach
      const downloadUrl = await getDownloadUrl(fileData._id, fileData.title, validSeconds);
      return downloadUrl;
    } catch (downloadError) {
      console.log('⚠️ [Frontend] Download URL failed, falling back to proxy...');
      
      // Fallback to proxy URL (for public files with CORS issues)
      const proxyUrl = getProxyFileUrl(fileData._id, fileData.title);
      return proxyUrl;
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
    console.log('📥 [Frontend] Starting smart file download for:', fileData.title);
    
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
    
    console.log('✅ [Frontend] File download initiated successfully');
    
  } catch (error) {
    console.error('❌ [Frontend] File download failed:', error);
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
    console.log('👁️ [Frontend] Starting smart file preview for:', fileData.title);
    
    const fileUrl = await getSmartFileUrl(fileData);
    
    console.log('✅ [Frontend] File preview URL obtained:', fileUrl);
    return fileUrl;
    
  } catch (error) {
    console.error('❌ [Frontend] File preview failed:', error);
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
    console.log('📖 [Frontend] Starting smart file read for:', fileData.title);
    
    const fileUrl = await getSmartFileUrl(fileData);
    
    const response = await fetch(fileUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Add your auth headers here if needed
        // 'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    console.log('✅ [Frontend] File read successful');
    return response;
    
  } catch (error) {
    console.error('❌ [Frontend] File read failed:', error);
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
    console.log('🔗 [Frontend] Direct file access for:', fileData.title);
    
    const proxyUrl = getProxyFileUrl(fileData._id, fileData.title);
    
    const response = await fetch(proxyUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Add your auth headers here if needed
        // 'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    console.log('✅ [Frontend] Direct file access successful');
    return response;
    
  } catch (error) {
    console.error('❌ [Frontend] Direct file access failed:', error);
    throw error;
  }
};

/**
 * Handle content file access using database fileId and fileName
 * @param {Object} fileData - File data from database with fileId, fileName, title
 * @param {number} validSeconds - URL validity in seconds (default: 300)
 * @returns {Promise<string>} - Accessible file URL
 */
export const handleContentFileAccess = async (fileData, validSeconds = 300) => {
  try {
    console.log('🔗 [Frontend] Handling content file access for:', fileData.title);
    
    // Check if we have fileId and fileName from database
    if (fileData.fileId && fileData.title) {
      try {
        // Try download URL approach first (most reliable for content files)
        console.log('🔗 [Frontend] Trying download URL approach...');
        const downloadUrl = await getDownloadUrl(fileData.fileId, fileData.title, validSeconds);
        return downloadUrl;
      } catch (downloadError) {
        console.log('⚠️ [Frontend] Download URL failed, trying signed URL...');
        
        try {
          // Try signed URL approach
          const signedUrl = await getSignedFileUrl(fileData.key, validSeconds);
          return signedUrl;
        } catch (signedError) {
          console.log('⚠️ [Frontend] Signed URL failed, falling back to proxy...');
          
          // Fallback to proxy URL
          const proxyUrl = getProxyFileUrl(fileData.fileId, fileData.title);
          return proxyUrl;
        }
      }
    } else if (fileData.key) {
      // Fallback to key-based approach
      try {
        const signedUrl = await getSignedFileUrl(fileData.key, validSeconds);
        return signedUrl;
      } catch (error) {
        console.log('⚠️ [Frontend] Signed URL failed, falling back to proxy...');
        const proxyUrl = getProxyFileUrl(fileData._id, fileData.title);
        return proxyUrl;
      }
    } else {
      throw new Error('No fileId or key available for file access');
    }
  } catch (error) {
    console.error('❌ [Frontend] Content file access failed:', error);
    throw error;
  }
};

/**
 * Handle content file download with database fileId
 * @param {Object} fileData - File data from database
 * @param {string} customFileName - Optional custom filename for download
 */
export const handleContentFileDownload = async (fileData, customFileName = null) => {
  try {
    console.log('📥 [Frontend] Starting content file download for:', fileData.title);
    
    const fileUrl = await handleContentFileAccess(fileData);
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
    
    console.log('✅ [Frontend] Content file download initiated successfully');
    
  } catch (error) {
    console.error('❌ [Frontend] Content file download failed:', error);
    throw error;
  }
};

/**
 * Handle content file preview with database fileId
 * @param {Object} fileData - File data from database
 * @returns {Promise<string>} - Preview URL
 */
export const handleContentFilePreview = async (fileData) => {
  try {
    console.log('👁️ [Frontend] Starting content file preview for:', fileData.title);
    
    const fileUrl = await handleContentFileAccess(fileData);
    
    console.log('✅ [Frontend] Content file preview URL obtained:', fileUrl);
    return fileUrl;
    
  } catch (error) {
    console.error('❌ [Frontend] Content file preview failed:', error);
    throw error;
  }
};

/**
 * Handle content file reading with database fileId
 * @param {Object} fileData - File data from database
 * @returns {Promise<Response>} - File response
 */
export const handleContentFileRead = async (fileData) => {
  try {
    console.log('📖 [Frontend] Starting content file read for:', fileData.title);
    
    const fileUrl = await handleContentFileAccess(fileData);
    
    const response = await fetch(fileUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Add your auth headers here if needed
        // 'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    console.log('✅ [Frontend] Content file read successful');
    return response;
    
  } catch (error) {
    console.error('❌ [Frontend] Content file read failed:', error);
    throw error;
  }
};

// Usage examples:
/*
// For download
await handleSmartFileDownload(fileData);

// For preview
const previewUrl = await handleSmartFilePreview(fileData);
window.open(previewUrl, '_blank');

// For reading
const response = await handleSmartFileRead(fileData);
const fileContent = await response.blob(); // or response.text() for text files

// For direct access (most reliable)
const response = await handleDirectFileAccess(fileData);
const fileContent = await response.blob();
*/ 