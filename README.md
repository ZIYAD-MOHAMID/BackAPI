# Blog Backend API

A comprehensive backend API for a blog application built with Node.js, Express.js, and MongoDB. This project includes user authentication, blog management, booking system, product management, and payment processing.

## 🚀 Features

- **Authentication & Authorization**
  - User registration and login
  - JWT-based authentication
  - Email verification
  - Password reset functionality
  - Role-based access control (user, admin, moderator)
  - Account lockout after failed attempts

- **Blog Management**
  - CRUD operations for blog posts
  - Rich text content support
  - Categories and tags
  - Featured images
  - Draft/Published status
  - Like/Unlike functionality
  - View tracking
  - SEO-friendly URLs (slugs)

- **User System**
  - User profiles with avatars
  - Bio and personal information
  - Account management

- **Booking System** (Ready for implementation)
  - Service booking functionality
  - Calendar integration
  - Booking status management

- **Product Management** (Ready for implementation)
  - Digital and physical products
  - Inventory management
  - Product reviews and ratings

- **Payment Processing** (Ready for implementation)
  - Stripe integration
  - Order management
  - Refund handling

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Email:** Nodemailer
- **File Upload:** Multer
- **Security:** Helmet, bcryptjs, CORS
- **Validation:** Joi
- **Testing:** Jest & Supertest
- **Development:** Nodemon, Prettier

## 📁 Project Structure

```
backend/
├── config/
│   ├── db.config.js          # Database configuration
│   └── env.config.js          # Environment variables configuration
├── controllers/
│   ├── auth.controller.js     # Authentication controller
│   ├── blog.controller.js     # Blog-related logic
│   ├── booking.controller.js  # Booking-related logic
│   ├── product.controller.js  # Product-related logic
│   └── payment.controller.js  # Payment-related logic
├── middleware/
│   ├── auth.middleware.js     # Authentication & authorization middleware
│   └── error.middleware.js    # Global error handling
├── models/
│   ├── user.model.js         # User schema and model
│   ├── blog.model.js         # Blog schema and model
│   ├── booking.model.js      # Booking schema and model
│   ├── product.model.js      # Product schema and model
│   └── payment.model.js      # Payment schema and model
├── routes/
│   ├── auth.routes.js        # Authentication routes
│   ├── blog.routes.js        # Blog routes
│   ├── booking.routes.js     # Booking routes
│   ├── product.routes.js     # Product routes
│   └── payment.routes.js     # Payment routes
├── services/
│   ├── email.service.js      # Email service
│   └── payment.service.js    # Payment gateway integration
├── utils/
│   ├── logger.js            # Logging utility
│   ├── email.utils.js       # Email utilities
│   └── payment.utils.js     # Payment utilities
├── views/
│   └── emails/
│       └── resetPassword.html # Email template for password reset
├── app.js                   # Main application entry point
├── server.js               # Express server setup
├── package.json            # Project dependencies
├── .env                    # Environment variables
├── .gitignore             # Git ignore rules
└── .prettierrc            # Prettier configuration
```

## 🔧 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   Update the `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=3000
   
   # Database
   MONGODB_URI=mongodb://localhost:27017/blogapp
   
   # JWT
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d
   
   # Email Configuration
   EMAIL_SERVICE=gmail
   EMAIL_USERNAME=your_email@gmail.com
   EMAIL_PASSWORD=your_email_password
   EMAIL_FROM=noreply@blogapp.com
   
   # Payment (Stripe)
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system.

5. **Run the application**
   
   Development mode:
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password/:token` - Reset password
- `GET /api/auth/verify-email/:token` - Verify email

### Blog Endpoints

- `GET /api/blogs` - Get all blogs (public)
- `GET /api/blogs/:id` - Get single blog
- `POST /api/blogs` - Create new blog (authenticated)
- `PUT /api/blogs/:id` - Update blog (authenticated)
- `DELETE /api/blogs/:id` - Delete blog (authenticated)
- `POST /api/blogs/:id/like` - Like/unlike blog (authenticated)
- `GET /api/blogs/featured` - Get featured blogs
- `GET /api/blogs/popular` - Get popular blogs
- `GET /api/blogs/user/my-blogs` - Get user's blogs (authenticated)

### Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error message",
  "errors": [] // Optional validation errors
}
```

### Success Responses

Successful responses follow this format:

```json
{
  "success": true,
  "message": "Operation successful", // Optional
  "data": {
    // Response data
  }
}
```

## 🧪 Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## 🔐 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Rate limiting
- CORS protection
- Helmet for security headers
- Input validation and sanitization
- Account lockout after failed login attempts
- Email verification for new accounts

## 🚀 Deployment

1. Set `NODE_ENV=production` in your environment
2. Configure production database URL
3. Set up email service credentials
4. Configure payment gateway keys
5. Deploy to your preferred platform (Heroku, AWS, DigitalOcean, etc.)

## 📝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🤝 Support

If you have any questions or need help with the setup, please create an issue in the repository.

---

## 🎯 Next Steps

To complete the implementation:

1. **Complete Controllers**: Implement booking, product, and payment controllers
2. **Add Validation**: Add input validation using Joi for all endpoints
3. **File Upload**: Implement image upload functionality for avatars and blog images
4. **Comments System**: Add comment functionality for blog posts
5. **Search & Filters**: Implement advanced search and filtering
6. **Admin Dashboard**: Create admin-specific endpoints for management
7. **API Documentation**: Generate comprehensive API docs using Swagger/OpenAPI
8. **Testing**: Write comprehensive test suites
9. **Performance**: Add caching and optimization
10. **Monitoring**: Add logging and monitoring tools
