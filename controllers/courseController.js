import Course from '../models/Course.js';
import { cloudinary } from '../config/cloudinary.js';

// --- নতুন কোর্স তৈরি করা ---
export const createCourse = async (req, res) => {
  try {
    const { title, description, level, price } = req.body;
    
    // req.user অবজেক্টটি এখন mockAuth মিডলওয়্যার থেকে আসছে
    const instructorId = req.user._id;

    const newCourse = new Course({
      title,
      slug: title.toLowerCase().split(' ').join('-'), // বেসিক slug জেনারেশন
      description,
      level,
      price,
      instructor: instructorId,
    });
    
    await newCourse.save();
    res.status(201).json({
      success: true,
      message: 'Course created successfully!',
      data: newCourse
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to create course',
      error: error.message
    });
  }
};


// --- কোর্সের থাম্বনেইল আপডেট করা ---
export const updateCourseThumbnail = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { thumbnailUrl } = req.body;
    
    // ১. ফাইল বা URL কিছুই না থাকলে
    if (!req.file && !thumbnailUrl) {
      return res.status(400).json({ message: 'Thumbnail image is required (file or url).' });
    }

    // ২. কোর্সটি ডেটাবেসে আছে কি না তা খুঁজে বের করা
    const course = await Course.findById(courseId);
    if (!course) {
      // যদি কোর্স না পাওয়া যায়, Cloudinary-তে নতুন ফাইল থাকলে সেটি ডিলিট করা
      if (req.file) {
        await cloudinary.uploader.destroy(req.file.filename);
      }
      return res.status(404).json({ message: 'Course not found.' });
    }
    
    // ৩. (ঐচ্ছিক) অথোরাইজেশন চেক (কমেন্ট আকারে থাক)
    // if (course.instructor.toString() !== req.user._id.toString()) {
    //   if (req.file) await cloudinary.uploader.destroy(req.file.filename);
    //   return res.status(403).json({ message: 'You are not authorized to update this course.' });
    // }

    // ৪. পুরনো thumbnail থাকলে Cloudinary থেকে ডিলিট করা
    if (course.thumbnailPublicId) {
      await cloudinary.uploader.destroy(course.thumbnailPublicId);
    }

    // ৫. নতুন thumbnail সেট করা
    if (req.file) {
      // Cloudinary ফাইল
      course.thumbnail = req.file.path;
      course.thumbnailPublicId = req.file.filename;
    } else if (thumbnailUrl) {
      // সরাসরি URL
      course.thumbnail = thumbnailUrl;
      course.thumbnailPublicId = '';
    }
    await course.save();

    res.status(200).json({
      success: true,
      message: 'Course thumbnail updated successfully.',
      data: course,
    });

  } catch (error) {
    console.error('Error updating course thumbnail:', error);
    res.status(500).json({ 
        success: false,
        message: 'Server error while updating thumbnail.',
        error: error.message
    });
  }
}; 