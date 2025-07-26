import { getFileByFileIdAndName, getFileInfoById } from '../utils/backblaze.js';

// Get file access URL by file ID and original name
export const getFileAccess = async (req, res) => {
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