import { 
  uploadFileToB2, 
  deleteFileFromB2, 
  getFileByFileIdAndName, 
  getFileInfoById,
  getSignedDownloadUrl,
  getFileStream,
  getDirectFileAccess,
  refreshAuthorization
} from '../utils/backblaze.js';

// Upload file to Backblaze
export const uploadFile = async (req, res) => {
  console.log('[uploadFile] called at position 1');
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file provided'
      });
    }

    const { folder = '' } = req.body;
    const fileInfo = await uploadFileToB2(req.file, folder);
    
    res.status(201).json({
      success: true,
      data: fileInfo
    });

  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload file',
      error: error.message
    });
  }
};

// Get file access URL by file ID and original name
export const getFileAccess = async (req, res) => {
  console.log('[getFileAccess] called at position 2');
  try {
    const { fileId, originalFileName } = req.body;
    
    if (!fileId || !originalFileName) {
      return res.status(400).json({
        success: false,
        message: 'File ID and original file name are required'
      });
    }

    const fileData = await getFileByFileIdAndName(fileId, originalFileName);
    
    if (!fileData.success) {
      return res.status(404).json({
        success: false,
        message: fileData.message || 'File not found'
      });
    }

    res.json({
      success: true,
      data: fileData
    });

  } catch (error) {
    console.error('File access error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Verify file exists by ID
export const verifyFile = async (req, res) => {
  console.log('[verifyFile] called at position 3');
  try {
    const { fileId } = req.params;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        message: 'File ID is required'
      });
    }

    const fileInfo = await getFileInfoById(fileId);
    
    if (!fileInfo.success) {
      return res.status(404).json({
        success: false,
        message: fileInfo.message || 'File not found'
      });
    }

    res.json({
      success: true,
      data: fileInfo
    });

  } catch (error) {
    console.error('File verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get file download URL with custom expiration
export const getFileDownloadUrl = async (req, res) => {
  console.log('[getFileDownloadUrl] called at position 4');
  try {
    const { fileId, originalFileName, validSeconds = 300 } = req.body;
    
    if (!fileId || !originalFileName) {
      return res.status(400).json({
        success: false,
        message: 'File ID and original file name are required'
      });
    }

    const fileData = await getFileByFileIdAndName(fileId, originalFileName, validSeconds);
    
    if (!fileData.success) {
      return res.status(404).json({
        success: false,
        message: fileData.message || 'File not found'
      });
    }

    res.json({
      success: true,
      data: {
        downloadUrl: fileData.downloadUrl,
        fileName: fileData.originalFileName,
        contentType: fileData.contentType,
        contentLength: fileData.contentLength,
        expiresIn: validSeconds
      }
    });

  } catch (error) {
    console.error('File download URL error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete file from Backblaze
export const deleteFile = async (req, res) => {
  console.log('[deleteFile] called at position 5');
  try {
    const { fileId } = req.params;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        message: 'File ID is required'
      });
    }

    await deleteFileFromB2(fileId);
    
    res.json({
      success: true,
      message: 'File deleted successfully'
    });

  } catch (error) {
    console.error('File deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file',
      error: error.message
    });
  }
};

// Get signed download URL for a file by key
export const getSignedUrl = async (req, res) => {
  console.log('[getSignedUrl] called at position 6');
  try {
    const { key } = req.params;
    const { validSeconds = 300 } = req.query;
    
    if (!key) {
      return res.status(400).json({
        success: false,
        message: 'File key is required'
      });
    }

    console.log('🔗 [Controller] Getting signed URL for key:', key, 'validSeconds:', validSeconds);
    
    const downloadUrl = await getSignedDownloadUrl(key, parseInt(validSeconds));
    
    console.log('✅ [Controller] Signed URL generated successfully');
    
    res.json({
      success: true,
      data: {
        downloadUrl,
        expiresIn: validSeconds,
        key: key
      }
    });

  } catch (error) {
    console.error('❌ [Controller] Signed URL generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate download URL',
      error: error.message
    });
  }
};

// List files in a folder
export const listFiles = async (req, res) => {
  console.log('[listFiles] called at position 7');
  try {
    const { folder = '', prefix = '' } = req.query;
    
    // This would require additional Backblaze B2 API calls
    // For now, returning a placeholder response
    res.json({
      success: true,
      data: {
        files: [],
        folder,
        prefix,
        message: 'File listing functionality needs to be implemented'
      }
    });

  } catch (error) {
    console.error('File listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to list files',
      error: error.message
    });
  }
}; 

