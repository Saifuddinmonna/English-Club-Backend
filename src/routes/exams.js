const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Exam = require('../models/Exam');

// Get all active exams
router.get('/', auth, async (req, res) => {
  try {
    const exams = await Exam.find({ isActive: true })
      .select('-questions.correctAnswer')
      .sort({ createdAt: -1 });
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get a specific exam
router.get('/:id', auth, async (req, res) => {
  try {
    const exam = await Exam.findOne({ _id: req.params.id, isActive: true })
      .select('-questions.correctAnswer');
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    res.json(exam);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router; 