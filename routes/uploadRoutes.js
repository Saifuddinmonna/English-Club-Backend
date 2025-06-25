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
  videoUpload 
} from '../middlewares/upload.js';
import { mockAuth } from '../middlewares/devAuth.js';

const router = express.Router();

// Unified upload endpoint - সব ধরনের ফাইল একসাথে
router.post(
  '/unified',
  mockAuth,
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
  mockAuth,
  profileUpload.single('image'),
  handleUnifiedUpload
);

router.post(
  '/content-image',
  mockAuth,
  contentImageUpload.single('image'),
  handleUnifiedUpload
);

router.post(
  '/course-thumbnail',
  mockAuth,
  courseThumbnailUpload.single('image'),
  handleUnifiedUpload
);

router.post(
  '/document',
  mockAuth,
  documentUpload.single('document'),
  handleUnifiedUpload
);

router.post(
  '/video',
  mockAuth,
  videoUpload.single('video'),
  handleUnifiedUpload
);

router.post(
  '/image',
  mockAuth,
  profileUpload.single('image'),
  handleUnifiedUpload
);

router.post(
  '/tinymce-image',
  mockAuth,
  upload.single('file'),
  handleTinyMCEUpload
);

export default router; 