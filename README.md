# English Club Backend API

A Node.js server built with ES6 modules, Express, MongoDB, and Mongoose for the English Club application, ready for deployment on Vercel.

## Features

- ✅ ES6 Module Support
- ✅ Express.js Server
- ✅ MongoDB with Mongoose ODM
- ✅ CORS Enabled
- ✅ Security Headers (Helmet)
- ✅ Request Logging (Morgan)
- ✅ Environment Variables Support
- ✅ Error Handling
- ✅ Health Check Endpoint
- ✅ Vercel Serverless Ready
- ✅ User Management API
- ✅ Lesson Management API

## Project Structure

```
my-vercel-api/
├── api/
│   └── index.js          # Main API file (Vercel serverless function)
├── vercel.json           # Vercel configuration
├── package.json          # Dependencies and scripts
├── env.example           # Environment variables example
└── README.md             # This file
```

## Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn
- MongoDB (local or MongoDB Atlas)

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd English-Club-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Configure MongoDB:
   - For local MongoDB: Make sure MongoDB is running locally
   - For MongoDB Atlas: Update `MONGODB_URI` in your `.env` file

5. Start the development server:
```bash
npm run dev
```

## Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon
- `npm run build` - Build the project (no build step required for this setup)

## API Endpoints

### Base URL
- **GET** `/` - Welcome message and server info
- **GET** `/health` - Health check endpoint

### User Management
- **GET** `/api/users` - Get all users
- **POST** `/api/users` - Create a new user
- **GET** `/api/users/:id` - Get user by ID

### Lesson Management
- **GET** `/api/lessons` - Get all lessons (with optional level filter)
- **POST** `/api/lessons` - Create a new lesson
- **GET** `/api/lessons/:id` - Get lesson by ID

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/english-club
```

For MongoDB Atlas:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/english-club
```

## Database Models

### User Schema
```javascript
{
  name: String (required),
  email: String (required, unique),
  level: String (enum: ['Beginner', 'Intermediate', 'Advanced']),
  createdAt: Date
}
```

### Lesson Schema
```javascript
{
  title: String (required),
  description: String (required),
  level: String (required, enum: ['Beginner', 'Intermediate', 'Advanced']),
  duration: Number (required, in minutes),
  content: String (required),
  createdAt: Date
}
```

## Local Development

The server will run on `http://localhost:3000` by default.

### Testing the API

You can test the endpoints using curl or any API client:

```bash
# Test the welcome endpoint
curl http://localhost:3000/

# Test the health check
curl http://localhost:3000/health

# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "level": "Beginner"}'

# Get all users
curl http://localhost:3000/api/users

# Create a lesson
curl -X POST http://localhost:3000/api/lessons \
  -H "Content-Type: application/json" \
  -d '{"title": "Basic Grammar", "description": "Learn basic English grammar", "level": "Beginner", "duration": 30, "content": "Lesson content here..."}'

# Get all lessons
curl http://localhost:3000/api/lessons

# Get lessons by level
curl http://localhost:3000/api/lessons?level=Beginner
```

## Deployment to Vercel

### Method 1: Using Vercel CLI

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

### Method 2: Using GitHub Integration

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `MONGODB_URI`: Your MongoDB connection string
   - `NODE_ENV`: production
4. Vercel will automatically deploy on every push

### Method 3: Manual Upload

1. Go to [vercel.com](https://vercel.com)
2. Create a new project
3. Upload your code or connect your repository
4. Add environment variables in the dashboard

## MongoDB Setup

### Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/english-club`

### MongoDB Atlas (Recommended for Production)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Add it to your environment variables

## Adding New Routes

To add new API routes, edit the `api/index.js` file and add your routes before the error handling middleware:

```javascript
// Example: Add a new route
app.get('/api/courses', async (req, res) => {
  try {
    // Your logic here
    res.json({
      success: true,
      data: []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch courses',
      message: error.message
    });
  }
});
```

## Security Features

- **Helmet**: Adds various HTTP headers for security
- **CORS**: Enables Cross-Origin Resource Sharing
- **Morgan**: HTTP request logger for debugging
- **Environment Variables**: Secure configuration management
- **MongoDB**: Secure database operations with Mongoose

## Support

If you encounter any issues, please check:

1. Node.js version (should be 18.0.0+)
2. All dependencies are installed
3. Environment variables are properly set
4. MongoDB connection is working
5. Port 3000 is not already in use

## License

MIT License 