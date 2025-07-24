import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

// আপনার Cloudinary ড্যাশবোর্ড থেকে পাওয়া ক্রেডেনশিয়াল দিয়ে কনফিগার করুন
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// General file upload storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'english_learning_platform',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'mp4'],
    transformation: [
      { 
        width: 800, 
        height: 600, 
        crop: 'limit',
        quality: 'auto',
        fetch_format: 'auto'
      }
    ],
    resource_type: "auto",
    public_id: (req, file) => {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      return `file_${timestamp}_${randomString}`;
    }
  },
});

// Profile picture storage - ছোট এবং optimized
const profileStorage = new CloudinaryStorage({
  
  cloudinary: cloudinary,
  params: {
    folder: 'profiles',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [
      { 
        width: 150, 
        height: 150, 
        crop: 'fill',
        gravity: 'face',
        quality: 'auto',
        fetch_format: 'auto'
      }
    ],
    resource_type: "image",
   
    public_id: (req, file) => {
      console.log('req.file from content image storage', req.file,file);
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 6);
      console.log( "consile log from profile staorage uplosd ",randomString);
      return `p_${timestamp}_${randomString}`;
    }
  },
});
console.log("profileStorage",profileStorage)
// Content image storage - মাঝারি সাইজ
const contentImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'content',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
    transformation: [
      { 
        width: 600, 
        height: 400, 
        crop: 'limit',
        quality: 'auto',
        fetch_format: 'auto'
      }
    ],
    resource_type: "image",
    public_id: (req, file) => {
      console.log('req.file from content image storage', req.file,file);
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      return `content_${timestamp}_${randomString}`;
    }
  },
});

// Course thumbnail storage - বড় সাইজ
const courseThumbnailStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'courses',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [
      { 
        width: 400, 
        height: 300, 
        crop: 'fill',
        quality: 'auto',
        fetch_format: 'auto'
      }
    ],
    resource_type: "image",
    public_id: (req, file) => {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      return `course_${timestamp}_${randomString}`;
    }
  },
});

// Course image storage - বড় সাইজ
const courseImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'course_images',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [
      { 
        width: 800,
        height: 600,
        crop: 'limit',
        quality: 'auto',
        fetch_format: 'auto'
      }
    ],
    resource_type: "image",
    public_id: (req, file) => {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      return `courseimg_${timestamp}_${randomString}`;
    }
  },
});

// Document storage - PDF এবং documents
const documentStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'documents',
    allowed_formats: ['pdf', 'doc', 'docx', 'txt'],
    resource_type: "raw",
    public_id: (req, file) => {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      return `doc_${timestamp}_${randomString}`;
    }
  },
});

// Video storage - ভিডিও ফাইল
const videoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'videos',
    allowed_formats: ['mp4', 'avi', 'mov', 'wmv'],
    transformation: [
      { 
        width: 1280, 
        height: 720, 
        crop: 'limit',
        quality: 'auto'
      }
    ],
    resource_type: "video",
    public_id: (req, file) => {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      return `video_${timestamp}_${randomString}`;
    }
  },
});

export { 
  cloudinary, 
  storage, 
  profileStorage, 
  contentImageStorage, 
  courseThumbnailStorage, 
  courseImageStorage,
  documentStorage, 
  videoStorage 
}; 