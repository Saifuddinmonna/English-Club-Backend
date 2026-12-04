import dotenv from 'dotenv';
import { getDirectFileAccess, getFileByFileIdAndName, getFileStream } from './utils/backblaze.js';

dotenv.config();

// Test file access functionality
const testFileAccess = async () => {
  console.log('🧪 Testing File Access Functionality...');
  
  try {
    // Test with a sample file ID (replace with actual file ID from your database)
    const testFileId = process.env.TEST_FILE_ID;
    const testFileName = process.env.TEST_FILE_NAME || 'test.pdf';
    
    if (!testFileId) {
      console.log('❌ No TEST_FILE_ID found in environment variables');
      console.log('💡 Please add TEST_FILE_ID to your .env file');
      return;
    }
    
    console.log(`📄 Testing with file ID: ${testFileId}`);
    console.log(`📄 Testing with file name: ${testFileName}`);
    
    // Test 1: Direct file access
    console.log('\n1. Testing direct file access...');
    const directAccess = await getDirectFileAccess(testFileId, testFileName, 3600);
    if (directAccess.success) {
      console.log('✅ Direct file access successful');
      console.log(`🔗 Download URL: ${directAccess.downloadUrl.substring(0, 100)}...`);
      console.log(`⏰ Expires: ${directAccess.expiresAt}`);
    } else {
      console.log('❌ Direct file access failed:', directAccess.message);
    }
    
    // Test 2: Regular file access
    console.log('\n2. Testing regular file access...');
    const regularAccess = await getFileByFileIdAndName(testFileId, testFileName, 300);
    if (regularAccess.success) {
      console.log('✅ Regular file access successful');
      console.log(`🔗 Download URL: ${regularAccess.downloadUrl.substring(0, 100)}...`);
    } else {
      console.log('❌ Regular file access failed:', regularAccess.message);
    }
    
    // Test 3: File stream
    console.log('\n3. Testing file stream...');
    const fileStream = await getFileStream(testFileId, testFileName);
    if (fileStream.success) {
      console.log('✅ File stream successful');
      console.log(`📋 Content Type: ${fileStream.contentType}`);
      console.log(`📏 Content Length: ${fileStream.contentLength}`);
    } else {
      console.log('❌ File stream failed:', fileStream.message);
    }
    
    console.log('\n✅ File access tests completed');
    
  } catch (error) {
    console.error('❌ File access test failed:', error.message);
  }
};

// Run the test
testFileAccess(); 