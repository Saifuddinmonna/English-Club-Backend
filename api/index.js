import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';

// Import database connection
import { connectDB } from '../config/database.js';

// Import routes
import userRoutes from '../routes/userRoutes.js';
import commentRoutes from '../routes/commentRoutes.js';
import courseRoutes from '../routes/courseRoutes.js';
import uploadRoutes from '../routes/uploadRoutes.js';
import contentRoutes from '../routes/contentRoutes.js';
import successStoryRoutes from '../routes/successStoryRoutes.js';
import studentProfileRoutes from '../routes/studentProfileRoutes.js';
import teacherProfileRoutes from '../routes/teacherProfileRoutes.js';
import guardianProfileRoutes from '../routes/guardianProfileRoutes.js';
import quizRoutes from '../routes/quizRoutes.js';
import submissionRoutes from '../routes/submissionRoutes.js';
import categoryRoutes from '../routes/categoryRoutes.js';
import fileAccessRoutes from '../routes/fileAccessRoutes.js';

// Import verifyFirebaseToken
import { verifyFirebaseToken } from '../middlewares/firebaseAuth.js';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);

// Middleware
app.use(helmet());
// Allow only localhost origins for CORS in development
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
  ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to English Club API',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
    endpoints: {
      users: '/api/users',
      comments: '/api/comments',
      health: '/health'
    }
  });
  console.log('User API endpoint: /api/users');
  console.log('Comment API endpoint: /api/comments');
  console.log('Course API endpoint: /api/courses');
  res.send('Hello from English Club Server!');
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Public course endpoints
app.get('/api/courses', courseRoutes);
app.get('/api/courses/:courseId', courseRoutes);

// Apply authentication middleware globally to all other API routes
app.use((req, res, next) => {
  // Allow public GET for /api/courses and /api/courses/:courseId
  if (
    (req.method === 'GET' && req.path === '/api/courses') ||
    (req.method === 'GET' && req.path.match(/^\/api\/courses\//))
  ) {
    return next();
  }
  // Allow public root and health
  if (req.path === '/' || req.path === '/health') {
    return next();
  }
  return verifyFirebaseToken(req, res, next);
});

// API Routes (protected)
app.use('/api/users', userRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/v1/uploads', uploadRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/stories', successStoryRoutes);
app.use('/api/v1/student-profiles', studentProfileRoutes);
app.use('/api/v1/teacher-profiles', teacherProfileRoutes);
app.use('/api/v1/guardian-profiles', guardianProfileRoutes);
app.use('/api/v1/quizzes', quizRoutes);
app.use('/api/v1/submissions', submissionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/v1/files', fileAccessRoutes);

// Redirect /api/upload-image to /api/v1/uploads/image for frontend compatibility
app.use('/api/upload-image', (req, res, next) => {
  req.url = '/api/v1/uploads/image';
  next();
}, uploadRoutes);

// Redirect /api/upload to /api/v1/uploads/unified for unified upload
app.use('/api/upload', (req, res, next) => {
  req.url = '/api/v1/uploads/unified';
  next();
}, uploadRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  // console.log(`🌐 Health check: http://localhost:${PORT}/health`);
  // console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
  // console.log(`👥 Users API: http://localhost:${PORT}/api/users`);
  // console.log(`💬 Comments API: http://localhost:${PORT}/api/comments`);
  // console.log(`🎓 Courses API: http://localhost:${PORT}/api/courses`);
  // console.log('Content API endpoint: /api/v1/content');
  // console.log('SuccessStory API endpoint: /api/v1/stories');
  // console.log('StudentProfile API endpoint: /api/v1/student-profiles');
  // console.log('TeacherProfile API endpoint: /api/v1/teacher-profiles');
  // console.log('GuardianProfile API endpoint: /api/v1/guardian-profiles');
  // console.log('Quiz API endpoint: /api/v1/quizzes');
  console.log('Submission API endpoint: /api/v1/submissions');
});

export default app; 