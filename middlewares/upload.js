import multer from 'multer';
import { 
  storage, 
  profileStorage, 
  contentImageStorage, 
  courseThumbnailStorage, 
  documentStorage, 
  videoStorage 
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

export default upload;
export { 
  profileUpload, 
  contentImageUpload, 
  courseThumbnailUpload, 
  documentUpload, 
  videoUpload 
}; 
