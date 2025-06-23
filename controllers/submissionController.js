import Submission from '../models/Submission.js';
import Quiz from '../models/Quiz.js';

// Student: Submit quiz
export const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers } = req.body;
    const studentId = req.user._id;
    // Prevent duplicate submission for same quiz by same student
    const existing = await Submission.findOne({ quizId, studentId });
    if (existing) return res.status(400).json({ message: 'You have already submitted this quiz.' });
    const submission = new Submission({ quizId, studentId, answers });
    await submission.save();
    res.status(201).json({ success: true, data: submission });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit quiz', error: error.message });
  }
};

// Teacher: Get all submissions for a quiz
export const getSubmissionsForQuiz = async (req, res) => {
  try {
    const { quizId } = req.query;
    if (!quizId) return res.status(400).json({ message: 'quizId is required.' });
    const submissions = await Submission.find({ quizId }).sort({ submittedAt: -1 });
    res.json({ success: true, data: submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch submissions', error: error.message });
  }
};

// Student: Get my submissions
export const getMySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ studentId: req.user._id }).sort({ submittedAt: -1 });
    res.json({ success: true, data: submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch my submissions', error: error.message });
  }
};

// Teacher: Get single submission
export const getSingleSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ message: 'Submission not found.' });
    res.json({ success: true, data: submission });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch submission', error: error.message });
  }
};

// Teacher: Grade submission
export const gradeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { score, feedback } = req.body;
    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ message: 'Submission not found.' });
    submission.score = score;
    submission.feedback = feedback;
    submission.status = 'graded';
    await submission.save();
    res.json({ success: true, message: 'Submission graded.', data: submission });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to grade submission', error: error.message });
  }
}; 