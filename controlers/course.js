const express = require('express');
const router = express.Router();
const { Speciality, Course } = require('../models/model');
const verifyAdmin = require("../middleware/verifyAdmin");
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Create uploads directory if it doesn't exist
    const uploadDir = 'uploads/courses';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with original extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter to only allow PDFs
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});



/**
 * @route   POST /api/courses
 * @desc    Add a new course by speciality title (Admin only)
 */
router.post('/', verifyAdmin, upload.single('pdf'), async (req, res) => {
  try {
    // Handle multer errors
    if (req.fileValidationError) {
      return res.status(400).json({ message: req.fileValidationError });
    }

    const { title, description, speciality } = req.body;
    const pdfUrl = req.file ? req.file.path : null; // Assuming you're using multer

    // Validate speciality exists by ID
    const existingSpeciality = await Speciality.findById(speciality);
    if (!existingSpeciality) {
      return res.status(404).json({ message: 'Speciality not found' });
    }

    const newCourse = new Course({
      title,
      description,
      speciality,
      pdfUrl,
    });

    await newCourse.save();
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

// @route   GET /api/courses/:id/open
router.get("/:id/open", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).send("Course not found");

    // Use pdfUrl from schema
    const filePath = path.join(__dirname, "../", course.pdfUrl);

// Normalize path to remove special chars issues
  const normalizedFilePath = filePath.normalize('NFC');
    if (!fs.existsSync(normalizedFilePath)) return res.status(404).send("PDF not found");

   
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "inline; filename=" + encodeURIComponent(path.basename(normalizedFilePath)));
    fs.createReadStream(normalizedFilePath).pipe(res);

  } catch (err) {
    console.error(err);
    res.status(500).send("Error retrieving PDF");
  }
});

// @route   GET /api/courses/:id/download
// @desc    Download or redirect to course PDF (Public)
router.get('/:id/download', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const pdfUrl = course.pdfUrl;

    // If pdfUrl looks like an external link, redirect
    if (pdfUrl.startsWith('http://') || pdfUrl.startsWith('https://')) {
      return res.redirect(pdfUrl);
    }

    // Otherwise treat it as a local file
    const pdfPath = path.resolve(pdfUrl);
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({ message: 'PDF file not found' });
    }

    res.download(pdfPath, `${course.title}.pdf`);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
