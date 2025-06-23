import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  quizId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Quiz', 
    required: true 
  },
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  answers: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    studentAnswer: String
  }],
  score: { 
    type: Number, 
    default: null 
  }, // After teacher grades
  feedback: { 
    type: String, 
    default: null 
  }, // Teacher's comments
  status: { 
    type: String, 
    enum: ["submitted", "graded"], 
    default: "submitted" 
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const Submission = mongoose.model('Submission', submissionSchema);

export default Submission; 