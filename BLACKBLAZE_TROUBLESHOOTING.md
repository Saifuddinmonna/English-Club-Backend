# BlackBlaze File Access Troubleshooting Guide

## সমস্যা (Problem)
আপনার BlackBlaze private bucket এ files upload হচ্ছে কিন্তু frontend থেকে download/read করতে পারছেন না। File read করার সময় load fail হচ্ছে এবং download করার সময় sign in চাইছে।

## সমাধান (Solution)

### 🔧 **নতুন Proxy Download Solution**
আমি একটি নতুন proxy download system implement করেছি যা authentication ছাড়াই files access করতে পারে।

#### 1. **Environment Variables Check**
আপনার `.env` file এ এই variables গুলো আছে কিনা check করুন:

```env
B2_KEY_ID=your_key_id
B2_APP_KEY=your_application_key
B2_BUCKET_ID=your_bucket_id
B2_BUCKET_NAME=your_bucket_name
B2_DOWNLOAD_HOST=f005.backblazeb2.com
TEST_FILE_ID=your_test_file_id
TEST_FILE_NAME=your_test_file_name.pdf
```

#### 2. **নতুন API Endpoints**

##### Proxy Download Endpoint (No Authentication Required)
```bash
GET /api/v1/backblaze/proxy-download?fileId=YOUR_FILE_ID&originalFileName=test.pdf
```

##### Direct File Access Endpoint
```bash
POST /api/v1/backblaze/direct-access
{
  "fileId": "YOUR_FILE_ID",
  "originalFileName": "test.pdf",
  "validSeconds": 3600
}
```

#### 3. **Frontend Implementation**
নতুন `getProxyFileDownload()` function ব্যবহার করুন:

```javascript
import { getProxyFileDownload } from '../../../../services/apiService';

// Usage
const blob = await getProxyFileDownload(fileId, originalFileName);
const url = URL.createObjectURL(blob);
```

### 4. **Testing Steps**

#### Step 1: Backend Test
```bash
cd English-Club-backend
node test-blackblaze.js
node test-file-access.js
```

#### Step 2: Frontend Test
1. Browser Developer Tools খুলুন
2. Console tab এ যান
3. File access করার সময় logs দেখুন:
   - `🔍 [Backblaze] Getting proxy file download for:`
   - `✅ [Backblaze] Proxy file download successful:`
   - `❌ [Backblaze] Proxy file download failed:`

#### Step 3: Network Test
1. Network tab এ যান
2. File access করার সময় API calls দেখুন
3. Response status codes check করুন

### 5. **Common Issues & Solutions**

#### Issue 1: "Load fail" Error
**Solution:**
- Proxy download endpoint ব্যবহার করুন
- Browser cache clear করুন
- Network connection check করুন

#### Issue 2: "Sign in required" Error
**Solution:**
- Proxy download endpoint authentication ছাড়া কাজ করে
- Direct access endpoint ব্যবহার করুন
- Authorization token check করুন

#### Issue 3: CORS Issues
**Solution:**
- Proxy download endpoint CORS headers সহ আসে
- Frontend URL whitelist এ add করুন
- Browser cache clear করুন

#### Issue 4: File Stream Issues
**Solution:**
- File stream function check করুন
- Content-Type headers সঠিক কিনা দেখুন
- File size limit check করুন

### 6. **Backend Logs Check**
Server logs এ এই messages দেখুন:

```
🔗 [Backblaze] Getting direct file access for ID: file_id
✅ [Backblaze] File info retrieved: filename
✅ [Backblaze] Direct file access URL generated
🔗 [Backblaze] Download URL: https://...
❌ [Backblaze] Direct file access failed: error_message
```

### 7. **Frontend Debugging**

#### Browser Console Check
```javascript
// Add to your components
console.log('🔍 [Frontend] File access attempt:', {
  fileId: file.fileId,
  originalFileName: file.originalFileName,
  timestamp: new Date().toISOString()
});
```

#### Network Tab Check
1. Network tab এ যান
2. File access করার সময় API calls দেখুন
3. Response headers check করুন:
   - `Content-Type`
   - `Content-Length`
   - `Access-Control-Allow-Origin`

### 8. **Database Verification**
Content collection এ file information সঠিকভাবে save হচ্ছে কিনা check করুন:

```javascript
// MongoDB query
db.contents.findOne({}, {pdfFiles: 1, docFiles: 1, htmlFiles: 1})

// Expected structure
{
  pdfFiles: [{
    fileId: "4_z1234567890abcdef_f1234567890abcdef_1234567890",
    fileName: "pdfs/1234567890_test.pdf",
    title: "test.pdf",
    originalFileName: "test.pdf",
    contentLength: 12345,
    contentType: "application/pdf"
  }]
}
```

### 9. **Environment Setup**

#### Development Environment
```bash
# Backend
cd English-Club-backend
npm install
npm run dev

# Frontend
cd English-Club-frontend
npm install
npm start
```

#### Production Environment
```bash
# Environment variables set করুন
export B2_KEY_ID=your_key_id
export B2_APP_KEY=your_application_key
export B2_BUCKET_ID=your_bucket_id
export B2_BUCKET_NAME=your_bucket_name
export B2_DOWNLOAD_HOST=f005.backblazeb2.com

# Server start করুন
npm start
```

### 10. **API Testing**

#### Test Proxy Download
```bash
curl -X GET "http://localhost:5000/api/v1/backblaze/proxy-download?fileId=YOUR_FILE_ID&originalFileName=test.pdf" \
  -H "Accept: application/pdf" \
  --output test.pdf
```

#### Test Direct Access
```bash
curl -X POST "http://localhost:5000/api/v1/backblaze/direct-access" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fileId": "YOUR_FILE_ID",
    "originalFileName": "test.pdf",
    "validSeconds": 3600
  }'
```

### 11. **Monitoring & Debugging**

#### Backend Monitoring
```javascript
// Add to your server logs
console.log('🔍 [Backblaze] Request:', {
  fileId: req.query.fileId || req.body.fileId,
  originalFileName: req.query.originalFileName || req.body.originalFileName,
  user: req.user?.email || 'anonymous'
});
```

#### Frontend Monitoring
```javascript
// Add to your frontend components
console.log('🔍 [Frontend] File access attempt:', {
  fileId: file.fileId,
  originalFileName: file.originalFileName,
  method: 'proxy_download',
  timestamp: new Date().toISOString()
});
```

### 12. **Support**
যদি সমস্যা persist করে:

1. **Backend logs** collect করুন
2. **Frontend console logs** collect করুন
3. **Network requests** screenshot নিন
4. **Environment variables** (sensitive data hide করে) share করুন
5. **Test file ID** share করুন

## নতুন Features (New Features)

### 1. Proxy Download System
- No authentication required
- Direct file streaming
- CORS-safe file access
- Automatic blob URL generation

### 2. Enhanced Error Handling
- Detailed error messages
- Multiple fallback mechanisms
- Automatic retry functionality
- User-friendly error display

### 3. Improved File Preview
- Loading states
- Error states
- Retry functionality
- Blob URL support

### 4. Better Authorization
- URL-encoded authorization tokens
- Longer validity periods
- Multiple access methods
- Debug token inclusion

এই guide follow করে আপনার BlackBlaze file access issue solve হবে। নতুন proxy download system authentication ছাড়াই files access করতে পারে। 