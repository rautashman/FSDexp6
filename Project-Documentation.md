# Student Feedback System - Project Documentation

## 1. Project Overview

The Student Feedback System is a full-stack web application built using a three-tier architecture:

- Frontend layer: collects feedback from students through a browser form and displays stored feedback.
- Backend layer: exposes REST APIs to create, fetch, and delete feedback records.
- Database layer: stores feedback data in MongoDB using Mongoose.

The system is designed for course feedback collection and management. Students can submit feedback for a course, and administrators or instructors can view and remove submitted records.

## 2. Project Objective

The goal of this project is to demonstrate how a modern web application can connect:

- a user interface,
- a server-side API,
- and a database

into a single working feedback management system.

It also demonstrates CRUD operations with MongoDB integration through Express-based APIs.

## 3. Core Features

- Submit student feedback through a form
- Capture the following fields:
  - Student Name
  - Course Name
  - Rating from 1 to 5
  - Comments
- View all submitted feedback
- Delete feedback entries by ID
- Persist data in MongoDB
- Serve the frontend from the same backend server

## 4. Tech Stack

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript

### Backend
- Node.js
- Express.js
- Mongoose
- dotenv

### Database
- MongoDB Atlas or local MongoDB instance

## 5. Libraries Used and Their Purpose

### express
Used to build the HTTP server and define REST API routes.

Purpose in the project:
- Handle `POST`, `GET`, and `DELETE` requests
- Serve static frontend files
- Provide a simple server for the application

### mongoose
Used as the ODM (Object Data Modeling) library for MongoDB.

Purpose in the project:
- Define the feedback schema
- Validate input data
- Create and query MongoDB documents
- Delete records by MongoDB document ID

### dotenv
Used to load environment variables from the `.env` file.

Purpose in the project:
- Store the MongoDB connection string safely outside the code
- Configure the database name and port without hardcoding them

## 6. Project Structure

```text
exp6/
├── .env.example
├── package.json
├── package-lock.json
├── server.js
├── README.md
├── Project-Documentation.md
├── models/
│   └── Feedback.js
└── public/
    ├── index.html
    ├── app.js
    └── styles.css
```

### File Responsibilities

- `server.js` - main backend server, API routes, MongoDB connection, static file hosting
- `models/Feedback.js` - Mongoose schema and model for feedback records
- `public/index.html` - frontend page layout and feedback form
- `public/app.js` - frontend logic for submit, fetch, render, and delete actions
- `public/styles.css` - UI styling and responsive layout
- `.env.example` - template for required environment variables
- `README.md` - short setup overview
- `Project-Documentation.md` - detailed documentation for the project

## 7. Database Schema

The application stores feedback in a MongoDB collection through the following schema:

- `studentName` - String, required
- `courseName` - String, required
- `rating` - Number, required, between 1 and 5
- `comments` - String, optional, defaults to empty text

### Example Document

```json
{
  "studentName": "Aditi Sharma",
  "courseName": "Web Development",
  "rating": 5,
  "comments": "The course was well structured and practical.",
  "createdAt": "2026-04-15T10:30:00.000Z"
}
```

## 8. API Endpoints

### 8.1 Submit Feedback

- Method: `POST`
- Endpoint: `/feedback`
- Purpose: create a new feedback record

#### Request Body

```json
{
  "studentName": "Aditi Sharma",
  "courseName": "Web Development",
  "rating": 5,
  "comments": "Great course"
}
```

#### Success Response

- Status: `201 Created`
- Returns the saved feedback document as JSON

#### Validation Rules

- `studentName` is required
- `courseName` is required
- `rating` must be a number between 1 and 5
- `comments` is optional

### 8.2 View All Feedback

- Method: `GET`
- Endpoint: `/feedback`
- Purpose: fetch all saved feedback records

#### Behavior

- Returns feedback sorted by newest first
- Response format: JSON array

### 8.3 Delete Feedback

- Method: `DELETE`
- Endpoint: `/feedback/:id`
- Purpose: delete a feedback record by MongoDB document ID

#### Behavior

- Validates that the ID is a valid MongoDB ObjectId
- Returns `404` if the record does not exist
- Returns a success message and the deleted record when removal succeeds

## 9. Frontend Flow

The frontend is a single-page interface served by the Express backend.

### How the UI Works

1. The browser loads `index.html`.
2. `app.js` fetches all feedback from `GET /feedback`.
3. The feedback list is rendered dynamically on the page.
4. When a student submits the form, `app.js` sends the data to `POST /feedback`.
5. After a successful save, the form resets and the list reloads.
6. Each feedback card has a delete button.
7. Clicking delete sends a `DELETE /feedback/:id` request.
8. The list refreshes after deletion.

## 9.1 Complete Logic Flow (Button Press -> Data Format Change -> DB Updation)

This section maps the exact runtime flow implemented in the code.

### A. Save Feedback Button Flow

1. User fills the form in `public/index.html` and clicks **Save Feedback**.
2. In `public/app.js`, the `submit` event listener on `#feedbackForm` runs.
3. `event.preventDefault()` stops default browser form submission.
4. Raw form values are collected:

  ```js
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());
  ```

5. Data format change happens in frontend before API call:
  - `studentName`: string -> `payload.studentName.trim()`
  - `courseName`: string -> `payload.courseName.trim()`
  - `rating`: HTML `<select>` string -> `Number(payload.rating)` (number conversion)
  - `comments`: string -> `payload.comments.trim()`

