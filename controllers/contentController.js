import Content from '../models/Content.js';
import { cloudinary } from '../config/cloudinary.js';
import { uploadFileToB2, deleteFileFromB2, getFileByFileIdAndName, getDirectFileAccess } from '../utils/backblaze.js';
import mongoose from 'mongoose';

// Helper function to generate file access URLs for content
const generateFileAccessUrls = async (content) => {
  const fileFields = ['pdfFiles', 'docFiles', 'htmlFiles'];
  
  for (const field of fileFields) {
    if (content[field] && content[field].length > 0) {
      for (const file of content[field]) {
        if (file.fileId && file.title) {
          try {
            // Always generate proxy URL first (most reliable)
            const proxyUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/v1/backblaze/proxy-download?fileId=${file.fileId}&originalFileName=${encodeURIComponent(file.title)}`;
            
            file.downloadUrl = proxyUrl;
            file.proxyUrl = proxyUrl; // Add proxy URL for frontend
            file.accessExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
            file.originalFileName = file.title;
            
            console.log(`✅ [Content] Generated proxy URL for ${file.title}: ${proxyUrl}`);
            
            // Also try to generate Backblaze URL as fallback (but don't fail if it doesn't work)
            try {
              if (process.env.B2_KEY_ID && process.env.B2_APP_KEY) {
                const fileAccess = await getDirectFileAccess(file.fileId, file.title, 3600);
                if (fileAccess.success) {
                  file.backblazeUrl = fileAccess.downloadUrl;
                  console.log(`✅ [Content] Generated Backblaze URL for ${file.title}`);
                }
              }
            } catch (backblazeError) {
              console.log(`⚠️ [Content] Backblaze URL generation failed for ${file.title} (using proxy only):`, backblazeError.message);
            }
            
          } catch (error) {
            console.error(`❌ [Content] Error generating proxy URL for file ${file.fileId}:`, error);
            
            // Even if proxy URL generation fails, set basic properties
            file.originalFileName = file.title;
            file.accessExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
            console.log(`⚠️ [Content] Using fallback for ${file.title}`);
          }
        }
      }
    }
  }
  
  return content;
};

// Helper function to upload file to Backblaze and return file info
const uploadFileToBackblaze = async (file, folder) => {
  try {
    const fileInfo = await uploadFileToB2(file, folder);
    return {
      url: fileInfo.url,
      title: fileInfo.title,
      key: fileInfo.key,
      fileId: fileInfo.fileId,           // Backblaze File ID for private access
      fileName: fileInfo.fileName,       // Backblaze file name
      contentLength: fileInfo.contentLength,
      contentType: fileInfo.contentType,
      uploadTimestamp: fileInfo.uploadTimestamp
    };
  } catch (error) {
    console.error('Error uploading file to Backblaze:', error);
    throw error;
  }
};

// Create new content (text + files)
export const createContent = async (req, res) => {
  try {
    const { title, contentBody, parent, ...rest } = req.body;
    const contentData = { title, contentBody, ...rest, author: req.user._id };

    // Only set parent if it's a non-empty value
    if (parent && parent !== "") {
      contentData.parent = parent;
    }

    // Handle images (Cloudinary)
    if (req.files && req.files.images) {
      contentData.images = [];
      for (const file of req.files.images) {
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream({ resource_type: 'image' }, (err, result) => {
            if (err) reject(err);
            else resolve(result);
          });
          stream.end(file.buffer);
        });
        contentData.images.push({
          url: result.secure_url,
          public_id: result.public_id,
          altText: file.originalname,
        });
      }
    }

    // Handle PDF, DOCX, HTML files (Backblaze B2)
    const fileTypes = [
      { field: 'pdfFiles', folder: 'pdfs' },
      { field: 'docFiles', folder: 'docs' },
      { field: 'htmlFiles', folder: 'htmls' },
    ];
    
    for (const { field, folder } of fileTypes) {
      if (req.files && req.files[field]) {
        contentData[field] = [];
        for (const file of req.files[field]) {
          try {
            const fileInfo = await uploadFileToBackblaze(file, folder);
            contentData[field].push(fileInfo);
            console.log(`✅ File uploaded to Backblaze: ${fileInfo.title} (ID: ${fileInfo.fileId})`);
          } catch (error) {
            console.error(`❌ Failed to upload file ${file.originalname}:`, error);
            // Continue with other files even if one fails
          }
        }
      }
    }

    const content = new Content(contentData);
    await content.save();
    
    // Generate access URLs for the created content
    const contentWithUrls = await generateFileAccessUrls(content);
    
    console.log('✅ Content created successfully:', content._id);
    res.status(201).json({
      success: true,
      message: 'Content created successfully',
      data: contentWithUrls
    });
  } catch (err) {
    console.error('❌ Error creating content:', err.message, err.stack);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Get all public contents
export const getAllContents = async (req, res) => {
  try {
    const contents = await Content.find({ visibility: 'public' }).populate('author categories');
    
    // Generate file access URLs for all contents
    const contentsWithUrls = await Promise.all(
      contents.map(async (content) => {
        return await generateFileAccessUrls(content);
      })
    );
    
    console.log('✅ Fetched all public contents. Count:', contentsWithUrls.length);
    res.json({
      success: true,
      count: contentsWithUrls.length,
      data: contentsWithUrls
    });
  } catch (err) {
    console.error('❌ Error fetching all contents:', err.message, err.stack);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Get content by slug
export const getContentBySlug = async (req, res) => {
  try {
    console.log('Fetching content by slug:', req.params.slug);
    const content = await Content.findOne({ slug: req.params.slug }).populate('author categories');
    if (!content) {
      console.warn('Content not found for slug:', req.params.slug);
      return res.status(404).json({ error: 'Content not found' });
    }
    
    // Generate file access URLs for private bucket files
    const contentWithFileUrls = await generateFileAccessUrls(content);
    
    console.log('✅ Content found for slug:', req.params.slug);
    res.json({
      success: true,
      data: contentWithFileUrls
    });
  } catch (err) {
    console.error('❌ Error fetching content by slug:', req.params.slug, err.message, err.stack);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Get content by ID
export const getContentById = async (req, res) => {
  try {
    console.log('Fetching content by ID:', req.params.id);
    const content = await Content.findById(req.params.id).populate('author categories');
    if (!content) {
      console.warn('Content not found for ID:', req.params.id);
      return res.status(404).json({ error: 'Content not found' });
    }
    
    // Generate file access URLs for private bucket files
    const contentWithFileUrls = await generateFileAccessUrls(content);
    
    console.log('Content found for ID:', req.params.id);
    res.json(contentWithFileUrls);
  } catch (err) {
    console.error('Error fetching content by ID:', req.params.id, err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
};

// Update content text (no files)
export const updateContentText = async (req, res) => {
  
  try {
    console.log('[updateContentText] [controllers/contentController.js:109] Called with params:', req.params, 'body:', req.body);
    const { contentId } = req.params;
    const updateFields = req.body;
    const content = await Content.findByIdAndUpdate(contentId, updateFields, { new: true });
    if (!content) {
      console.warn('[updateContentText] [controllers/contentController.js:114] Content not found for update:', contentId);
      return res.status(404).json({ error: 'Content not found' });
    }
    console.log('[updateContentText] [controllers/contentController.js:117] Content updated successfully:', contentId, 'Updated fields:', updateFields);
    res.json(content);
  } catch (err) {
    console.error('[updateContentText] [controllers/contentController.js:120] Error updating content:', err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
};

export const updateContentTextMultipart = async (req, res) => {
  try {
    const { contentId } = req.params;
    const content = await Content.findById(contentId);
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // 1. Update text fields
    const fields = [
      'title', 'type', 'contentBody', 'parent', 'accessLevel', 'author',
      'tags', 'categories', 'visibility', 'isDownloadable', 'isCopyable'
    ];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'categories' || field === 'tags') {
          content[field] = Array.isArray(req.body[field])
            ? req.body[field]
            : [req.body[field]].filter(Boolean);
        } else if (field === 'parent') {
          // Convert 'null' (string) or '' (empty string) to null
          if (req.body[field] === 'null' || req.body[field] === '') {
            content[field] = null;
          } else {
            content[field] = req.body[field];
          }
        } else {
          content[field] = req.body[field];
        }
      }
    });

    // 2. Handle existing files (keep only those IDs)
    const keepIds = (key) => {
      const ids = req.body[key];
      if (!ids) return [];
      return Array.isArray(ids) ? ids : [ids];
    };
    if (req.body.existingImages) {
      content.images = content.images.filter(img => keepIds('existingImages').includes(img._id.toString()));
    }
    if (req.body.existingPdfFiles) {
      content.pdfFiles = content.pdfFiles.filter(pdf => keepIds('existingPdfFiles').includes(pdf._id.toString()));
    }
    if (req.body.existingDocFiles) {
      content.docFiles = content.docFiles.filter(doc => keepIds('existingDocFiles').includes(doc._id.toString()));
    }
    if (req.body.existingHtmlFiles) {
      content.htmlFiles = content.htmlFiles.filter(html => keepIds('existingHtmlFiles').includes(html._id.toString()));
    }

    // 3. Remove files from storage if their IDs are in removed* arrays
    const removeIds = (key) => {
      const ids = req.body[key];
      if (!ids) return [];
      return Array.isArray(ids) ? ids : [ids];
    };
    // Remove images from Cloudinary
    if (req.body.removedImages) {
      for (const id of removeIds('removedImages')) {
        const img = content.images.id(id);
        if (img && img.public_id) {
          try { await cloudinary.uploader.destroy(img.public_id); } catch (e) { console.error('Cloudinary delete error:', e); }
        }
      }
      // Remove from content.images array
      content.images = content.images.filter(img => !removeIds('removedImages').includes(img._id.toString()));
    }
    // Remove pdfFiles from Backblaze
    if (req.body.removedPdfFiles) {
      for (const id of removeIds('removedPdfFiles')) {
        const pdf = content.pdfFiles.id(id);
        if (pdf && pdf.key) {
          try { await deleteFileFromB2(pdf.key); } catch (e) { console.error('Backblaze delete error (pdf):', e); }
        }
      }
      content.pdfFiles = content.pdfFiles.filter(pdf => !removeIds('removedPdfFiles').includes(pdf._id.toString()));
    }
    // Remove docFiles from Backblaze
    if (req.body.removedDocFiles) {
      for (const id of removeIds('removedDocFiles')) {
        const doc = content.docFiles.id(id);
        if (doc && doc.key) {
          try { await deleteFileFromB2(doc.key); } catch (e) { console.error('Backblaze delete error (doc):', e); }
        }
      }
      content.docFiles = content.docFiles.filter(doc => !removeIds('removedDocFiles').includes(doc._id.toString()));
    }
    // Remove htmlFiles from Backblaze
    if (req.body.removedHtmlFiles) {
      for (const id of removeIds('removedHtmlFiles')) {
        const html = content.htmlFiles.id(id);
        if (html && html.key) {
          try { await deleteFileFromB2(html.key); } catch (e) { console.error('Backblaze delete error (html):', e); }
        }
      }
      content.htmlFiles = content.htmlFiles.filter(html => !removeIds('removedHtmlFiles').includes(html._id.toString()));
    }

    // 4. Add new files
    // Images (Cloudinary)
    if (req.files && req.files.images) {
      for (const file of req.files.images) {
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream({ resource_type: 'image' }, (err, result) => {
            if (err) reject(err);
            else resolve(result);
          });
          stream.end(file.buffer);
        });
        content.images.push({
          url: result.secure_url,
          public_id: result.public_id,
          altText: file.originalname,
        });
      }
    }
    // PDF, DOC, HTML (Backblaze)
    const fileTypes = [
      { field: 'pdfFiles', folder: 'pdfs' },
      { field: 'docFiles', folder: 'docs' },
      { field: 'htmlFiles', folder: 'htmls' },
    ];
    for (const { field, folder } of fileTypes) {
      if (req.files && req.files[field]) {
        for (const file of req.files[field]) {
          const fileInfo = await uploadFileToB2(file, folder);
          // Save Backblaze file ID and original name for private bucket access
          content[field].push({
            ...fileInfo,
            fileId: fileInfo.fileId,           // Backblaze File ID for private access
            originalFileName: fileInfo.title,  // Original file name for frontend
            fileName: fileInfo.fileName,       // Backblaze file name
            contentLength: fileInfo.contentLength,
            contentType: fileInfo.contentType,
            uploadTimestamp: fileInfo.uploadTimestamp
          });
        }
      }
    }

    await content.save();
    res.json(content);
  } catch (err) {
    console.error('Error updating content (multipart):', err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
};

// Delete content (and all files)
export const deleteContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    const content = await Content.findById(contentId);
    if (!content) {
      console.warn('Content not found for deletion:', contentId);
      return res.status(404).json({ error: 'Content not found' });
    }

    // Delete images from Cloudinary
    if (content.images && content.images.length) {
      for (const img of content.images) {
        if (img.public_id) {
          await cloudinary.uploader.destroy(img.public_id);
        }
      }
    }
    // Delete files from Backblaze using file ID
    const fileFields = ['pdfFiles', 'docFiles', 'htmlFiles'];
    for (const field of fileFields) {
      if (content[field] && content[field].length) {
        for (const file of content[field]) {
          // Use fileId for deletion (more reliable than key)
          if (file.fileId) {
            try {
              await deleteFileFromB2(file.fileId);
            } catch (error) {
              console.error(`Error deleting file ${file.fileId}:`, error);
            }
          } else if (file.key) {
            // Fallback to key if fileId not available
            try {
              await deleteFileFromB2(file.key);
            } catch (error) {
              console.error(`Error deleting file with key ${file.key}:`, error);
            }
          }
        }
      }
    }
    await content.deleteOne();
    console.log('Content deleted successfully:', contentId);
    res.json({ message: 'Content deleted' });
  } catch (err) {
    console.error('Error deleting content:', err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
};

// Add image to content
export const addImageToContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    const content = await Content.findById(contentId);
    if (!content) {
      console.warn('Content not found for adding image:', contentId);
      return res.status(404).json({ error: 'Content not found' });
    }
    if (!req.files || !req.files.length) {
      console.warn('No image uploaded for content:', contentId);
      return res.status(400).json({ error: 'No image uploaded' });
    }
    for (const file of req.files) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({ resource_type: 'image' }, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
        stream.end(file.buffer);
      });
      content.images.push({
        url: result.secure_url,
        public_id: result.public_id,
        altText: file.originalname,
      });
    }
    await content.save();
    console.log('Image(s) added to content:', contentId);
    res.json(content);
  } catch (err) {
    console.error('Error adding image to content:', err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
};

// Delete image from content
export const deleteImageFromContent = async (req, res) => {
  try {
    const { contentId, fileId } = req.params;
    const content = await Content.findById(contentId);
    if (!content) {
      console.warn('Content not found for deleting image:', contentId);
      return res.status(404).json({ error: 'Content not found' });
    }
    const img = content.images.id(fileId);
    if (!img) {
      // fallback for any weird case
      const imgIndex = content.images.findIndex(img =>
        img._id && img._id.toString() === fileId
      );
      if (imgIndex === -1) {
        return res.status(404).json({ error: 'Image not found' });
      }
      // Cloudinary থেকে ডিলিট
      if (content.images[imgIndex].public_id) {
        await cloudinary.uploader.destroy(content.images[imgIndex].public_id);
      }
      content.images.splice(imgIndex, 1);
      await content.save();
      return res.json(content);
    }
    if (typeof img.remove !== 'function') {
      // fallback for non-hydrated subdocument
      const imgIndex = content.images.findIndex(img =>
        img._id && img._id.toString() === fileId
      );
      if (imgIndex !== -1) {
        if (content.images[imgIndex].public_id) {
          await cloudinary.uploader.destroy(content.images[imgIndex].public_id);
        }
        content.images.splice(imgIndex, 1);
        await content.save();
        return res.json(content);
      } else {
        return res.status(404).json({ error: 'Image not found' });
      }
    }
    if (img.public_id) {
      await cloudinary.uploader.destroy(img.public_id);
    }
    img.remove();
    await content.save();
    res.json(content);
  } catch (err) {
    console.error('Error deleting image from content:', err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
};

// Add file to content (PDF, DOCX, HTML)
export const addFileToContent = (field) => async (req, res) => {
  try {
    const { contentId } = req.params;
    console.log(`[addFileToContent] [controllers/contentController.js] Called for field=${field}, contentId=${contentId}`);
    
    const content = await Content.findById(contentId);
    if (!content) {
      console.warn(`[addFileToContent] [controllers/contentController.js] Content not found: contentId=${contentId}, field=${field}`);
      return res.status(404).json({ error: 'Content not found' });
    }
    
    if (!req.files || !req.files.length) {
      console.warn(`[addFileToContent] [controllers/contentController.js] No file uploaded: contentId=${contentId}, field=${field}`);
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const folder = field.replace('Files', 's'); // pdfFiles -> pdfs, docFiles -> docs, etc.
    
    for (const file of req.files) {
      try {
        const fileInfo = await uploadFileToBackblaze(file, folder);
        content[field].push(fileInfo);
        console.log(`✅ File added to content: ${fileInfo.title} (ID: ${fileInfo.fileId})`);
      } catch (error) {
        console.error(`❌ Failed to upload file ${file.originalname}:`, error);
        // Continue with other files even if one fails
      }
    }
    
    await content.save();
    
    // Generate access URLs for the updated content
    const contentWithUrls = await generateFileAccessUrls(content);
    
    console.log(`✅ All files added and content saved: contentId=${contentId}, field=${field}`);
    res.json({
      success: true,
      message: 'Files added successfully',
      data: contentWithUrls
    });
  } catch (err) {
    console.error(`❌ [addFileToContent] Error: contentId=${req.params.contentId}, field=${field}`, err.message, err.stack);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Delete file from content (PDF, DOCX, HTML)
export const deleteFileFromContent = (field) => async (req, res) => {
  try {
    const { contentId, fileId } = req.params;
    console.log(`[deleteFileFromContent] [controllers/contentController.js] Called: contentId=${contentId}, field=${field}, fileId=${fileId}`);
    const content = await Content.findById(contentId);
    if (!content) {
      console.warn(`[deleteFileFromContent] [controllers/contentController.js] Content not found: contentId=${contentId}, field=${field}, fileId=${fileId}`);
      return res.status(404).json({ error: 'Content not found' });
    }
    const fileDoc = content[field].id(fileId);
    if (!fileDoc) {
      console.warn(`[deleteFileFromContent] [controllers/contentController.js] File not found: contentId=${contentId}, field=${field}, fileId=${fileId}`);
      return res.status(404).json({ error: 'File not found' });
    }
    // Use fileId for deletion (more reliable than key)
    if (fileDoc.fileId) {
      await deleteFileFromB2(fileDoc.fileId);
      console.log(`[deleteFileFromContent] [controllers/contentController.js] Deleted file from B2: fileId=${fileDoc.fileId}`);
    } else if (fileDoc.key) {
      // Fallback to key if fileId not available
      await deleteFileFromB2(fileDoc.key);
      console.log(`[deleteFileFromContent] [controllers/contentController.js] Deleted file from B2: key=${fileDoc.key}`);
    }
    if (typeof fileDoc.remove !== 'function') {
      // fallback for non-hydrated subdocument
      const fileIndex = content[field].findIndex(f => f._id && f._id.toString() === fileId);
      if (fileIndex !== -1) {
        console.log(`[deleteFileFromContent] [controllers/contentController.js] Fallback: Splicing file from array: contentId=${contentId}, field=${field}, fileId=${fileId}`);
        content[field].splice(fileIndex, 1);
        await content.save();
        console.log(`[deleteFileFromContent] [controllers/contentController.js] Fallback: File deleted from content: contentId=${contentId}, field=${field}, fileId=${fileId}`);
        return res.json(content);
      } else {
        console.warn(`[deleteFileFromContent] [controllers/contentController.js] Fallback: File not found for deletion: contentId=${contentId}, field=${field}, fileId=${fileId}`);
        return res.status(404).json({ error: 'File not found' });
      }
    }
    fileDoc.remove();
    await content.save();
    console.log(`[deleteFileFromContent] [controllers/contentController.js] File deleted from content: contentId=${contentId}, field=${field}, fileId=${fileId}`);
    res.json(content);
  } catch (err) {
    console.error(`[deleteFileFromContent] [controllers/contentController.js] Error: contentId=${req.params.contentId}, field=${field}, fileId=${req.params.fileId}`, err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
}; 