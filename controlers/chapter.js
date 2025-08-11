const express = require('express');
const router = express.Router();
const { Chapter, Course } = require('../models/model');



/**
 * @route   POST /api/chapters
 */
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    const newChapter = await Chapter.create({ title, description });
    res.status(201).json(newChapter);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   GET /api/chapters
 */
router.get('/', async (req, res) => {
  try {
    const chapters = await Chapter.find().sort({ createdAt: -1 });
    res.status(200).json(chapters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   GET /api/chapters/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) return res.status(404).json({ message: 'Chapter not found' });
    res.status(200).json(chapter);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   PUT /api/chapters/:id
 */
router.put('/:id', async (req, res) => {
  try {
    const { title, description } = req.body;
    const updatedChapter = await Chapter.findByIdAndUpdate(
      req.params.id,
      { title, description },
      { new: true }
    );
    if (!updatedChapter) return res.status(404).json({ message: 'Chapter not found' });
    res.status(200).json(updatedChapter);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


/**
 * @route   DELETE /api/chapters/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) return res.status(404).json({ message: 'Chapter not found' });
    await chapter.deleteOne();
    res.status(200).json({ message: 'Chapter deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


module.exports = router;