6. Frontend sends JSON request:

  ```http
  POST /feedback
  Content-Type: application/json
  ```

  Request body sent by frontend:

  ```json
  {
    "studentName": "trimmed string",
    "courseName": "trimmed string",
    "rating": 4,
    "comments": "trimmed string"
  }
  ```

7. Backend in `server.js` receives the request through `app.post('/feedback', ...)`.
8. `express.json()` middleware converts incoming JSON bytes -> JavaScript object (`req.body`).
9. Route handler extracts fields:

  ```js
  const { studentName, courseName, rating, comments } = req.body;
  ```

10. Database updation starts with:

   ```js
   const feedback = await Feedback.create({ studentName, courseName, rating, comments });
   ```

11. In `models/Feedback.js`, Mongoose schema validation runs:
   - required checks for `studentName`, `courseName`, `rating`
   - `rating` range check (`1 <= rating <= 5`)
   - schema-level `trim` on string fields
12. If valid, MongoDB document is inserted into the feedback collection.
13. MongoDB/Mongoose adds `_id`, `createdAt`, `updatedAt`.
14. Backend returns `201` with saved document JSON.
15. Frontend handles success:
   - `form.reset()` clears form
   - success message shown
   - `loadFeedback()` is called to refresh from DB

### B. Feedback List Refresh Flow (Read After Write)

1. `loadFeedback()` sends `GET /feedback`.
2. Backend executes `Feedback.find().sort({ createdAt: -1 })`.
3. Response JSON array is sent to frontend.
4. `renderFeedback(items)` maps DB fields to UI:
  - `item.studentName` -> card title
  - `item.courseName` -> course text
  - `item.rating` -> `Rating x/5`
  - `item.comments` -> comments section
  - `item.createdAt` -> locale-formatted date
5. UI now reflects latest database state.

### C. Delete Button Flow (DB Updation by Deletion)

1. User clicks **Delete** on a feedback card.
2. `public/app.js` captures click and confirms with `window.confirm(...)`.
3. Frontend sends:

  ```http
  DELETE /feedback/:id
  ```

4. Backend validates `:id` using `mongoose.Types.ObjectId.isValid(id)`.
5. Backend performs DB delete:

  ```js
  const deleted = await Feedback.findByIdAndDelete(id);
  ```

6. Backend returns:
  - `400` for invalid id
  - `404` if record not found
  - `200` with success message if deleted
7. Frontend calls `loadFeedback()` again so UI reflects updated DB records.

### D. End-to-End Data Shape Evolution (Submit Path)

1. HTML form inputs -> string values from browser controls.
2. `FormData` -> key/value iterator.
3. `Object.fromEntries(...)` -> plain JS object (`payload`).
4. Frontend normalization -> trimmed strings + numeric rating.
5. `JSON.stringify(...)` -> JSON text over HTTP.
6. `express.json()` -> JS object in `req.body`.
7. Mongoose model object -> validated MongoDB document.
8. MongoDB persisted record -> response JSON -> UI render.

## 10. Backend Flow

### Request Processing Sequence

1. Express receives the HTTP request.
2. JSON body parsing is handled by `express.json()`.
3. The route handler validates and processes the request.
4. Mongoose performs schema validation and database operations.
5. MongoDB stores or retrieves the data.
6. The server responds with JSON.

### Startup Flow

1. Environment variables are loaded using `dotenv`.
2. The app connects to MongoDB using `mongoose.connect()`.
3. Indexes are synchronized through `Feedback.syncIndexes()`.
4. The Express server starts listening on the configured port.

## 11. Three-Tier Architecture Explanation

### Frontend Layer
Provides the user interface where students submit feedback and view feedback entries.

### Backend Layer
Acts as the middle layer that receives requests, validates data, and talks to MongoDB.

### Database Layer
Stores persistent feedback records in MongoDB.

This separation improves maintainability, modularity, and scalability.

## 12. Environment Configuration

The project uses environment variables defined in `.env`.

### Variables

- `MONGO_URI` - MongoDB connection string
- `DB_NAME` - Database name
- `PORT` - Port used by the server

### Example

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.kgl8cjy.mongodb.net/
DB_NAME=student_feedback_system
PORT=3000
```

## 13. Setup Instructions

### Prerequisites

- Node.js installed
- npm installed
- MongoDB Atlas account or local MongoDB instance

### Installation

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root.
3. Copy values from `.env.example` into `.env`.
4. Update `MONGO_URI` with a valid MongoDB connection string.
5. Start the application:

   ```bash
   npm start
   ```

6. Open the browser at the running local port, usually `http://localhost:3000`.

## 14. UI Design Notes

The frontend uses a clean responsive layout with:

- a hero section for context,
- a form panel for submission,
- a feedback list panel for records,
- cards for each feedback entry,
- delete controls for management.

The UI is fully responsive and adjusts for smaller screens.

## 15. Validation and Error Handling

### Backend Validation

- Missing required fields return validation errors from Mongoose
- Ratings outside the 1 to 5 range are rejected
- Invalid delete IDs are rejected with a `400` response
- Missing feedback records return a `404` response

### Frontend Handling

- Form submission errors are shown in the UI message area
- Fetch errors are displayed in the feedback section
- Delete confirmation prevents accidental removals

## 16. Notes on MongoDB Integration

MongoDB is used to persist feedback data so records remain available after the server restarts.

The application demonstrates the main database operations required in a CRUD system:

- Create feedback with `POST /feedback`
- Read feedback with `GET /feedback`
- Delete feedback with `DELETE /feedback/:id`

## 17. Summary

This project is a complete example of a three-tier student feedback application built with a modern JavaScript stack. It shows how the frontend, backend, and database work together to collect and manage course feedback in a clean and maintainable structure.
