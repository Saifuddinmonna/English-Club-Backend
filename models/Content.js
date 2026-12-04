// models/Content.js

import mongoose from 'mongoose';
import slugify from 'slugify';
import sanitizeHtml from 'sanitize-html';
import { sanitizeOptions } from '../utils/sanitizerOptions.js';

// Define image subdocument schema
export const imageSchema = new mongoose.Schema({
  url: { type: String },
  public_id: { type: String },
  altText: { type: String },
  caption: { type: String }
}, { _id: true });

// Define file subdocument schema with Backblaze B2 fields
const fileSchema = new mongoose.Schema({
  url: { type: String, required: true }, // File URL
  title: { type: String, required: true }, // File title/name
  key: { type: String, required: true }, // Storage key/filename (for deletion)
  fileId: { type: String }, // Backblaze B2 file ID (for secure access)
  fileName: { type: String }, // Backblaze B2 file name (for secure access)
  contentLength: { type: Number }, // File size in bytes
  contentType: { type: String }, // MIME type
  uploadTimestamp: { type: Date } // Upload timestamp
}, { _id: true });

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

  // File Upload Section with Backblaze B2 support
  images: [imageSchema],
  pdfFiles: [fileSchema],
  docFiles: [fileSchema],
  htmlFiles: [fileSchema],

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