import dotenv from 'dotenv';
import { getFileStream } from './utils/backblaze.js';

dotenv.config();

// Test DOCX conversion functionality
const testDocxConversion = async () => {
  console.log('🧪 Testing DOCX Conversion...');
  
  try {
    // Test with a sample file ID (replace with actual file ID from your database)
    const testFileId = process.env.TEST_FILE_ID;
    const testFileName = process.env.TEST_FILE_NAME || 'test.docx';
    
    if (!testFileId) {
      console.log('❌ No TEST_FILE_ID found in environment variables');
      console.log('💡 Please add TEST_FILE_ID to your .env file');
      return;
    }
    
    console.log(`📄 Testing with file ID: ${testFileId}`);
    console.log(`📄 Testing with file name: ${testFileName}`);
    
    // Test file stream
    console.log('\n1. Testing file stream...');
    const fileData = await getFileStream(testFileId, testFileName);
    
    if (fileData.success) {
      console.log('✅ File stream successful');
      console.log(`📋 Content Type: ${fileData.contentType}`);
      console.log(`📏 Content Length: ${fileData.contentLength}`);
      
      // Test DOCX conversion
      console.log('\n2. Testing DOCX conversion...');
      const mammoth = await import('mammoth');
      
      // Convert stream to buffer
      const chunks = [];
      for await (const chunk of fileData.stream) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);
      
      // Convert DOCX to HTML
      const result = await mammoth.default.convertToHtml({ buffer });
      
      console.log('✅ DOCX conversion successful');
      console.log(`📄 HTML length: ${result.value.length} characters`);
      console.log(`📋 Messages: ${result.messages.length}`);
      
      // Show first 200 characters of HTML
      console.log(`📄 HTML preview: ${result.value.substring(0, 200)}...`);
      
    } else {
      console.log('❌ File stream failed:', fileData.message);
    }
    
    console.log('\n✅ DOCX conversion test completed');
    
  } catch (error) {
    console.error('❌ DOCX conversion test failed:', error.message);
  }
};

// Run the test
testDocxConversion(); 