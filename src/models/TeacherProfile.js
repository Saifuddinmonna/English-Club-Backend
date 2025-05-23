const mongoose = require('mongoose');

const teacherProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subjects: [{
    type: String,
    required: true
  }],
  classes: [{
    type: String,
    required: true
  }],
  phoneNumber: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^[0-9]{11}$/.test(v);
      },
      message: props => `${props.value} is not a valid phone number!`
    }
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  qualification: {
    degree: String,
    institution: String,
    year: Number,
    specialization: String
  },
  experience: {
    years: Number,
    previousInstitutions: [{
      name: String,
      position: String,
      duration: String
    }]
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  availability: {
    monday: { start: String, end: String },
    tuesday: { start: String, end: String },
    wednesday: { start: String, end: String },
    thursday: { start: String, end: String },
    friday: { start: String, end: String },
    saturday: { start: String, end: String },
    sunday: { start: String, end: String }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TeacherProfile', teacherProfileSchema); 