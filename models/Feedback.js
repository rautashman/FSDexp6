const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, 'studentName is required'],
      trim: true
    },
    courseName: {
      type: String,
      required: [true, 'courseName is required'],
      trim: true
    },
    rating: {
      type: Number,
      required: [true, 'rating is required'],
      min: [1, 'rating must be between 1 and 5'],
      max: [5, 'rating must be between 1 and 5']
    },
    comments: {
      type: String,
      default: '',
      trim: true
    }
  },
  {
    versionKey: false,
    timestamps: true
  }
);

feedbackSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);