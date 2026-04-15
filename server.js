require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const Feedback = require('./models/Feedback');

const app = express();
const port = Number(process.env.PORT || 3000);
const dbName = process.env.DB_NAME || 'student_feedback_system';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/feedback', async (req, res) => {
  try {
    const { studentName, courseName, rating, comments } = req.body;
    const feedback = await Feedback.create({ studentName, courseName, rating, comments });
    res.status(201).json(feedback);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/feedback', async (req, res) => {
  try {
    const feedbackList = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbackList);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/feedback/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'invalid feedback id' });
    }

    const deleted = await Feedback.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'feedback not found' });
    }

    res.json({ message: 'feedback deleted successfully', feedback: deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName });
    await Feedback.syncIndexes();

    app.listen(port, () => {
      console.log(`Student Feedback System running on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

start();