const express = require('express');
const router = express.Router();
const Event = require('../models/event');   
const verifyAdmin  = require("../middleware/verifyAdmin");

/**
 * @route   POST /api/events
 * @desc    Add a new event (Admin only)
 */
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { title, affiche, date, place } = req.body;

    const newEvent = new Event({
      title,
      affiche,
      date,
      place,
    });

    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete an event (Admin only)
 */
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   PUT /api/events/:id
 * @desc    Update an event (Admin only)
 */
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { title, affiche, date, place } = req.body;

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      { title, affiche, date, place },
      { new: true, runValidators: true }
    );

    if (!updatedEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(updatedEvent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   GET /api/events
 * @desc    Get all events
 */
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 }); // upcoming first
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route   GET /api/events/:id
 * @desc    Get a single event by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Only export the router
module.exports = router;
