# Student Feedback System

A three-tier web application for collecting and managing student feedback for courses.

## Stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js, Express
- Database: MongoDB with Mongoose

## Features

- Submit feedback with student name, course name, rating, and comments
- View all stored feedback entries
- Delete feedback entries
- MongoDB-backed persistence

## Setup

1. Create a `.env` file in the project root.
2. Copy the values from `.env.example`.
3. Install dependencies:

   npm install

4. Start the app:

   npm start

## Environment Variables

- `MONGO_URI`: MongoDB Atlas or local MongoDB connection string
- `DB_NAME`: Database name, default `student_feedback_system`
- `PORT`: Server port, default `3000`

## API Endpoints

- `POST /feedback` - Submit feedback
- `GET /feedback` - View all feedback
- `DELETE /feedback/:id` - Delete feedback

## Database Schema

- `studentName` - String
- `courseName` - String
- `rating` - Number, between 1 and 5
- `comments` - String

## Notes

The frontend is served from the same Express server, so the UI and API share the same origin.