// Proxy file stream endpoint for CORS-safe file access
export const proxyFile = async (req, res) => {
  console.log('[proxyFile] called at position 8');
  try {
    const { fileId, fileName } = req.query;
    if (!fileId || !fileName) {
      return res.status(400).json({
        success: false,
        message: 'fileId and fileName are required'
      });
    }
    
    const fileData = await getFileStream(fileId, fileName);
    
    if (!fileData.success) {
      return res.status(404).json({ 
        success: false, 
        message: fileData.message || 'File not found' 
      });
    }

    // Set CORS headers
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.set('Content-Type', fileData.contentType || 'application/octet-stream');
    res.set('Content-Disposition', `inline; filename="${fileData.originalFileName || fileName}"`);
    res.set('Content-Length', fileData.contentLength);
    
    // Stream the file
    fileData.stream.pipe(res);
    
  } catch (error) {
    console.error('Proxy file error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Proxy failed', 
      error: error.message 
    });
  }
}; 

// Proxy file download endpoint for CORS-safe file access
export const proxyFileDownload = async (req, res) => {
  console.log('[proxyFileDownload] called');
  try {
    const { fileId, originalFileName } = req.query;
    
    if (!fileId || !originalFileName) {
      return res.status(400).json({
        success: false,
        message: 'File ID and original file name are required'
      });
    }

    const fileData = await getFileStream(fileId, originalFileName);
    
    if (!fileData.success) {
      return res.status(404).json({
        success: false,
        message: fileData.message || 'File not found'
      });
    }

    // Set appropriate headers for file download
    res.setHeader('Content-Type', fileData.contentType || 'application/octet-stream');
    res.setHeader('Content-Length', fileData.contentLength);
    res.setHeader('Content-Disposition', `attachment; filename="${originalFileName}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Stream the file
    fileData.stream.pipe(res);

  } catch (error) {
    console.error('Proxy file download error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get direct file access URL for private files
export const getDirectFileAccessUrl = async (req, res) => {
  console.log('[getDirectFileAccessUrl] called');
  try {
    const { fileId, originalFileName, validSeconds = 3600 } = req.body;
    
    if (!fileId || !originalFileName) {
      return res.status(400).json({
        success: false,
        message: 'File ID and original file name are required'
      });
    }

    const fileData = await getDirectFileAccess(fileId, originalFileName, validSeconds);
    
    if (!fileData.success) {
      return res.status(404).json({
        success: false,
        message: fileData.message || 'File not found'
      });
    }

    res.json({
      success: true,
      data: fileData
    });

  } catch (error) {
    console.error('Direct file access error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
}; 

// Convert DOCX file to HTML for preview
export const convertDocxToHtml = async (req, res) => {
  console.log('[convertDocxToHtml] called');
  try {
    const { fileId, originalFileName } = req.query;
    
    if (!fileId || !originalFileName) {
      return res.status(400).json({
        success: false,
        message: 'File ID and original file name are required'
      });
    }

    const fileData = await getFileStream(fileId, originalFileName);
    
    if (!fileData.success) {
      return res.status(404).json({
        success: false,
        message: fileData.message || 'File not found'
      });
    }

    // Check if it's a DOCX file
    if (!fileData.contentType.includes('docx') && !originalFileName.toLowerCase().endsWith('.docx')) {
      return res.status(400).json({
        success: false,
        message: 'File is not a DOCX file'
      });
    }

    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of fileData.stream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    // Convert DOCX to HTML using mammoth
    const mammoth = await import('mammoth');
    const result = await mammoth.default.convertToHtml({ buffer });

    // Set appropriate headers
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    res.json({
      success: true,
      data: {
        html: result.value,
        messages: result.messages,
        originalFileName: originalFileName,
        fileId: fileId
      }
    });

  } catch (error) {
    console.error('DOCX conversion error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to convert DOCX file',
      error: error.message
    });
  }
};

// Refresh Backblaze authorization token
export const refreshToken = async (req, res) => {
  console.log('[refreshToken] called');
  try {
    await refreshAuthorization();
    
    res.json({
      success: true,
      message: 'Authorization token refreshed successfully',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to refresh token',
      error: error.message
    });
  }
}; 