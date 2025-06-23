import Quiz from '../models/Quiz.js';

// Teacher: Create a new quiz
export const createQuiz = async (req, res) => {
  try {
    const { title, relatedContent, questions } = req.body;
    const creator = req.user._id;
    const quiz = new Quiz({ title, relatedContent, questions, creator });
    await quiz.save();
    res.status(201).json({ success: true, data: quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create quiz', error: error.message });
  }
};

// Teacher: Get all quizzes created by this teacher
export const getQuizzesByTeacher = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ creator: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: quizzes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch quizzes', error: error.message });
  }
};

// Student: Get quiz for taking
export const getQuizForTaking = async (req, res) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });
    res.json({ success: true, data: quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch quiz', error: error.message });
  }
};

// Teacher: Update quiz
export const updateQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });
    if (quiz.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own quiz.' });
    }
    const { title, relatedContent, questions } = req.body;
    if (title) quiz.title = title;
    if (relatedContent) quiz.relatedContent = relatedContent;
    if (questions) quiz.questions = questions;
    await quiz.save();
    res.json({ success: true, data: quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update quiz', error: error.message });
  }
}; 