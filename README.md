# English Club Backend

This is the backend server for the English Club application, providing APIs for managing exams and user authentication.

## Features

- User authentication and authorization
- Exam management (CRUD operations)
- Admin-specific routes for exam management
- MongoDB database integration
- JWT-based authentication

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```

## Running the Application

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Exams
- GET `/api/exams` - Get all active exams
- GET `/api/exams/:id` - Get a specific exam

### Admin Routes
- POST `/api/admin/exams` - Create a new exam
- PUT `/api/admin/exams/:id` - Update an exam
- DELETE `/api/admin/exams/:id` - Delete an exam
- GET `/api/admin/exams` - Get all exams (including inactive)

## Project Structure

```
├── package-lock.json
├── README.md
└── src/
    ├── index.js
    ├── models/
    │   └── Exam.js
    ├── routes/
    │   ├── exams.js
    │   └── admin/
    │       └── exams.js
    └── middleware/
        └── auth.js
``` 