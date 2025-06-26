import express from 'express';
import {
  createQuiz,
  getQuizzesByTeacher,
  getQuizForTaking,
  updateQuiz
} from '../controllers/quizController.js';

const router = express.Router();

// Teacher: Create quiz
router.post('/', createQuiz);

// Teacher: Get all quizzes by this teacher
router.get('/teacher/my-quizzes', getQuizzesByTeacher);

// Student: Get quiz for taking
router.get('/:quizId', getQuizForTaking);

// Teacher: Update quiz
router.put('/:quizId', updateQuiz);

export default router; 