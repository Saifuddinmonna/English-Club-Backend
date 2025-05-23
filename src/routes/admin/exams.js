const express = require('express');
const router = express.Router();
const { adminAuth } = require('../../middleware/auth');
const Exam = require('../../models/Exam');

// Create a new exam
router.post('/', adminAuth, async (req, res) => {
  try {
    const exam = new Exam({
      ...req.body,
      createdBy: req.user.id
    });
    const savedExam = await exam.save();
    res.status(201).json(savedExam);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update an exam
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true }
    );
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    res.json(exam);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete an exam
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    res.json({ message: 'Exam deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all exams (including inactive ones)
router.get('/', adminAuth, async (req, res) => {
  try {
    const exams = await Exam.find().sort({ createdAt: -1 });
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router; 