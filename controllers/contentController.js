import Content from '../models/Content.js';
import { cloudinary } from '../config/cloudinary.js';

// Create new content (with image upload or direct URL)
export const createContent = async (req, res) => {
  try {
    const { title, type, contentBody, parent, accessLevel, tags, associatedMedia, slug } = req.body;
    const author = req.user._id;
    let mediaArr = [];

    // Handle image upload (file) or direct URL for associatedMedia
    if (req.file) {
      // File uploaded via multipart/form-data
      mediaArr.push({
        mediaType: 'image',
        url: req.file.path,
        title: req.file.originalname || 'image'
      });
    } else if (associatedMedia) {
      // associatedMedia can be an array of objects or a single object (from JSON body)
      let parsed = Array.isArray(associatedMedia) ? associatedMedia : [associatedMedia];
      mediaArr = parsed.filter(m => m.mediaType === 'image' && m.url);
    }

    const newContent = new Content({
      title,
      slug,
      type,
      contentBody,
      parent: parent || null,
      accessLevel,
      author,
      tags,
      associatedMedia: mediaArr
    });
    await newContent.save();
    res.status(201).json({ success: true, data: newContent });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create content', error: error.message });
  }
};

// Update content (with image upload or direct URL)
export const updateContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    const { title, type, contentBody, parent, accessLevel, tags, associatedMedia, slug } = req.body;
    const content = await Content.findById(contentId);
    if (!content) return res.status(404).json({ message: 'Content not found.' });

    // Update fields
    if (title) content.title = title;
    if (slug) content.slug = slug;
    if (type) content.type = type;
    if (contentBody) content.contentBody = contentBody;
    if (parent !== undefined) content.parent = parent;
    if (accessLevel) content.accessLevel = accessLevel;
    if (tags) content.tags = tags;

    // Handle image upload (file) or direct URL for associatedMedia
    if (req.file) {
      // Remove previous image(s) from Cloudinary if any
      const prevImages = (content.associatedMedia || []).filter(m => m.mediaType === 'image');
      for (const img of prevImages) {
        if (img.url && img.url.includes('cloudinary.com')) {
          // Extract public_id from URL for deletion
          const parts = img.url.split('/');
          const publicId = parts[parts.length - 1].split('.')[0];
          await cloudinary.uploader.destroy(`english_learning_platform/${publicId}`);
        }
      }
      content.associatedMedia = [{
        mediaType: 'image',
        url: req.file.path,
        title: req.file.originalname || 'image'
      }];
    } else if (associatedMedia) {
      let parsed = Array.isArray(associatedMedia) ? associatedMedia : [associatedMedia];
      content.associatedMedia = parsed.filter(m => m.mediaType === 'image' && m.url);
    }

    await content.save();
    res.status(200).json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update content', error: error.message });
  }
};

// Get contents (filter by type, tag, parent, with pagination)
export const getContents = async (req, res) => {
  try {
    const { type, tag, parent, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (tag) filter.tags = tag;
    if (parent) filter.parent = parent;
    
    // Exclude contentBody for list view
    const contents = await Content.find(filter)
      .select('-contentBody')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await Content.countDocuments(filter);
    res.status(200).json({ success: true, data: contents, total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch contents', error: error.message });
  }
};

// Get content by slug (full details)
export const getContentBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const content = await Content.findOne({ slug });
    if (!content) return res.status(404).json({ message: 'Content not found.' });
    res.status(200).json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch content', error: error.message });
  }
};

// Delete content (and remove Cloudinary images if any)
export const deleteContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    const content = await Content.findById(contentId);
    if (!content) return res.status(404).json({ message: 'Content not found.' });
    // Remove associated images from Cloudinary
    const images = (content.associatedMedia || []).filter(m => m.mediaType === 'image');
    for (const img of images) {
      if (img.url && img.url.includes('cloudinary.com')) {
        const parts = img.url.split('/');
        const publicId = parts[parts.length - 1].split('.')[0];
        await cloudinary.uploader.destroy(`english_learning_platform/${publicId}`);
      }
    }
    await content.deleteOne();
    res.status(200).json({ success: true, message: 'Content deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete content', error: error.message });
  }
};

// Admin: Get all content (with pagination/filter)
export const adminGetAllContent = async (req, res) => {
  try {
    const { type, tag, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (tag) filter.tags = tag;
    const contents = await Content.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await Content.countDocuments(filter);
    res.status(200).json({ success: true, data: contents, total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch all content', error: error.message });
  }
}; 