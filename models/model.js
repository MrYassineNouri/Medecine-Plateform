const mongoose = require('mongoose');

// Speciality Schema
const SpecialitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Course Schema
const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  speciality: { type: mongoose.Schema.Types.ObjectId, ref: 'Speciality', required: true },
  pdfUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// Export both models
const Speciality = mongoose.model('Speciality', SpecialitySchema);
const Course = mongoose.model('Course', CourseSchema);

module.exports = { Speciality, Course };
