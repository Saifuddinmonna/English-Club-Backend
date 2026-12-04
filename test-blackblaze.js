import dotenv from 'dotenv';
import { authorizeB2, getFileInfoById, getDirectFileAccess } from './utils/backblaze.js';

dotenv.config();

// Test BlackBlaze configuration
const testBlackBlazeConfig = async () => {
  console.log('🧪 Testing BlackBlaze Configuration...');
  
  try {
    // Test authorization
    console.log('1. Testing authorization...');
    await authorizeB2();
    console.log('✅ Authorization successful');
    
    // Test environment variables
    console.log('\n2. Checking environment variables...');
    const requiredVars = ['B2_KEY_ID', 'B2_APP_KEY', 'B2_BUCKET_ID', 'B2_BUCKET_NAME'];
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      console.log('❌ Missing environment variables:', missingVars);
      return;
    }
    
    console.log('✅ All environment variables are set');
    console.log(`📦 Bucket Name: ${process.env.B2_BUCKET_NAME}`);
    console.log(`🆔 Bucket ID: ${process.env.B2_BUCKET_ID}`);
    
    // Test file info retrieval (if you have a test file ID)
    const testFileId = process.env.TEST_FILE_ID;
    if (testFileId) {
      console.log('\n3. Testing file info retrieval...');
      const fileInfo = await getFileInfoById(testFileId);
      if (fileInfo.success) {
        console.log('✅ File info retrieved successfully');
        console.log(`📄 File Name: ${fileInfo.fileName}`);
        console.log(`📏 Size: ${fileInfo.contentLength} bytes`);
        console.log(`📋 Type: ${fileInfo.contentType}`);
        
        // Test direct file access
        console.log('\n4. Testing direct file access...');
        const fileAccess = await getDirectFileAccess(testFileId, 'test-file.pdf', 3600);
        if (fileAccess.success) {
          console.log('✅ Direct file access successful');
          console.log(`🔗 Download URL: ${fileAccess.downloadUrl.substring(0, 100)}...`);
          console.log(`⏰ Expires: ${fileAccess.expiresAt}`);
        } else {
          console.log('❌ Direct file access failed:', fileAccess.message);
        }
      } else {
        console.log('❌ File info retrieval failed:', fileInfo.message);
      }
    } else {
      console.log('\n3. Skipping file tests (no TEST_FILE_ID in environment)');
    }
    
    console.log('\n✅ BlackBlaze configuration test completed');
    
  } catch (error) {
    console.error('❌ BlackBlaze configuration test failed:', error.message);
  }
};

// Run the test
testBlackBlazeConfig(); 