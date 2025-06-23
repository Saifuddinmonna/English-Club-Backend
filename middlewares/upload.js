import multer from 'multer';
import { storage } from '../config/cloudinary.js'; // আগের ধাপে তৈরি করা স্টোরেজ

// Multer কে আমাদের Cloudinary স্টোরেজ ব্যবহার করতে বলা
const upload = multer({ storage: storage });

export default upload; 