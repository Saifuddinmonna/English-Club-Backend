import express from 'express';
import {
  submitQuiz,
  getSubmissionsForQuiz,
  getMySubmissions,
  getSingleSubmission,
  gradeSubmission
} from '../controllers/submissionController.js';
import { mockAuth } from '../middlewares/devAuth.js';

const router = express.Router();

// Student: Submit quiz
router.post('/', mockAuth, submitQuiz);

// Teacher: Get all submissions for a quiz
router.get('/', mockAuth, getSubmissionsForQuiz);

// Student: Get my submissions
router.get('/my-submissions', mockAuth, getMySubmissions);

// Teacher: Get single submission
router.get('/:submissionId', mockAuth, getSingleSubmission);

// Teacher: Grade submission
router.patch('/:submissionId/grade', mockAuth, gradeSubmission);

export default router; 