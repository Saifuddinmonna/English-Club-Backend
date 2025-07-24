import multer from 'multer';
import { 
  storage, 
  profileStorage, 
  contentImageStorage, 
  courseThumbnailStorage, 
  documentStorage, 
  videoStorage,
  courseImageStorage
} from '../config/cloudinary.js';

// General file upload
const upload = multer({ storage: storage });

// Profile picture upload - ছোট সাইজ
const profileUpload = multer({ storage: profileStorage });

// Content image upload - মাঝারি সাইজ
const contentImageUpload = multer({ storage: contentImageStorage });

// Course thumbnail upload - বড় সাইজ
const courseThumbnailUpload = multer({ storage: courseThumbnailStorage });

// Document upload - PDF, DOC files
const documentUpload = multer({ storage: documentStorage });

// Video upload - ভিডিও ফাইল
const videoUpload = multer({ storage: videoStorage });

const courseImageUpload = multer({ storage: courseImageStorage });

// Memory storage for content creation (for file.buffer access)
const memoryUpload = multer({ storage: multer.memoryStorage() });

export default upload;
export { 
  profileUpload, 
  contentImageUpload, 
  courseThumbnailUpload, 
  documentUpload, 
  videoUpload,
  courseImageUpload,
  memoryUpload
}; 
