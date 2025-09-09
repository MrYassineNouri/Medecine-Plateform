require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const specialityRoutes = require('./controlers/speciality.js');  
const courseRoutes = require('./controlers/course.js');
const authRoutes = require('./controlers/admin.js')
const app = express();
const cors = require('cors');

// Middleware to parse JSON
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });


  // Allow Angular dev server (http://localhost:4200) to call API
app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// Routes
app.use('/api/speciality', specialityRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/auth',authRoutes );

// Default route
app.get('/', (req, res) => {
  res.send('Medical Teaching App API running');
});


app.use(express.urlencoded({ extended: true })); // Add this line

// Serve uploaded files statically
app.use('/uploads', express.static('uploads')); // Add this line too

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
