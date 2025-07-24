import { cloudinary } from '../config/cloudinary.js';

// Unified upload handler - সব ধরনের ফাইলের জন্য
export const handleUnifiedUpload = (req, res) => {
  try {
    // Multiple files
    if (req.files && req.files.length > 0) {
      const filesData = req.files.map(file => ({
        fileUrl: file.path,
        originalName: file.originalname,
        fileSize: file.size,
        fileType: file.mimetype,
      }));
      return res.status(200).json({
        success: true,
        data: filesData,
        message: 'Multiple files uploaded successfully'
      });
    }

    // Single file
    if (req.file) {
      const fileUrl = req.file.path;
      const fileType = req.body.fileType || 'general';
      const originalName = req.file.originalname;
      const fileSize = req.file.size;

      let responseData = {
        success: true,
        data: {
          fileUrl: fileUrl,
          originalName: originalName,
          fileSize: fileSize,
          fileType: fileType
        }
      };

      switch (fileType) {
        case 'profile':
          responseData.data.message = 'Profile image uploaded successfully';
          responseData.data.size = '150x150px';
          break;
        case 'content':
          responseData.data.message = 'Content image uploaded successfully';
          responseData.data.size = '600x400px';
          break;
        case 'course':
          responseData.data.message = 'Course thumbnail uploaded successfully';
          responseData.data.size = '400x300px';
          break;
        case 'document':
          responseData.data.message = 'Document uploaded successfully';
          responseData.data.size = 'Original size';
          break;
        case 'video':
          responseData.data.message = 'Video uploaded successfully';
          responseData.data.size = '1280x720px';
          break;
        default:
          responseData.data.message = 'File uploaded successfully';
          responseData.data.size = 'Auto optimized';
      }
      return res.status(200).json(responseData);
    }

    // No file
    return res.status(400).json({ 
      success: false,
      error: 'No file uploaded.' 
    });
  } catch (error) {
    console.error('Unified Upload Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error during file upload.' 
    });
  }
};

// TinyMCE image upload handler
export const handleTinyMCEUpload = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const imageUrl = req.file.path;

    res.status(200).json({ location: imageUrl });

  } catch (error) {
    console.error('TinyMCE Upload Error:', error);
    res.status(500).json({ error: 'Server error during image upload.' });
  }
}; 