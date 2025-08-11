const mongoose = require('mongoose');

// Chapter Schema
const ChapterSchema = new mongoose.Schema({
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
  chapter: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', required: true },
  pdfUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// Export both models
const Chapter = mongoose.model('Chapter', ChapterSchema);
const Course = mongoose.model('Course', CourseSchema);

module.exports = { Chapter, Course };
