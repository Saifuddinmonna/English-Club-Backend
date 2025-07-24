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
  requireSpecialStudent
} from '../middlewares/roleAuth.js';

const router = express.Router();

// =========================
// PUBLIC ROUTES
// =========================
router.get('/', getAllContents);
router.get('/:id', getContentById);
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
router.delete('/:contentId', requireAdmin, deleteContent);

// =========================
// TEACHER ROUTES (teacher and admin)
// =========================
// Example: Only teachers and admins can add images
router.post('/:contentId/images', requireTeacher, upload.array('images', 5), addImageToContent);
router.delete('/:contentId/images/:fileId', requireTeacher, deleteImageFromContent);

// =========================
// STUDENT ROUTES (student, teacher, admin)
// =========================
// Example: Only students, teachers, and admins can add PDF files
router.post('/:contentId/pdfs', requireStudent, upload.array('pdfFiles', 5), addFileToContent('pdfFiles'));
router.delete('/:contentId/pdfs/:fileId', requireStudent, deleteFileFromContent('pdfFiles'));

// =========================
// SPECIAL STUDENT ROUTES (special-student and admin)
// =========================
router.post('/:contentId/special', requireSpecialStudent, (req, res) => {
  res.send('Special student and admin only route');
});

// =========================
// DOC/HTML FILE ROUTES (teacher and admin)
// =========================
router.post('/:contentId/docs', requireTeacher, upload.array('docFiles', 5), addFileToContent('docFiles'));
router.delete('/:contentId/docs/:fileId', requireTeacher, deleteFileFromContent('docFiles'));

router.post('/:contentId/htmls', requireTeacher, upload.array('htmlFiles', 5), addFileToContent('htmlFiles'));
router.delete('/:contentId/htmls/:fileId', requireTeacher, deleteFileFromContent('htmlFiles'));

export default router; 