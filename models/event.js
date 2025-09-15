const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  affiche: {   
    type: String,
    required: true,  
    trim: true,
  },
  date: {
    type: Date,
    required: true,  
  },
  place: {
    type: String,
    required: true,
    trim: true,
  }
}, {
  timestamps: true  
});

const Event = mongoose.model('Event', EventSchema);

module.exports = Event;
