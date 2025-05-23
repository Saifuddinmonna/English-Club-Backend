const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  uploadHtmlFile,
  getHtmlFile,
  getAllHtmlFiles,
  deleteHtmlFile
} = require('../controllers/fileController');

// File routes
router.post('/html', auth, roleCheck('teacher', 'admin'), uploadHtmlFile);
router.get('/html', auth, getAllHtmlFiles);
router.get('/html/:filename', auth, getHtmlFile);
router.delete('/html/:filename', auth, roleCheck('teacher', 'admin'), deleteHtmlFile);

module.exports = router; 