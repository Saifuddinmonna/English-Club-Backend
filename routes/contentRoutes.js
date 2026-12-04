import express from 'express';
import {
  createContent,
  getAllContents,
  getContentBySlug,
  updateContentText,
  updateContentTextMultipart,
  deleteContent,
  addImageToContent,
  deleteImageFromContent,
  addFileToContent,
  deleteFileFromContent,
  getContentById
} from '../controllers/contentController.js';
import upload, { memoryUpload } from '../middlewares/upload.js';
import { verifyFirebaseToken } from '../middlewares/firebaseAuth.js';
import {
  requireAdmin,
  requireTeacher,
  requireStudent,
  requireSpecialStudent,
  hasRole
} from '../middlewares/roleAuth.js';

const router = express.Router();

// =========================
// PUBLIC ROUTES
// =========================
router.get('/', getAllContents);
router.get('/:id([0-9a-fA-F]{24})', getContentById);
router.get('/:slug', getContentBySlug);

// =========================
// PROTECTED ROUTES (Authentication required)
// =========================
router.use(verifyFirebaseToken);

// =========================
// ADMIN ROUTES (admin can access all)
// =========================
router.post(
  '/',
  requireAdmin,
  memoryUpload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'pdfFiles', maxCount: 5 },
    { name: 'docFiles', maxCount: 5 },
    { name: 'htmlFiles', maxCount: 5 }
  ]),
  createContent
);
router.put(
  '/:contentId',
  requireAdmin,
  memoryUpload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'pdfFiles', maxCount: 5 },
    { name: 'docFiles', maxCount: 5 },
    { name: 'htmlFiles', maxCount: 5 }
  ]),
  updateContentTextMultipart
);

// JSON update route (for text-only updates)
router.put('/:contentId/json', requireAdmin, updateContentText);

// Test route for multipart upload
router.post('/:contentId/test-upload', requireAdmin, memoryUpload.fields([
  { name: 'images', maxCount: 10 },
  { name: 'pdfFiles', maxCount: 5 },
  { name: 'docFiles', maxCount: 5 },
  { name: 'htmlFiles', maxCount: 5 }
]), (req, res) => {
  console.log('Files received:', req.files);
  res.json({
    success: true,
    message: 'Multipart upload test successful',
    files: req.files
  });
});

router.delete('/:contentId', requireAdmin, deleteContent);

// =========================
// TEACHER ROUTES (teacher and admin)
// =========================
// Example: Only teachers and admins can add images
router.post('/:contentId/images', requireTeacher, upload.array('images', 5), addImageToContent);
router.delete('/:contentId/images/:fileId', requireTeacher, deleteImageFromContent);

// =========================
// STUDENT/TEACHER/ADMIN ROUTES (student, teacher, admin)
// =========================
router.post('/:contentId/pdfs', hasRole(['student', 'teacher', 'admin']), upload.array('pdfFiles', 5), addFileToContent('pdfFiles'));
router.delete('/:contentId/pdfs/:fileId', hasRole(['student', 'teacher', 'admin']), deleteFileFromContent('pdfFiles'));

// =========================
// DOC/HTML FILE ROUTES (teacher and admin)
// =========================
router.post('/:contentId/docs', hasRole(['teacher', 'admin']), upload.array('docFiles', 5), addFileToContent('docFiles'));
router.delete('/:contentId/docs/:fileId', hasRole(['teacher', 'admin']), deleteFileFromContent('docFiles'));

router.post('/:contentId/htmls', hasRole(['teacher', 'admin']), upload.array('htmlFiles', 5), addFileToContent('htmlFiles'));
router.delete('/:contentId/htmls/:fileId', hasRole(['teacher', 'admin']), deleteFileFromContent('htmlFiles'));

export default router; 