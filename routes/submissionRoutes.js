import express from 'express';
import {
  submitQuiz,
  getSubmissionsForQuiz,
  getMySubmissions,
  getSingleSubmission,
  gradeSubmission
} from '../controllers/submissionController.js';

const router = express.Router();

// Student: Submit quiz
router.post('/', submitQuiz);

// Teacher: Get all submissions for a quiz
router.get('/', getSubmissionsForQuiz);

// Student: Get my submissions
router.get('/my-submissions', getMySubmissions);

// Teacher: Get single submission
router.get('/:submissionId', getSingleSubmission);

// Teacher: Grade submission
router.patch('/:submissionId/grade', gradeSubmission);

export default router; 