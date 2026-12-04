import express from 'express';
import { 
  uploadFile,
  getFileAccess,
  verifyFile,
  getFileDownloadUrl,
  deleteFile,
  getSignedUrl,
  listFiles,
  proxyFile,
  getDirectFileAccessUrl,
  proxyFileDownload,
  convertDocxToHtml,
  refreshToken
} from '../controllers/backblazeController.js';
import { memoryUpload } from '../middlewares/upload.js';
import { verifyFirebaseToken } from '../middlewares/firebaseAuth.js';
import { requireAdmin, hasRole } from '../middlewares/roleAuth.js';

const router = express.Router();

// Public routes (no authentication)
router.get('/proxy-download', proxyFileDownload);
router.get('/convert-docx', convertDocxToHtml);

// Apply authentication middleware for routes below
router.use(verifyFirebaseToken);

// Upload file to Backblaze
router.post('/upload', 
  hasRole(['admin', 'teacher']), 
  memoryUpload.single('file'), 
  uploadFile
);

// Get file access URL by file ID and original name
router.post('/access', 
  hasRole(['admin', 'teacher', 'student']), 
  getFileAccess
);

// Get direct file access URL for private files (new endpoint)
router.post('/direct-access', 
  hasRole(['admin', 'teacher', 'student']), 
  getDirectFileAccessUrl
);

// Verify file exists by ID
router.get('/verify/:fileId', 
  hasRole(['admin', 'teacher', 'student']), 
  verifyFile
);

// Get file download URL with custom expiration
router.post('/download', 
  hasRole(['admin', 'teacher', 'student']), 
  getFileDownloadUrl
);

// Delete file from Backblaze
router.delete('/:fileId', 
  requireAdmin, 
  deleteFile
);

// Get signed download URL for a file by key
router.get('/signed/:key', 
  hasRole(['admin', 'teacher', 'student']), 
  getSignedUrl
);

// Proxy file stream endpoint for CORS-safe file access
router.get('/proxy-file', 
  hasRole(['admin', 'teacher', 'student']), 
  proxyFile
);

// List files in a folder
router.get('/list', 
  hasRole(['admin', 'teacher']), 
  listFiles
);

// Refresh Backblaze authorization token
router.post('/refresh-token', 
  hasRole(['admin', 'teacher']), 
  refreshToken
);

export default router; 