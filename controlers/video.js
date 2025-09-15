const express = require('express');
const router = express.Router();
const Video = require('../models/video');
const verifyAdmin = require("../middleware/verifyAdmin");
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = 'uploads/videos/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed!'), false);
    }
  }
});

// Upload endpoint
router.post('/', verifyAdmin, upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        message: 'No video file uploaded. Make sure the field name is "video" in your form data'
      });
    }

    const { title } = req.body;
    
    if (!title) {
      // Clean up the uploaded file if title is missing
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ 
        success: false,
        message: 'Title is required' 
      });
    }

    const newVideo = new Video({
      title: title.trim(),
      file: req.file.path,
    });

    await newVideo.save();
    
    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully',
      video: {
        id: newVideo._id,
        title: newVideo.title,
        filePath: newVideo.file
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up file if there was an error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ 
          success: false,
          message: 'File too large. Maximum size is 100MB' 
        });
      }
      if (error.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({ 
          success: false,
          message: 'Unexpected field. Make sure the field name for the file is "video"' 
        });
      }
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Server error: ' + error.message 
    });
  }
});

// ========================
// PUT: Update a video (Admin)
// ========================
router.put('/:id', verifyAdmin, upload.single('video'), async (req, res) => {
  try {
    const { title } = req.body;
    const video = await Video.findById(req.params.id);

    if (!video) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    // If a new file is uploaded, remove the old one
    if (req.file) {
      if (fs.existsSync(video.file)) fs.unlinkSync(video.file);
      video.file = req.file.path;
    }

    if (title) {
      video.title = title.trim();
    }

    await video.save();
    res.json({ success: true, message: 'Video updated successfully', video });
  } catch (error) {
    console.error('Update error:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========================
// DELETE: Remove a video (Admin)
// ========================
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const video = await Video.findByIdAndDelete(req.params.id);

    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    if (fs.existsSync(video.file)) {
      fs.unlinkSync(video.file);
    }

    res.json({ success: true, message: 'Video deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========================
// GET: All videos
// ========================
router.get('/', async (req, res) => {
  try {
    const videos = await Video.find().sort({ createdAt: -1 });
    res.json({ success: true, videos });
  } catch (error) {
    console.error('Fetch all error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========================
// GET: Video by ID
// ========================
router.get('/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    res.json({ success: true, video });
  } catch (error) {
    console.error('Fetch by id error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;