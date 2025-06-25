# Firebase Authentication Setup

This project now supports Firebase Bearer token authentication for the `/api/users/me` endpoint.

## Setup Instructions

### 1. Firebase Project Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication in your Firebase project
4. Add your preferred authentication methods (Email/Password, Google, etc.)

### 2. Generate Service Account Key

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Navigate to **Service Accounts** tab
3. Click **Generate New Private Key**
4. Download the JSON file

### 3. Environment Variables

Add the following environment variables to your `.env` file:

```env
# Firebase Configuration
FIREBASE_TYPE=service_account
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY_ID=your_private_key_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour Private Key Here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your_client_id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40your-project.iam.gserviceaccount.com
```

**Important Notes:**
- Replace all placeholder values with actual values from your downloaded service account JSON
- The `FIREBASE_PRIVATE_KEY` should include the entire private key including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`
- Make sure to escape newlines with `\n` in the private key

### 4. API Usage

#### Get My Profile Endpoint

**Endpoint:** `GET /api/users/me`

**Headers:**
```
Authorization: Bearer <firebase_id_token>
```

**Example Request:**
```javascript
const response = await fetch('/api/users/me', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${firebaseIdToken}`,
    'Content-Type': 'application/json'
  }
});
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "firebaseUid": "firebase_uid",
    "name": "User Name",
    "email": "user@example.com",
    "phone": "1234567890",
    "role": "student",
    "profileId": "profile_id",
    "profile": {
      // Profile data based on role
    }
  }
}
```

### 5. Error Responses

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Authorization header missing or invalid format"
}
```

**401 Token Expired:**
```json
{
  "success": false,
  "message": "Token expired"
}
```

**404 User Not Found:**
```json
{
  "success": false,
  "message": "User not found"
}
```

### 6. Frontend Integration

In your frontend application, you'll need to:

1. Get the Firebase ID token from the authenticated user
2. Include it in the Authorization header for API requests

**Example (JavaScript):**
```javascript
import { getAuth } from 'firebase/auth';

const auth = getAuth();
const user = auth.currentUser;

if (user) {
  const token = await user.getIdToken();
  
  const response = await fetch('/api/users/me', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
}
```

### 7. Security Notes

- Never expose your Firebase service account key in client-side code
- Keep your `.env` file secure and never commit it to version control
- The Firebase Admin SDK is used server-side only for token verification
- All Firebase configuration should be done through environment variables

## Troubleshooting

### Common Issues

1. **"Firebase Admin initialization error"**
   - Check that all Firebase environment variables are set correctly
   - Ensure the private key is properly formatted with escaped newlines

2. **"Token expired"**
   - The Firebase ID token has expired (default: 1 hour)
   - Get a fresh token from the client

3. **"User not found"**
   - The Firebase UID doesn't exist in your database
   - Ensure the user was created with the correct `firebaseUid` field

4. **"Invalid token"**
   - The token format is incorrect
   - The token is not a valid Firebase ID token
``` 