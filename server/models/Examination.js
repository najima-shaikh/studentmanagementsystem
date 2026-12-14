const mongoose = require('mongoose');

const examinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Examination name is required'],
      trim: true,
    },
    examType: {
      type: String,
      enum: ['Mid-Term', 'Semester', 'Annual', 'Unit Test', 'Practical'],
      default: 'Semester',
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Ongoing', 'Completed', 'Published'],
      default: 'Scheduled',
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Examination', examinationSchema);
