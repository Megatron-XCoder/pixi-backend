# Pixisphere Backend API

## 🌟 Overview

Pixisphere is a role-based, AI-powered photography marketplace backend system that connects clients with verified photographers across India. The system features secure authentication, multi-role user management, smart lead distribution, partner verification workflows, and comprehensive admin controls.

## 🚀 Features

- **JWT-based Authentication & Authorization** with three distinct roles: `client`, `partner`, `admin`
- **OTP-based Account Verification** with SMS and email support (mocked for development)
- **Secure Password Reset** with OTP verification
- **Partner Onboarding & Verification Workflow** with admin approval/rejection system
- **Smart Inquiry/Lead Management** with automatic partner matching and assignment
- **Portfolio Management** with CRUD operations and custom ordering
- **Admin Dashboard** with comprehensive statistics and moderation tools
- **Enhanced Security** with OTP verification for sensitive admin operations
- **Rate Limiting & Security** with Helmet.js and express-rate-limit
- **Data Validation** with express-validator
- **MongoDB Integration** with Mongoose ODM

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Postman (for API testing)

## 🛠️ Installation & Setup

### Option 1: Traditional Setup

1. **Clone and Navigate**
   ```bash
   cd backend-task
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/pixisphere
   JWT_SECRET=secure_jwt_secret_key
   JWT_EXPIRE=7d
   ```

4. **Start MongoDB**
   Ensure MongoDB is running on your system

5. **Run the Application**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

### Option 2: Docker Setup (Recommended)

1. **Prerequisites**
   - Docker and Docker Compose installed
   - Git (to clone the repository)

2. **Quick Start**
   ```bash
   # Clone the repository
   git clone <repository-url>
   cd backend-task
   
   # Start the complete stack (API + MongoDB + Admin UI)
   docker-compose up -d
   ```

3. **Using the Deployment Scripts**
   
   **For Windows:**
   ```cmd
   # Start all services
   docker-deploy.bat start
   
   # View logs
   docker-deploy.bat logs
   
   # Stop services
   docker-deploy.bat stop
   
   # Clean everything
   docker-deploy.bat cleanup
   ```
   
   **For Linux/Mac:**
   ```bash
   # Make script executable
   chmod +x docker-deploy.sh
   
   # Start all services
   ./docker-deploy.sh start
   
   # View logs
   ./docker-deploy.sh logs
   
   # Stop services
   ./docker-deploy.sh stop
   
   # Clean everything
   ./docker-deploy.sh cleanup
   ```

4. **Access the Services**
   - **Backend API**: http://localhost:3000
   - **Health Check**: http://localhost:3000/health
   - **MongoDB Admin UI**: http://localhost:8081 (admin/admin)
   - **API Documentation**: Import `Pixisphere_API_Collection.postman_collection.json` to Postman

5. **Environment Configuration for Docker**
   - Copy `.env.example` to `.env` and modify as needed
   - For production, update JWT_SECRET and database credentials
   - Set MOCK_OTP=false for production SMS/Email integration

## 🐳 Docker Architecture

The Docker setup includes:

- **pixisphere-api**: Node.js backend application
- **mongodb**: MongoDB database with persistence
- **mongo-express**: Web-based MongoDB admin interface

### Docker Files

- `Dockerfile`: Multi-stage build for production-ready API container
- `docker-compose.yml`: Complete stack orchestration
- `.dockerignore`: Optimized build context
- `mongo-init.js`: Database initialization with indexes
- `docker-deploy.sh/.bat`: Deployment automation scripts

### Container Features

- **Security**: Non-root user, security scanning ready
- **Health Checks**: Built-in container health monitoring
- **Data Persistence**: MongoDB data volume persistence
- **Environment Variables**: Configurable through .env file
- **Logging**: Centralized logging with Docker logs
- **Auto-restart**: Containers restart automatically on failure

### Production Deployment

```bash
# Build for production
docker build -t pixisphere-backend:prod .

# Run with environment variables
docker run -d \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e MONGODB_URI=mongodb://your-prod-db:27017/pixisphere \
  -e JWT_SECRET=your-production-secret \
  pixisphere-backend:prod
```

