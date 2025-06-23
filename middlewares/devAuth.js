import User from '../models/User.js'; // আপনার সঠিক User মডেলের পাথ

// এই মিডলওয়্যারটি শুধু ডেভেলপমেন্টের সময় ব্যবহারের জন্য
// এটি একটি নকল 'user' অবজেক্ট তৈরি করে req-এর সাথে যুক্ত করে দেয়
export const mockAuth = async (req, res, next) => {
  try {
    // এখানে একজন নির্দিষ্ট ব্যবহারকারীর ইমেইল দিন যাকে দিয়ে আপনি টেস্ট করতে চান।
    // যেমন, একজন অ্যাডমিন বা টিচার।
    const testUserEmail = 'teacher@example.com'; 
    let user = await User.findOne({ email: testUserEmail });

    // যদি ডেটাবেসে টেস্ট ইউজার না পাওয়া যায়, তাহলে একটি হার্ডকোডেড ডামি ইউজার তৈরি করুন
    if (!user) {
      user = {
        _id: '60c72b2f9b1d8c001f8e4cde', // একটি ডামি ObjectId
        name: 'Test Teacher',
        email: 'teacher@example.com',
        role: 'teacher', // বিভিন্ন রোল দিয়ে টেস্ট করতে এখানে পরিবর্তন করুন
        isAdmin: false,
      };
    }
    
    // রিকোয়েস্টের সাথে ব্যবহারকারীর তথ্য জুড়ে দেওয়া হলো
    req.user = user; 

    // পরবর্তী ধাপে যাওয়া
    next();

  } catch (error) {
    console.error("Mock Auth Middleware Error:", error);
    next(error); // কোনো সমস্যা হলে এরর হ্যান্ডেলারে পাঠিয়ে দেওয়া
  }
}; 