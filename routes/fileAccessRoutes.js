import express from 'express';
import { getFileAccess, verifyFile, getFileDownloadUrl } from '../controllers/fileAccessController.js';

const router = express.Router();

// Get file access by file ID and original name
router.post('/access', getFileAccess);

// Verify file exists by ID
router.get('/verify/:fileId', verifyFile);

// Get download URL with custom expiration
router.post('/download', getFileDownloadUrl);

export default router; 