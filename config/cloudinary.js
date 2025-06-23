import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

// আপনার Cloudinary ড্যাশবোর্ড থেকে পাওয়া ক্রেডেনশিয়াল দিয়ে কনফিগার করুন
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Multer এর জন্য Cloudinary স্টোরেজ কনফিগার করা
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'english_learning_platform', // Cloudinary-তে আপনার ফাইলগুলো এই ফোল্ডারে যাবে
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'mp4'],
    // আপনি চাইলে এখানে ফাইল ট্রান্সফরমেশনও যোগ করতে পারেন
    transformation: [{ width: 500, height: 500, crop: 'limit' }],
    resource_type: "auto" // Detects whether it's an image, video or raw file
  },
});

export { cloudinary, storage }; 