## 🔧 Traditional Setup

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Authentication Endpoints

#### POST `/api/auth/signup`
Register a new user (client, partner, or admin) - **Now requires OTP verification**

**Client Signup:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+919876543210",
  "role": "client",
  "city": "Mumbai"
}
```

**Response:**
```json
{
  "message": "User created successfully. Please verify your phone number with the OTP sent.",
  "userId": "user_id_here",
  "otpSent": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "client",
    "otpVerified": false
  }
}
```

#### POST `/api/auth/verify-otp`
Verify account with OTP (required after signup)
```json
{
  "userId": "user_id_from_signup",
  "otp": "123456"
}
```

#### POST `/api/auth/resend-otp`
Resend OTP if not received
```json
{
  "userId": "user_id_from_signup"
}
```

#### POST `/api/auth/login`
Login with email/password (requires OTP verification)
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Note:** If account is not OTP verified, login will return:
```json
{
  "error": "Account not verified. Please verify your account with OTP.",
  "requiresOTPVerification": true,
  "userId": "user_id"
}
```

#### POST `/api/auth/forgot-password`
Request password reset OTP
```json
{
  "email": "user@example.com"
}
```

#### POST `/api/auth/reset-password`
Reset password with OTP
```json
{
  "userId": "user_id",
  "otp": "123456",
  "newPassword": "newPassword123"
}
```

#### GET `/api/auth/profile`
Get current user profile (requires authentication)

### Client Endpoints (Role: client)

#### POST `/api/inquiry`
Create a new service inquiry
```json
{
  "category": "wedding",
  "eventDate": "2024-06-15T10:00:00.000Z",
  "budget": {
    "min": 50000,
    "max": 100000
  },
  "city": "Mumbai",
  "description": "Looking for a wedding photographer",
  "referenceImageUrl": "https://example.com/reference.jpg"
}
```

#### GET `/api/inquiry`
Get all inquiries by the authenticated client

#### GET `/api/inquiry/:id`
Get specific inquiry details

### Partner Endpoints (Role: partner)

#### GET `/api/partner/profile`
Get partner profile and business details

#### PUT `/api/partner/profile`
Update partner profile
```json
{
  "businessName": "Updated Studio Name",
  "services": ["wedding", "portrait", "event", "maternity"],
  "experience": 6
}
```

#### GET `/api/partner/leads`
Get all assigned leads/inquiries

#### POST `/api/partner/leads/:inquiryId/respond`
Respond to a lead
```json
{
  "message": "I would love to photograph your event!",
  "quotedPrice": 75000
}
```

#### Portfolio Management
- `POST /api/partner/portfolio` - Add portfolio item
- `GET /api/partner/portfolio` - Get all portfolio items
- `PUT /api/partner/portfolio/:id` - Update portfolio item
- `DELETE /api/partner/portfolio/:id` - Delete portfolio item
- `PUT /api/partner/portfolio/reorder` - Reorder portfolio items

### Admin Endpoints (Role: admin)

#### GET `/api/admin/stats`
Get dashboard statistics
```json
{
  "stats": {
    "totalClients": 150,
    "totalPartners": 75,
    "pendingVerifications": 12,
    "totalInquiries": 200
  }
}
```

#### GET `/api/admin/verifications`
Get all pending partner verifications

#### PUT `/api/admin/verify/:id`
Approve or reject partner verification
```json
{
  "status": "verified", // or "rejected"
  "comment": "All documents verified successfully!"
}
```

#### GET `/api/admin/partners`
Get all partners

#### PUT `/api/admin/partners/:id/feature`
Feature/unfeature a partner
```json
{
  "featured": true
}
```

#### GET `/api/admin/inquiries`
Get all inquiries in the system

## 🔐 Authentication & Authorization

### OTP-Based Security System

**Two-Factor Authentication Flow:**
1. **Signup** → User provides details
2. **OTP Generation** → System sends 6-digit OTP via SMS & Email (mocked)
3. **OTP Verification** → User verifies with OTP to activate account
4. **Login** → Only OTP-verified users can login
5. **Admin Protection** → Admin routes require additional OTP verification

### OTP Features:
- **6-digit numeric codes** with 5-minute expiry
- **Dual delivery**: SMS and Email (mocked for development)
- **Resend functionality** for failed deliveries
- **Password reset** with OTP verification
- **Admin route protection** with mandatory OTP verification

### Token-Based Access Control:
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Role-based Access Control:
- **Client**: Can create inquiries and view their own data (requires OTP verification)
- **Partner**: Can manage profile, portfolio, and respond to leads (requires OTP verification)
- **Admin**: Full system access with mandatory OTP verification for all operations

## 🧪 Testing with Postman

### Import the Collection
1. Open Postman
2. Click "Import" → "Upload Files"
3. Select `Pixisphere_API_Collection.postman_collection.json`

### Testing Workflow
1. **Create Users**: Run signup requests for client, partner, and admin
2. **Verify OTP**: Use the mocked OTP "123456" to verify each account
3. **Login**: Use login endpoints to get tokens (automatically saved to variables)
4. **Client Flow**: Create inquiries and view responses
5. **Partner Flow**: View assigned leads, respond to inquiries, manage portfolio
6. **Admin Flow**: Verify partners, view statistics, manage system (requires OTP verification)

### OTP Testing Notes:
- **Default OTP**: Use "123456" for all OTP verifications in development
- **OTP Logs**: Check console for mocked SMS/Email OTP delivery logs
- **Account Verification**: All users must verify OTP before accessing protected routes
- **Admin Security**: Admin operations require additional OTP verification

### Collection Features
- **Auto Token Management**: Tokens are automatically saved and used
- **Variable Storage**: IDs are stored for cross-request usage
- **Pre-request Scripts**: Set appropriate tokens before requests
- **Test Scripts**: Extract and save response data

## 🏗️ Project Structure

```
backend-task/
├── app.js                 # Main application file
├── package.json          # Dependencies and scripts
├── .env                  # Environment variables
├── config/
│   ├── database.js       # MongoDB connection
│   └── jwt.js           # JWT utilities
├── controllers/
│   ├── authController.js     # Authentication logic
│   ├── partnerController.js  # Partner management
│   ├── portfolioController.js # Portfolio operations
│   ├── inquiryController.js  # Lead/inquiry handling
│   └── adminController.js    # Admin operations
├── middlewares/
│   ├── auth.js          # Authentication & authorization
│   ├── validation.js    # Input validation
│   └── rateLimiter.js   # Rate limiting
├── models/
│   ├── User.js          # User schema
│   ├── Partner.js       # Partner business details
│   ├── Portfolio.js     # Portfolio items
│   └── Inquiry.js       # Service inquiries
└── routes/
    ├── auth.js          # Authentication routes
    ├── partner.js       # Partner routes
    ├── inquiry.js       # Inquiry routes
    └── admin.js         # Admin routes
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 3000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/pixisphere |
| `JWT_SECRET` | JWT signing secret | secure_jwt_secret_key |
| `JWT_EXPIRE` | Token expiration time | 7d |

## 🛡️ Security Features

- **JWT Authentication** with secure token generation
- **Password Hashing** using bcryptjs
- **Rate Limiting** to prevent abuse
- **Helmet.js** for security headers
- **Input Validation** with express-validator
- **Role-based Authorization** for protected routes

## 📝 Data Models

### User Model
- Basic user information (name, email, password, role)
- Support for client, partner, and admin roles
- Password hashing and comparison methods

### Partner Model
- Extended business information for partners
- Verification status tracking
- Service categories and experience
- Rating and booking statistics

### Inquiry Model
- Client service requests
- Automatic partner assignment based on services and location
- Response tracking and status management

### Portfolio Model
- Partner's work showcase
- Categorized by service type
- Custom ordering with index field

## 🚀 Deployment Notes

For production deployment:
1. Set `NODE_ENV=production`
2. Use a cloud MongoDB service (MongoDB Atlas)
3. Set strong, unique `JWT_SECRET`
4. Configure CORS for your frontend domain
5. Enable HTTPS
6. Set up proper logging and monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team

---

**Built with ❤️ for the photography community**