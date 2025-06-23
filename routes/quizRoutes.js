import express from 'express';
import {
  createQuiz,
  getQuizzesByTeacher,
  getQuizForTaking,
  updateQuiz
} from '../controllers/quizController.js';
import { mockAuth } from '../middlewares/devAuth.js';

const router = express.Router();

// Teacher: Create quiz
router.post('/', mockAuth, createQuiz);

// Teacher: Get all quizzes by this teacher
router.get('/teacher/my-quizzes', mockAuth, getQuizzesByTeacher);

// Student: Get quiz for taking
router.get('/:quizId', mockAuth, getQuizForTaking);

// Teacher: Update quiz
router.put('/:quizId', mockAuth, updateQuiz);

export default router; 