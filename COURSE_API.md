# Course API Documentation

## Base URL
```
http://localhost:5000/api/courses
```

## Authentication
All private routes require authentication. Currently using mock authentication for development.

## Public Routes (No Authentication Required)

### 1. Get All Courses
**GET** `/api/courses`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `level` (optional): Filter by level (beginner, intermediate, advanced)
- `instructor` (optional): Filter by instructor ID
- `search` (optional): Search in title and description
- `sortBy` (optional): Sort field (default: createdAt)
- `sortOrder` (optional): Sort order (asc, desc) (default: desc)

**Example:**
```bash
GET /api/courses?page=1&limit=5&level=beginner&search=grammar
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "course_id",
      "title": "Basic English Grammar",
      "slug": "basic-english-grammar",
      "description": "Learn the fundamentals of English grammar",
      "level": "beginner",
      "price": 0,
      "category": "grammar",
      "duration": "4 weeks",
      "status": "published",
      "instructor": {
        "_id": "instructor_id",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10
  }
}
```

### 2. Get Course by ID
**GET** `/api/courses/:courseId`

**Example:**
```bash
GET /api/courses/507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Advanced English Grammar",
    "slug": "advanced-english-grammar",
    "description": "Master complex grammar structures",
    "thumbnail": "https://cloudinary.com/image.jpg",
    "level": "advanced",
    "price": 29.99,
    "category": "grammar",
    "duration": "8 weeks",
    "requirements": ["Basic English knowledge", "Intermediate level"],
    "learningOutcomes": ["Master complex tenses", "Understand advanced structures"],
    "status": "published",
    "instructor": {
      "_id": "instructor_id",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "profilePicture": "https://cloudinary.com/profile.jpg"
    },
    "enrolledStudents": [],
    "modules": [],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## Private Routes (Authentication Required)

### 3. Create Course (Teacher/Admin Only)
**POST** `/api/courses`

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "title": "New Course Title",
  "description": "Course description",
  "level": "intermediate",
  "price": 19.99,
  "category": "speaking",
  "duration": "6 weeks",
  "requirements": ["Basic English", "Some speaking experience"],
  "learningOutcomes": ["Fluency in conversation", "Confidence in speaking"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Course created successfully!",
  "data": {
    "_id": "new_course_id",
    "title": "New Course Title",
    "slug": "new-course-title",
    "description": "Course description",
    "level": "intermediate",
    "price": 19.99,
    "category": "speaking",
    "duration": "6 weeks",
    "requirements": ["Basic English", "Some speaking experience"],
    "learningOutcomes": ["Fluency in conversation", "Confidence in speaking"],
    "status": "draft",
    "instructor": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 4. Get My Courses (Teacher/Admin Only)
**GET** `/api/courses/my/courses`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (draft, published, archived)

**Example:**
```bash
GET /api/courses/my/courses?status=published
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "course_id",
      "title": "My Course",
      "status": "published",
      "enrolledStudents": 15,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalItems": 1,
    "itemsPerPage": 10
  }
}
```

### 5. Update Course (Course Owner/Admin Only)
**PUT** `/api/courses/:courseId`

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "title": "Updated Course Title",
  "description": "Updated description",
  "price": 24.99,
  "status": "published"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Course updated successfully",
  "data": {
    "_id": "course_id",
    "title": "Updated Course Title",
    "description": "Updated description",
    "price": 24.99,
    "status": "published"
  }
}
```

### 6. Delete Course (Course Owner/Admin Only)
**DELETE** `/api/courses/:courseId`

**Response:**
```json
{
  "success": true,
  "message": "Course deleted successfully"
}
```

### 7. Update Course Thumbnail (Course Owner/Admin Only)
**PATCH** `/api/courses/:courseId/thumbnail`

**Headers:**
```
Content-Type: multipart/form-data
```

**Body:**
- `thumbnail`: Image file (jpg, png, gif, etc.)

**Alternative (URL):**
```json
{
  "thumbnailUrl": "https://example.com/image.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Course thumbnail updated successfully.",
  "data": {
    "_id": "course_id",
    "title": "Course Title",
    "thumbnail": "https://cloudinary.com/new-thumbnail.jpg",
    "thumbnailPublicId": "cloudinary_public_id"
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "Access denied. Required roles: teacher, admin"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Course not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Failed to fetch courses",
  "message": "Detailed error message"
}
```

## Course Model Schema

```javascript
{
  title: String (required),
  slug: String (required, unique),
  description: String,
  thumbnail: String (URL),
  thumbnailPublicId: String (Cloudinary ID),
  instructor: ObjectId (ref: User, required),
  level: String (enum: ["beginner", "intermediate", "advanced"]),
  category: String (enum: ["grammar", "vocabulary", "speaking", "listening", "reading", "writing", "business", "academic", "conversation", "exam_preparation"]),
  duration: String,
  requirements: [String],
  learningOutcomes: [String],
  price: Number (default: 0),
  status: String (enum: ["draft", "published", "archived"]),
  enrolledStudents: [ObjectId] (ref: User),
  modules: [{
    _id: ObjectId,
    title: String,
    lessons: [ObjectId] (ref: Content)
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## Testing with Postman

1. **Public Routes**: No headers required
2. **Private Routes**: Add mock authentication header (for development)
   ```
   X-Mock-Auth: true
   ```

## Development Notes

- Currently using mock authentication for development
- File uploads use Cloudinary for image storage
- All timestamps are in ISO format
- Pagination is 0-based for skip calculation
- Search is case-insensitive
- Role-based access control is implemented 