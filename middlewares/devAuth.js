import User from '../models/User.js'; // আপনার সঠিক User মডেলের পাথ

// এই মিডলওয়্যারটি শুধু ডেভেলপমেন্টের সময় ব্যবহারের জন্য
// এটি একটি নকল 'user' অবজেক্ট তৈরি করে req-এর সাথে যুক্ত করে দেয়
export const mockAuth = async (req, res, next) => {
  try {
  
    // যেমন, একজন অ্যাডমিন বা টিচার।
   
  console.log('Mock Auth Middleware');

    // যদি ডেটাবেসে টেস্ট ইউজার না পাওয়া যায়, তাহলে একটি হার্ডকোডেড ডামি ইউজার তৈরি করুন
    

    // পরবর্তী ধাপে যাওয়া
    next();

  } catch (error) {
    // console.error("Mock Auth Middleware Error:", error);
    next(error); // কোনো সমস্যা হলে এরর হ্যান্ডেলারে পাঠিয়ে দেওয়া
  }
}; 