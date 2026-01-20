# Authentication System

A Node.js authentication system with JWT tokens and role-based access control (RBAC).

## Features

- User registration with password hashing (bcrypt)
- Login with JWT token generation
- Role-based access control (user, manager, admin)
- Department tracking for users
- Protected routes middleware
- MySQL database integration

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

Run the SQL schema to create the database and tables:

```bash
mysql -u root -p < schema.sql
```

Or manually execute the contents of `schema.sql` in your MySQL client.

### 3. Configure Environment

Edit `.env` file with your database credentials and JWT secret:

```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=auth_db
JWT_SECRET=your_secret_key_change_this
```

### 4. Start the Server

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

## API Endpoints

### Authentication

**Register User**
```
POST /register
Content-Type: application/json

{
  "username": "newuser",
  "password": "password123",
  "role": "user",
  "department": "Sales"
}
```

**Login**
```
POST /login
Content-Type: application/json

{
  "username": "newuser",
  "password": "password123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Protected Routes

**Get Profile** (requires authentication)
```
GET /profile
Authorization: Bearer <token>
```

**Admin Panel** (requires admin role)
```
GET /admin
Authorization: Bearer <token>
```

**Manager Panel** (requires manager or admin role)
```
GET /manager
Authorization: Bearer <token>
```

## Project Structure

```
auth_system/
├── server.js              # Main Express server
├── db.js                  # Database connection
├── package.json           # Dependencies
├── .env                   # Environment variables
├── schema.sql             # Database schema
├── middleware/
│   ├── auth.js            # JWT authentication middleware
│   └── role.js            # Role-based access control middleware
└── README.md              # This file
```

## Middleware

### Authentication (auth.js)

Verifies JWT token and attaches decoded user data to request object.

### Role-Based Access (role.js)

Restricts access to routes based on user role.

Usage:
```javascript
app.get('/admin', authMiddleware, roleMiddleware('admin'), (req, res) => {
  // Only admins can access
});
```

## Security Notes

- Change `JWT_SECRET` in `.env` to a strong random value
- Use HTTPS in production
- Implement rate limiting for login attempts
- Add CORS configuration as needed
- Validate all user inputs
- Store sensitive data securely

## Development

Install nodemon for development:
```bash
npm install --save-dev nodemon
```

Then run:
```bash
npm run dev
```
