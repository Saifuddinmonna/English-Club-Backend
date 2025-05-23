const path = require('path');
const fs = require('fs');
const { AppError } = require('../utils/errorHandler');

// Upload HTML file
exports.uploadHtmlFile = async (req, res, next) => {
  try {
    if (!req.files || !req.files.file) {
      return next(new AppError('Please upload an HTML file', 400));
    }

    const file = req.files.file;

    // Check if file is HTML
    if (!file.mimetype.includes('text/html')) {
      return next(new AppError('Only HTML files are allowed!', 400));
    }

    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      return next(new AppError('File size should not exceed 5MB', 400));
    }

    const uploadDir = path.join(process.cwd(), 'uploads', 'html');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Check if file already exists
    const filePath = path.join(uploadDir, file.name);
    let filename = file.name;
    
    if (fs.existsSync(filePath)) {
      // If file exists, add timestamp to make it unique
      const timestamp = Date.now();
      const ext = path.extname(file.name);
      const name = path.parse(file.name).name;
      filename = `${name}-${timestamp}${ext}`;
    }

    // Move file to upload directory
    await file.mv(path.join(uploadDir, filename));

    // Store file metadata
    storeFileMetadata(filename, file.name, req.user.id);

    res.status(200).json({
      status: 'success',
      message: 'File uploaded successfully',
      data: {
        filename,
        originalName: file.name,
        path: `/uploads/html/${filename}`,
        size: file.size,
        uploadDate: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error in uploadHtmlFile:', error);
    next(error);
  }
};

// Store file metadata
const storeFileMetadata = (filename, originalName, userId) => {
  const metadataPath = path.join(process.cwd(), 'uploads', 'html', 'metadata.json');
  let metadata = [];
  
  if (fs.existsSync(metadataPath)) {
    try {
      metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    } catch (error) {
      console.error('Error reading metadata file:', error);
      metadata = [];
    }
  }
  
  metadata.push({
    filename,
    originalName,
    uploadedBy: userId,
    uploadDate: new Date().toISOString(),
    path: `/uploads/html/${filename}`
  });
  
  try {
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
  } catch (error) {
    console.error('Error writing metadata file:', error);
  }
};

// Get HTML file
exports.getHtmlFile = async (req, res, next) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(process.cwd(), 'uploads', 'html', filename);

    if (!fs.existsSync(filePath)) {
      return next(new AppError('File not found', 404));
    }

    // Read file content
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    res.status(200).json({
      status: 'success',
      data: {
        filename,
        content: fileContent,
        path: `/uploads/html/${filename}`
      }
    });
  } catch (error) {
    console.error('Error in getHtmlFile:', error);
    next(error);
  }
};

// Get all HTML files
exports.getAllHtmlFiles = async (req, res, next) => {
  try {
    const uploadDir = path.join(process.cwd(), 'uploads', 'html');
    const metadataPath = path.join(uploadDir, 'metadata.json');
    
    if (!fs.existsSync(uploadDir)) {
      return res.status(200).json({
        status: 'success',
        data: []
      });
    }

    let files = [];
    if (fs.existsSync(metadataPath)) {
      try {
        files = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
      } catch (error) {
        console.error('Error reading metadata file:', error);
        files = [];
      }
    } else {
      files = fs.readdirSync(uploadDir)
        .filter(file => file.endsWith('.html'))
        .map(file => ({
          filename: file,
          originalName: file,
          path: `/uploads/html/${file}`,
          uploadDate: fs.statSync(path.join(uploadDir, file)).mtime.toISOString()
        }));
    }

    res.status(200).json({
      status: 'success',
      data: files
    });
  } catch (error) {
    console.error('Error in getAllHtmlFiles:', error);
    next(error);
  }
};

// Delete HTML file
exports.deleteHtmlFile = async (req, res, next) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(process.cwd(), 'uploads', 'html', filename);
    const metadataPath = path.join(process.cwd(), 'uploads', 'html', 'metadata.json');

    if (!fs.existsSync(filePath)) {
      return next(new AppError('File not found', 404));
    }

    // Delete the file
    fs.unlinkSync(filePath);

    // Update metadata
    if (fs.existsSync(metadataPath)) {
      try {
        let metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
        metadata = metadata.filter(file => file.filename !== filename);
        fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
      } catch (error) {
        console.error('Error updating metadata file:', error);
      }
    }

    res.status(200).json({
      status: 'success',
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteHtmlFile:', error);
    next(error);
  }
}; 