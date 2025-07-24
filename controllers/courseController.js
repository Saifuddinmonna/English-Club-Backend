import Course from '../models/Course.js';
import { cloudinary } from '../config/cloudinary.js';

// --- সব কোর্স পাওয়া (পেজিনেশন সহ) ---
export const getAllCourses = async (req, res) => {
  try {
    const { page = 1, limit = 10, level, instructor, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    let query = {};
    
    // ফিল্টারিং
    if (level) query.level = level;
    if (instructor) query.instructor = instructor;
    
    // সার্চ ফাংশনালিটি
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // সর্টিং
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const courses = await Course.find(query)
      .populate('instructor', 'name email')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Course.countDocuments(query);
    
    res.json({
      success: true,
      data: courses,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch courses',
      message: error.message
    });
  }
};

// --- একটি কোর্স পাওয়া (ID দিয়ে) ---
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate('instructor', 'name email profilePicture');
    
    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }
    
    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch course',
      message: error.message
    });
  }
};

// --- নতুন কোর্স তৈরি করা ---
export const createCourse = async (req, res) => {
  try {
    const {
      title,
      slug,
      description,
      thumbnail,
      thumbnailPublicId,
      images,
      instructor, // সাধারণত req.user._id থেকে নেবেন
      level,
      category,
      duration,
      requirements,
      learningOutcomes,
      price,
      status,
      enrolledStudents,
      modules
    } = req.body;
    console.log("server createCourse from courseController ",req.body.images);
    if (typeof images === 'string') {
      images = JSON.parse(images);}
    // req.user অবজেক্টটি এখন mockAuth মিডলওয়্যার থেকে আসছে
    const instructorId = req.user._id;

    const newCourse = new Course({
      title,
      slug: title.toLowerCase().split(' ').join('-'), // বেসিক slug জেনারেশন
      description,
      thumbnail,
      thumbnailPublicId,
      images,
      instructor,
      level,
      price: price || 0,
      category,
      duration,
      requirements,
      learningOutcomes,
      instructor: instructorId,
      price,
      status,
      enrolledStudents,
      modules
    });
    console.log("server createCourse from courseController ",newCourse);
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

// --- কোর্স আপডেট করা ---
export const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, description, level, price, category, duration, requirements, learningOutcomes, status } = req.body;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }
    
    // অথোরাইজেশন চেক (শুধু ইনস্ট্রাক্টর বা অ্যাডমিন আপডেট করতে পারবে)
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'You are not authorized to update this course'
      });
    }
    
    // আপডেট করা ফিল্ডগুলো
    if (title) {
      course.title = title;
      course.slug = title.toLowerCase().split(' ').join('-');
    }
    if (description) course.description = description;
    if (level) course.level = level;
    if (price !== undefined) course.price = price;
    if (category) course.category = category;
    if (duration) course.duration = duration;
    if (requirements) course.requirements = requirements;
    if (learningOutcomes) course.learningOutcomes = learningOutcomes;
    if (status) course.status = status;
    
    await course.save();
    
    res.json({
      success: true,
      message: 'Course updated successfully',
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update course',
      message: error.message
    });
  }
};

// --- কোর্স ডিলিট করা ---
export const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log("server deleteCourse from courseController ",req.params);
    const course = await Course.findById(courseId);
    console.log("server deleteCourse from courseController ",course);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }
    
    // অথোরাইজেশন চেক
    if (course.instructor.toString() !== req.user._id.toString() || req.user.role !== 'admin') {
      console.log("server deleteCourse from courseController from authorization check ",course.instructor.toString(),req.user._id.toString(),req.user.role);
      return res.status(403).json({
        success: false,
        error: 'You are not authorized to delete this course'
      });
    }
    
    // থাম্বনেইল থাকলে Cloudinary থেকে ডিলিট করা
    if (course.thumbnailPublicId) {
      await cloudinary.uploader.destroy(course.thumbnailPublicId);
    }
    
    await Course.findByIdAndDelete(courseId);
    
    res.json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete course',
      message: error.message
    });
  }
};

// --- ইনস্ট্রাক্টরের কোর্সগুলো পাওয়া ---
export const getMyCourses = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    let query = { instructor: req.user._id };
    if (status) query.status = status;
    
    const courses = await Course.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Course.countDocuments(query);
    
    res.json({
      success: true,
      data: courses,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch your courses',
      message: error.message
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
      // যদি কোর্স না পাওয়া যায়, Cloudinary-তে নতুন ফাইল থাকলে সেটি ডিলিট করা
      if (req.file) {
        await cloudinary.uploader.destroy(req.file.filename);
      }
      return res.status(404).json({ message: 'Course not found.' });
    }
    
    // ৩. অথোরাইজেশন চেক
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      if (req.file) await cloudinary.uploader.destroy(req.file.filename);
      return res.status(403).json({ message: 'You are not authorized to update this course.' });
    }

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