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
import backblazeRoutes from '../routes/backblazeRoutes.js';

// Import verifyFirebaseToken
import { verifyFirebaseToken, verifyFirebaseTokenOnly } from '../middlewares/firebaseAuth.js';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);

// Middleware
app.use(helmet());
// CORS: localhost for development + any origins listed in CLIENT_URLS (comma separated) for production
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_URLS || '').split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean)
];
app.use(cors({
  origin: (origin, callback) => {
    // allow non-browser tools (curl/Postman) which send no Origin header
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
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
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Make sure DB is connected before handling API requests (needed for serverless cold starts)
app.use(async (req, res, next) => {
  await connectDB();
  next();
});

// Legacy URL compatibility: rewrite old frontend URLs to the real routes BEFORE routing
app.use((req, res, next) => {
  // /api/upload-image -> /api/v1/uploads/image
  if (req.path === '/api/upload-image') req.url = '/api/v1/uploads/image';
  // /api/upload -> /api/v1/uploads/unified
  else if (req.path === '/api/upload') req.url = '/api/v1/uploads/unified';
  // PUT /api/:contentId  or  PUT /api/v1/content/:contentId -> multipart or JSON content update
  else if (req.method === 'PUT') {
    const m = req.path.match(/^\/api\/(?:v1\/content\/)?([0-9a-fA-F]{24})\/?$/);
    if (m) {
      const isMultipart = (req.headers['content-type'] || '').includes('multipart/form-data');
      req.url = `/api/v1/content/${m[1]}${isMultipart ? '' : '/json'}`;
    }
  }
  next();
});

// Global authentication (public routes are whitelisted here)
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') return next();

  // Public: root + health
  if (req.path === '/' || req.path === '/health') return next();

  // Public: list courses and course details (but NOT /api/courses/my/courses)
  if (req.method === 'GET' && (req.path === '/api/courses' || /^\/api\/courses\/(?!my\/)[^/]+\/?$/.test(req.path))) {
    return next();
  }

  // Public: backblaze proxy download + docx conversion
  if (req.method === 'GET' && ['/api/v1/backblaze/proxy-download', '/api/v1/backblaze/convert-docx'].includes(req.path)) {
    return next();
  }

  // Public: content list / details
  if (req.method === 'GET' && /^\/api\/v1\/content(\/[^/]+)?\/?$/.test(req.path)) return next();

  // Signup: only a valid Firebase token is needed (user not in DB yet)
  if (req.method === 'POST' && /^\/api\/users\/?$/.test(req.path)) {
    return verifyFirebaseTokenOnly(req, res, next);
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
app.use('/api/v1/backblaze', backblazeRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  if (err && typeof err.message === 'string' && err.message.startsWith('CORS blocked')) {
    return res.status(403).json({ success: false, error: err.message });
  }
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

// Start server only when running locally (Vercel runs the exported app as a serverless function)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

export default app;
