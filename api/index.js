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
    'http://localhost:3000/',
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
  // Allow proxy file download without authentication
  if (req.path === '/api/v1/backblaze/proxy-download') {
    return next();
  }
  // Allow DOCX conversion without authentication
  if (req.path === '/api/v1/backblaze/convert-docx') {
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
app.use('/api/v1/backblaze', backblazeRoutes);

// Proxy file download endpoint (no authentication required)
app.get('/api/v1/backblaze/proxy-download', async (req, res) => {
  try {
    const { fileId, originalFileName } = req.query;
    
    if (!fileId || !originalFileName) {
      return res.status(400).json({
        success: false,
        message: 'File ID and original file name are required'
      });
    }

    // Import the function dynamically to avoid circular dependencies
    const { getFileStream } = await import('../utils/backblaze.js');
    const fileData = await getFileStream(fileId, originalFileName);
    
    if (!fileData.success) {
      return res.status(404).json({
        success: false,
        message: fileData.message || 'File not found'
      });
    }

    // Set appropriate headers
    res.setHeader('Content-Type', fileData.contentType);
    res.setHeader('Content-Length', fileData.contentLength);
    res.setHeader('Content-Disposition', `inline; filename="${originalFileName}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Stream the file
    fileData.stream.pipe(res);

  } catch (error) {
    console.error('Proxy file download error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Convert DOCX file to HTML endpoint (no authentication required)
app.get('/api/v1/backblaze/convert-docx', async (req, res) => {
  try {
    const { fileId, originalFileName } = req.query;
    
    if (!fileId || !originalFileName) {
      return res.status(400).json({
        success: false,
        message: 'File ID and original file name are required'
      });
    }

    // Import the function dynamically to avoid circular dependencies
    const { getFileStream } = await import('../utils/backblaze.js');
    const fileData = await getFileStream(fileId, originalFileName);
    
    if (!fileData.success) {
      return res.status(404).json({
        success: false,
        message: fileData.message || 'File not found'
      });
    }

    // Check if it's a DOCX file
    if (!fileData.contentType.includes('docx') && !originalFileName.toLowerCase().endsWith('.docx')) {
      return res.status(400).json({
        success: false,
        message: 'File is not a DOCX file'
      });
    }

    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of fileData.stream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    // Convert DOCX to HTML using mammoth
    const mammoth = await import('mammoth');
    const result = await mammoth.default.convertToHtml({ buffer });

    // Set appropriate headers
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    res.json({
      success: true,
      data: {
        html: result.value,
        messages: result.messages,
        originalFileName: originalFileName,
        fileId: fileId
      }
    });

  } catch (error) {
    console.error('DOCX conversion error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to convert DOCX file',
      error: error.message
    });
  }
});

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

// Redirect content update routes for frontend compatibility
app.use('/api/:contentId', (req, res, next) => {
  const contentId = req.params.contentId;
  if (req.method === 'PUT') {
    // Check if it's multipart or JSON request
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      req.url = `/v1/content/${contentId}`; // Multipart route
    } else {
      req.url = `/v1/content/${contentId}/json`; // JSON route
    }
    return next();
  }
  next();
}, contentRoutes);

// Universal content route handler (handles spaces and different formats)
app.use('/api/v1/content*', (req, res, next) => {
  // Debug: Log the incoming URL
  console.log('Incoming URL:', req.url);
  console.log('Method:', req.method);
  console.log('Content-Type:', req.headers['content-type']);
  
  // Extract contentId from URL (handle spaces and different formats)
  const urlParts = req.url.split('/');
  const contentId = urlParts[urlParts.length - 1];
  
  console.log('Extracted contentId:', contentId);
  
  if (req.method === 'PUT' && contentId) {
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      req.url = `/v1/content/${contentId}`; // Multipart route
      console.log('Redirecting to multipart route:', req.url);
    } else {
      req.url = `/v1/content/${contentId}/json`; // JSON route
      console.log('Redirecting to JSON route:', req.url);
    }
    return next();
  }
  next();
}, contentRoutes);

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