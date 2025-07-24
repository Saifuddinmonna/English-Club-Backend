import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String },
  icon: { type: String }, // Optional: icon class or URL
  image: { type: String }, // Optional: image URL
  type: { type: String, enum: ['course', 'content', 'quiz', 'user', 'general'], default: 'general' }, // For grouping any document type
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  children: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  order: { type: Number, default: 0 }, // For sorting
}, {
  timestamps: true
});

const Category = mongoose.model('Category', categorySchema);

export default Category; 