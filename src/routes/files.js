const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const fileUpload = require('express-fileupload');
const {
  uploadHtmlFile,
  getHtmlFile,
  getAllHtmlFiles,
  deleteHtmlFile
} = require('../controllers/fileController');

// Configure fileUpload middleware
router.use(fileUpload({
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  abortOnLimit: true,
  responseOnLimit: 'File size limit has been reached'
}));

// File routes
router.post('/html', auth, roleCheck('teacher', 'admin'), uploadHtmlFile);
router.get('/html', auth, getAllHtmlFiles);
router.get('/html/:filename', auth, getHtmlFile);
router.delete('/html/:filename', auth, roleCheck('teacher', 'admin'), deleteHtmlFile);

module.exports = router; 