import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  relatedContent: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Content' 
  }, // Related to which lesson
  creator: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }, // Teacher
  questions: [{
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      default: mongoose.Types.ObjectId
    },
    questionText: String,
    type: { 
      type: String, 
      enum: ["mcq", "fill-in-the-blanks", "short-answer", "writing"] 
    },
    options: [String], // For MCQ
    correctAnswer: String
  }]
}, {
  timestamps: true
});

const Quiz = mongoose.model('Quiz', quizSchema);

export default Quiz; 