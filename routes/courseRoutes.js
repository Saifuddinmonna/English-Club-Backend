import express from 'express';
import { createCourse, updateCourseThumbnail } from '../controllers/courseController.js';
import { mockAuth } from '../middlewares/devAuth.js'; // আমাদের অস্থায়ী মিডলওয়্যার
import upload from '../middlewares/upload.js'; // আমাদের আপলোড মিডলওয়্যার

const router = express.Router();

// নতুন কোর্স তৈরির রাউট (এখানে শুধু অথেনটিকেশন চেক হবে)
router.post('/', mockAuth, createCourse);

// কোর্সের থাম্বনেইল আপডেট করার রাউট (এখানে অথেনটিকেশন এবং ফাইল আপলোড দুটোই হবে)
// দেখুন, এখানে isAuthenticated এবং hasRole এর পরিবর্তে শুধু mockAuth ব্যবহার করা হয়েছে
router.patch(
  '/:courseId/thumbnail', 
  mockAuth, // ধাপ ১: নকল ব্যবহারকারী তৈরি করা
  upload.single('thumbnail'), // ধাপ ২: ফাইল আপলোড করা
  updateCourseThumbnail // ধাপ ৩: কন্ট্রোলারকে কল করা
);

export default router; 