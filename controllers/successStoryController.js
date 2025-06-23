import SuccessStory from '../models/SuccessStory.js';
import { cloudinary } from '../config/cloudinary.js';

// Public: Get all approved stories
export const getApprovedStories = async (req, res) => {
  try {
    const stories = await SuccessStory.find({ status: 'published' }).sort({ publishedAt: -1 });
    res.json({ success: true, data: stories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stories', error: error.message });
  }
};

// Public: Get featured stories
export const getFeaturedStories = async (req, res) => {
  try {
    const stories = await SuccessStory.find({ status: 'published', featured: true }).sort({ publishedAt: -1 });
    res.json({ success: true, data: stories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch featured stories', error: error.message });
  }
};

// Public: Get story by ID
export const getStoryById = async (req, res) => {
  try {
    const story = await SuccessStory.findById(req.params.storyId);
    if (!story) return res.status(404).json({ message: 'Story not found.' });
    res.json({ success: true, data: story });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch story', error: error.message });
  }
};

// Student: Create my story (with coverImage file/URL)
export const createMyStory = async (req, res) => {
  try {
    const { title, slug, studentName, storyBody, shortQuote, videoTestimonial, relatedCourses, tags } = req.body;
    let coverImage = '';
    if (req.file) {
      coverImage = req.file.path;
    } else if (req.body.coverImageUrl) {
      coverImage = req.body.coverImageUrl;
    }
    const newStory = new SuccessStory({
      title,
      slug,
      studentProfileId: req.user.profileId,
      studentName: studentName || req.user.name,
      studentProfilePicture: req.user.profilePicture,
      storyBody,
      shortQuote,
      coverImage,
      videoTestimonial,
      relatedCourses,
      tags,
      status: 'pending',
      featured: false
    });
    await newStory.save();
    res.status(201).json({ success: true, data: newStory });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create story', error: error.message });
  }
};

// Admin: Get all stories (any status)
export const adminGetAllStories = async (req, res) => {
  try {
    const { status, featured, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (featured !== undefined) filter.featured = featured === 'true';
    const stories = await SuccessStory.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await SuccessStory.countDocuments(filter);
    res.json({ success: true, data: stories, total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch all stories', error: error.message });
  }
};

// Admin: Approve story (set status: published)
export const approveStory = async (req, res) => {
  try {
    const story = await SuccessStory.findById(req.params.storyId);
    if (!story) return res.status(404).json({ message: 'Story not found.' });
    story.status = 'published';
    story.publishedAt = new Date();
    await story.save();
    res.json({ success: true, message: 'Story approved.', data: story });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to approve story', error: error.message });
  }
};

// Admin: Toggle feature story
export const toggleFeatureStory = async (req, res) => {
  try {
    const story = await SuccessStory.findById(req.params.storyId);
    if (!story) return res.status(404).json({ message: 'Story not found.' });
    story.featured = !story.featured;
    await story.save();
    res.json({ success: true, message: 'Story feature toggled.', data: story });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to toggle feature', error: error.message });
  }
};

// Admin: Delete story (and Cloudinary image)
export const deleteStory = async (req, res) => {
  try {
    const story = await SuccessStory.findById(req.params.storyId);
    if (!story) return res.status(404).json({ message: 'Story not found.' });
    if (story.coverImage && story.coverImage.includes('cloudinary.com')) {
      const parts = story.coverImage.split('/');
      const publicId = parts[parts.length - 1].split('.')[0];
      await cloudinary.uploader.destroy(`english_learning_platform/${publicId}`);
    }
    await story.deleteOne();
    res.json({ success: true, message: 'Story deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete story', error: error.message });
  }
}; 