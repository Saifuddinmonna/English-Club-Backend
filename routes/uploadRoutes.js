import express from 'express';
import { 
  handleTinyMCEUpload, 
  handleUnifiedUpload
} from '../controllers/uploadController.js';
import upload, { 
  profileUpload, 
  contentImageUpload, 
  courseThumbnailUpload, 
  documentUpload, 
  videoUpload,
  courseImageUpload
} from '../middlewares/upload.js';
import { getSignedDownloadUrl } from '../utils/backblaze.js';

const router = express.Router();

// Unified upload endpoint - সব ধরনের ফাইল একসাথে
router.post(
  '/unified',
  (req, res, next) => {
    // ফাইল টাইপ অনুযায়ী সঠিক middleware ব্যবহার
    const fileType = req.body.fileType || 'general';
    
    switch (fileType) {
      case 'profile':
        return profileUpload.single('file')(req, res, next);
      case 'content':
        return contentImageUpload.single('file')(req, res, next);
      case 'course':
        return courseThumbnailUpload.single('file')(req, res, next);
      case 'document':
        return documentUpload.single('file')(req, res, next);
      case 'video':
        return videoUpload.single('file')(req, res, next);
      default:
        return upload.single('file')(req, res, next);
    }
  },
  handleUnifiedUpload
);

// Legacy endpoints for backward compatibility
router.post(
  '/profile-image',
  profileUpload.single('image'),
  handleUnifiedUpload
);

router.post(
  '/content-image',
  contentImageUpload.single('image'),
  handleUnifiedUpload
);

router.post(
  '/course-thumbnail',
  courseThumbnailUpload.single('image'),
  handleUnifiedUpload
);

router.post(
  '/document',
  documentUpload.single('document'),
  handleUnifiedUpload
);

router.post(
  '/video',
  videoUpload.single('video'),
  handleUnifiedUpload
);

router.post(
  '/image',
  profileUpload.single('image'),
  handleUnifiedUpload
);

router.post(
  '/tinymce-image',
  upload.single('file'),
  handleTinyMCEUpload
);

router.post(
  '/course-image',
  courseImageUpload.array('images', 10), // up to 10 images
  handleUnifiedUpload // or a new handler if you want
);

// Endpoint to get signed download URL for a private Backblaze B2 file
router.get('/signed-url', async (req, res) => {
  try {
    const { key } = req.query;
    if (!key) return res.status(400).json({ error: 'File key required' });

    // (Optional) User authentication/authorization check here

    const url = await getSignedDownloadUrl(key);
    res.json({ url });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate signed URL', details: err.message });
  }
});

export default router; 