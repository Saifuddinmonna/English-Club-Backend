// models/Content.js

import mongoose from 'mongoose';
import slugify from 'slugify';
import sanitizeHtml from 'sanitize-html';
import { sanitizeOptions } from '../utils/sanitizerOptions.js';

// Define the schema for Content documents
const contentSchema = new mongoose.Schema({
  // Basic Information
  title: { type: String, required: true, trim: true }, // Title of the content
  slug: { type: String, unique: true, index: true }, // URL-friendly slug generated from title
  type: {
    type: String,
    required: true,
    enum: [
      "Dashboard",
      "Home",
      "Vocabulary",
      "Grammar",
      "Writing",
      "Syllabus",
      "Courses",
      "Study Materials"
    ],
    // Type/category of the content
  },
  contentBody: { type: String }, // Main body/content
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Content', default: null }, // Reference to parent content (for hierarchy)
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true }], // Associated categories
  accessLevel: {
    type: String,
    enum: ["free", "student", "special-student", "teacher"],
    default: 'free',
    // Who can access this content
  },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Author reference
  tags: [String], // Tags for search/filter
  visibility: {
    type: String,
    enum: ['public', 'private'],
    default: 'public',
    // Visibility of the content
  },
  isDownloadable: { type: Boolean, default: false }, // Can be downloaded
  isCopyable: { type: Boolean, default: false }, // Can be copied

  // File Upload Section
  images: [
    {
      url: { type: String }, // Image URL
      public_id: { type: String }, // Cloudinary public ID (for deletion)
      altText: { type: String }, // Alternative text for accessibility
      caption: { type: String } // Image caption
    }
  ],
  pdfFiles: [
    {
      url: { type: String }, // PDF file URL
      title: { type: String }, // PDF file title
      key: { type: String } // Storage key/filename (for deletion)
    }
  ],
  docFiles: [
    {
      url: { type: String }, // Document file URL
      title: { type: String }, // Document file title
      key: { type: String } // Storage key/filename (for deletion)
    }
  ],
  htmlFiles: [
    {
      url: { type: String }, // HTML file URL
      title: { type: String }, // HTML file title
      key: { type: String } // Storage key/filename (for deletion)
    }
  ],

  // Comments Section
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }], // References to comments
  commentCount: { type: Number, default: 0 }, // Number of comments

}, {
  timestamps: true // Automatically adds createdAt and updatedAt fields
});

// Pre-save middleware to generate slug from title and sanitize contentBody
contentSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  // Sanitize contentBody if it is modified
  if (this.isModified('contentBody') && this.contentBody) {
    this.contentBody = sanitizeHtml(this.contentBody, sanitizeOptions);
  }
  next();
});

const Content = mongoose.model('Content', contentSchema);

export default Content;