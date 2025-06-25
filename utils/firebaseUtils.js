import admin from '../config/firebase.js';
import User from '../models/User.js';

/**
 * Verify Firebase ID token and return decoded token
 * @param {string} token - Firebase ID token
 * @returns {Promise<Object>} Decoded token object
 */
export const verifyFirebaseIdToken = async (token) => {
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    return { success: true, data: decodedToken };
  } catch (error) {
    console.error('Firebase token verification error:', error);
    return { 
      success: false, 
      error: error.message,
      code: error.code 
    };
  }
};

/**
 * Get user by Firebase UID
 * @param {string} firebaseUid - Firebase UID
 * @returns {Promise<Object>} User object or null
 */
export const getUserByFirebaseUid = async (firebaseUid) => {
  try {
    const user = await User.findOne({ firebaseUid }).select('-__v');
    return { success: true, data: user };
  } catch (error) {
    console.error('Error finding user by Firebase UID:', error);
    return { 
      success: false, 
      error: error.message 
    };
  }
};

/**
 * Extract token from Authorization header
 * @param {string} authHeader - Authorization header
 * @returns {Object} Token extraction result
 */
export const extractTokenFromHeader = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      success: false,
      error: 'Authorization header missing or invalid format'
    };
  }

  const token = authHeader.split('Bearer ')[1];
  
  if (!token) {
    return {
      success: false,
      error: 'Token not provided'
    };
  }

  return {
    success: true,
    data: token
  };
}; 