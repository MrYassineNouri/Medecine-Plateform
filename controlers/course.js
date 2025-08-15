const express = require('express');
const router = express.Router();
const { Speciality, Course } = require('../models/model');
const verifyAdmin = require("../middleware/verifyAdmin");

/**
 * @route   POST /api/courses
 * @desc    Add a new course by speciality title (Admin only)
 */
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { title, description, specialityTitle, pdfUrl } = req.body;

    // Find speciality by title
    const existingSpeciality = await Speciality.findOne({ title: specialityTitle });
    if (!existingSpeciality) {
      return res.status(404).json({ message: 'Speciality not found' });
    }

    const newCourse = new Course({
      title,
      description,
      speciality: existingSpeciality._id, // Use ObjectId, not title
      pdfUrl,
    });

    await newCourse.save();

    // Optionally populate speciality in the response
    const savedCourse = await Course.findById(newCourse._id).populate('speciality');

    res.status(201).json(savedCourse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


/**
 * @route   PUT /api/courses/:id
 * @desc    Update a course (Admin only)
 */
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   DELETE /api/courses/:id
 * @desc    Delete a course (Admin only)
 */
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    await course.deleteOne();
    res.status(200).json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   GET /api/courses/speciality/:specialityId
 * @desc    Get all courses for a specific speciality (Public)
 */
router.get('/speciality/:specialityId', async (req, res) => {
  try {
    const courses = await Course.find({ speciality: req.params.specialityId });
    res.status(200).json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   GET /api/courses/:id
 * @desc    Get a single course by ID (Public)
 */
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
