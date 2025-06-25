import { 
  verifyFirebaseIdToken, 
  getUserByFirebaseUid, 
  extractTokenFromHeader 
} from '../utils/firebaseUtils.js';

export const verifyFirebaseToken = async (req, res, next) => {
  try {
    // Extract token from header
    const tokenResult = extractTokenFromHeader(req.headers.authorization);
    if (!tokenResult.success) {
      return res.status(401).json({
        success: false,
        message: tokenResult.error
      });
    }

    const token = tokenResult.data;

    // Verify the Firebase token
    const verifyResult = await verifyFirebaseIdToken(token);
    if (!verifyResult.success) {
      const statusCode = verifyResult.code === 'auth/id-token-expired' || 
                        verifyResult.code === 'auth/id-token-revoked' ? 401 : 401;
      
      return res.status(statusCode).json({
        success: false,
        message: verifyResult.code === 'auth/id-token-expired' ? 'Token expired' :
                verifyResult.code === 'auth/id-token-revoked' ? 'Token revoked' : 'Invalid token'
      });
    }

    const decodedToken = verifyResult.data;
    
    if (!decodedToken || !decodedToken.uid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    // Find user by Firebase UID
    const userResult = await getUserByFirebaseUid(decodedToken.uid);
    if (!userResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Error finding user'
      });
    }

    const user = userResult.data;
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Attach user to request object
    req.user = user;
    req.firebaseUid = decodedToken.uid;
    
    next();
  } catch (error) {
    console.error('Firebase token verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during authentication'
    });
  }
}; 