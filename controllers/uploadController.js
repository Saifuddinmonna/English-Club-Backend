import { cloudinary } from '../config/cloudinary.js';

// এই কন্ট্রোলারটি শুধু ফাইল আপলোডের জন্য
export const handleTinyMCEUpload = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    // Cloudinary থেকে পাওয়া URL
    const imageUrl = req.file.path;

    // TinyMCE-এর জন্য নির্দিষ্ট ফরম্যাটে JSON রেসপন্স পাঠানো
    res.status(200).json({ location: imageUrl });

  } catch (error) {
    console.error('TinyMCE Upload Error:', error);
    res.status(500).json({ error: 'Server error during image upload.' });
  }
}; 