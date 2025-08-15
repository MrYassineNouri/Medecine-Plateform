const express = require('express');
const router = express.Router();
const { Speciality } = require('../models/model');
const verifyAdmin = require("../middleware/verifyAdmin");

/**
 * @route   POST /api/speciality
 * @desc    Create a new speciality (Admin only)
 */
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { title, description } = req.body;
    const newSpeciality = await Speciality.create({ title, description });
    res.status(201).json(newSpeciality);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   GET /api/speciality
 * @desc    Get all specialities (Public)
 */
router.get('/', async (req, res) => {
  try {
    const speciality = await Speciality.find().sort({ createdAt: -1 });
    res.status(200).json(speciality);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   GET /api/speciality/:id
 * @desc    Get a speciality by ID (Public)
 */
router.get('/:id', async (req, res) => {
  try {
    const speciality = await Speciality.findById(req.params.id);
    if (!speciality) return res.status(404).json({ message: 'Speciality not found' });
    res.status(200).json(speciality);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   PUT /api/speciality/:id
 * @desc    Update a speciality (Admin only)
 */
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { title, description } = req.body;
    const updatedSpeciality = await Speciality.findByIdAndUpdate(
      req.params.id,
      { title, description },
      { new: true }
    );
    if (!updatedSpeciality) return res.status(404).json({ message: 'Speciality not found' });
    res.status(200).json(updatedSpeciality);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   DELETE /api/speciality/:id
 * @desc    Delete a speciality (Admin only)
 */
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const speciality = await Speciality.findById(req.params.id);
    if (!speciality) return res.status(404).json({ message: 'Speciality not found' });

    await speciality.deleteOne();
    res.status(200).json({ message: 'Speciality deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
