import express from 'express';
import { handleTinyMCEUpload } from '../controllers/uploadController.js';
import upload from '../middlewares/upload.js';
import { mockAuth } from '../middlewares/devAuth.js';

const router = express.Router();

router.post(
  '/tinymce-image',
  mockAuth, // নিশ্চিত করা যে শুধু লগইন করা ব্যবহারকারীই আপলোড করতে পারে
  upload.single('file'), // TinyMCE 'file' নামে ডেটা পাঠায়
  handleTinyMCEUpload
);

export default router; 