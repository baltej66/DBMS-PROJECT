# 📁 Complete Project File Structure

## Directory Tree

```
movie-ticket-booking/
│
├── 📄 README.md                      # Main project documentation
├── 📄 QUICK_START.txt               # Quick setup instructions  
├── 📄 DBMS_CONCEPTS.md              # DBMS theory & implementation
├── 📄 API_TESTING.md                # API endpoints for testing
│
├── 📁 backend/
│   │
│   ├── 📄 server.js                 # Express server entry point
│   ├── 📄 package.json              # Node.js dependencies
│   ├── 📄 .env                      # Environment variables
│   ├── 📄 .gitignore                # Git ignore patterns
│   │
│   ├── 📁 config/
│   │   └── 📄 database.js           # MySQL connection pool
│   │
│   ├── 📁 controllers/
│   │   ├── 📄 userController.js     # User signup/login logic
│   │   ├── 📄 movieController.js    # Movie CRUD operations
│   │   ├── 📄 showController.js     # Show management
│   │   ├── 📄 bookingController.js  # Booking creation & cancellation
│   │   └── 📄 adminController.js    # Admin dashboard logic
│   │
│   ├── 📁 routes/
│   │   ├── 📄 userRoutes.js         # User endpoints
│   │   ├── 📄 movieRoutes.js        # Movie endpoints
│   │   ├── 📄 showRoutes.js         # Show endpoints
│   │   ├── 📄 bookingRoutes.js      # Booking endpoints
│   │   └── 📄 adminRoutes.js        # Admin endpoints
│   │
│   └── 📁 middleware/
│       └── 📄 auth.js               # JWT auth & admin middleware
│
├── 📁 frontend/
│   │
│   ├── 📄 index.html                # Home - Movie listing
│   ├── 📄 login.html                # User login page
│   ├── 📄 signup.html               # User registration page
│   ├── 📄 booking.html              # Ticket booking page
│   ├── 📄 bookings.html             # Booking history page
│   ├── 📄 admin.html                # Admin dashboard
│   ├── 📄 profile.html              # User profile page
│   │
│   ├── 📁 css/
│   │   └── 📄 style.css             # Custom styles (2000+ lines)
│   │
│   └── 📁 js/
│       ├── 📄 config.js             # API configuration & utilities
│       ├── 📄 auth.js               # Login/signup logic
│       ├── 📄 movies.js             # Movies page logic
│       ├── 📄 booking.js            # Booking page logic
│       ├── 📄 bookings.js           # Booking history logic
│       ├── 📄 admin.js              # Admin panel logic
│       └── 📄 profile.js            # Profile page logic
│
└── 📁 database/
    └── 📄 schema.sql                # MySQL schema with sample data
```

## File Descriptions

### Backend Files

#### Core Server Files
- **server.js** (175 lines)
  - Express app setup
  - Middleware configuration (CORS, body-parser)
  - Route mounting
  - Error handling
  - Server startup on port 5000

- **package.json** (24 lines)
  - Dependencies: express, mysql2, jsonwebtoken, bcryptjs, cors
  - Dev dependency: nodemon
  - Scripts: start, dev

- **.env** (7 lines)
  - Database connection details
  - JWT secret key
  - Port configuration

#### Configuration
- **config/database.js** (13 lines)
  - MySQL connection pool
  - Connection pooling settings
  - Error handling

#### Controllers (Business Logic)
- **controllers/userController.js** (75 lines)
  - signup() - User registration with password hashing
  - login() - User authentication with JWT
  - getProfile() - Fetch user profile

- **controllers/movieController.js** (73 lines)
  - getAllMovies() - List all active movies
  - getMovieById() - Get single movie details
  - createMovie() - Add new movie (admin)
  - updateMovie() - Edit movie (admin)
  - deleteMovie() - Soft delete movie (admin)

- **controllers/showController.js** (92 lines)
  - getAllShows() - List shows with filters
  - getShowById() - Get show with seats
  - createShow() - Create show and generate seats (admin)
  - cancelShow() - Cancel show (admin)

- **controllers/bookingController.js** (130 lines)
  - createBooking() - Book seats with transaction
  - getUserBookings() - Get user's booking history
  - getBookingById() - Get specific booking
  - cancelBooking() - Cancel booking and refund seats

- **controllers/adminController.js** (78 lines)
  - getDashboardStats() - Statistics cards
  - getAllUsers() - List all users
  - getAllTheaters() - List all theaters
  - createTheater() - Add new theater
  - getAllBookings() - List all bookings
  - getRevenueReport() - Revenue by movie

#### Routes (API Endpoints)
- **routes/userRoutes.js** (13 lines)
  - POST /api/users/signup
  - POST /api/users/login
  - GET /api/users/profile

- **routes/movieRoutes.js** (15 lines)
  - GET /api/movies
  - GET /api/movies/:id
  - POST /api/movies (admin)
  - PUT /api/movies/:id (admin)
  - DELETE /api/movies/:id (admin)

- **routes/showRoutes.js** (15 lines)
  - GET /api/shows
  - GET /api/shows/:id
  - POST /api/shows (admin)
  - DELETE /api/shows/:id (admin)

- **routes/bookingRoutes.js** (13 lines)
  - POST /api/bookings
  - GET /api/bookings
  - GET /api/bookings/:id
  - DELETE /api/bookings/:id

- **routes/adminRoutes.js** (13 lines)
  - All admin endpoints with auth middleware

#### Middleware
- **middleware/auth.js** (30 lines)
  - authMiddleware() - JWT verification
  - adminMiddleware() - Role checking

### Frontend Files

#### HTML Pages
- **index.html** (80 lines)
  - Navigation bar with user dropdown
  - Hero section
  - Movie grid with search
  - Responsive layout

- **login.html** (60 lines)
  - Email/password login form
  - Demo credentials display
  - Error messages
  - Signup link

- **signup.html** (72 lines)
  - Registration form with 5 fields
  - Password confirmation
  - Email duplicate check
  - Login link

- **booking.html** (120 lines)
  - Movie & show details
  - Interactive seat selection
  - Booking summary sidebar
  - Confirmation modal

- **bookings.html** (73 lines)
  - List all user bookings
  - Seat details
  - Booking status
  - Cancel booking option

- **admin.html** (180 lines)
  - Dashboard with 4 statistics cards
  - 5 tabs: Movies, Shows, Theaters, Bookings, Revenue
  - Modals for adding data
  - Tables for displaying data

- **profile.html** (60 lines)
  - User profile information
  - Role display
  - Member since date

#### CSS
- **css/style.css** (650 lines)
  - Complete custom styling
  - Responsive design
  - Animations & transitions
  - Component styles
  - Mobile-first approach

#### JavaScript
- **js/config.js** (32 lines)
  - API_BASE_URL configuration
  - apiCall() - Unified API wrapper
  - Utility functions (formatDate, formatTime)
  - Error handling

- **js/auth.js** (125 lines)
  - isLoggedIn() - Check authentication
  - getCurrentUser() - Get stored user
  - logout() - Clear session
  - protectPage() - Redirect if not logged in
  - handleLogin() - Process login
  - handleSignup() - Process registration

- **js/movies.js** (75 lines)
  - loadMovies() - Fetch and display movies
  - goToBooking() - Navigate to booking page
  - Date filtering logic

- **js/booking.js** (185 lines)
  - loadBookingPage() - Initialize page
  - loadShows() - Get available shows
  - selectShow() - Choose specific show
  - loadSeats() - Display seat grid
  - toggleSeatSelection() - Select/deselect seat
  - updateBookingSummary() - Update total price
  - confirmBooking() - Submit booking

- **js/bookings.js** (65 lines)
  - loadUserBookings() - Fetch user's bookings
  - cancelBooking() - Cancel with confirmation
  - Display booking details

- **js/admin.js** (260 lines)
  - loadDashboardStats() - Get statistics
  - loadAdminMovies() - Display movies table
  - loadAdminShows() - Display shows table
  - loadAdminTheaters() - Display theaters table
  - loadAdminBookings() - Display bookings table
  - loadRevenueReport() - Display revenue table
  - addMovie() - Create new movie
  - addShow() - Create new show
  - addTheater() - Create new theater

- **js/profile.js** (22 lines)
  - loadUserProfile() - Fetch and display profile

### Database File

- **database/schema.sql** (450 lines)
  - 9 table definitions
  - Primary keys, foreign keys, indexes
  - Check constraints, enums
  - Sample data (3 users, 3 theaters, 3 movies)

### Documentation Files

- **README.md** (400 lines)
  - Project overview
  - Features list
  - Installation instructions
  - API documentation
  - Database schema explanation
  - DBMS concepts covered

- **QUICK_START.txt** (200 lines)
  - Step-by-step setup guide
  - Common issues & solutions
  - Default credentials
  - Feature checklist

- **DBMS_CONCEPTS.md** (500 lines)
  - 10 DBMS concepts with code examples
  - ER diagram
  - SQL queries explained
  - Viva question answers

- **API_TESTING.md** (150 lines)
  - All API endpoints
  - Example requests/responses
  - Authentication details
  - Testing instructions

## Statistics

### Code Lines
- Backend Controllers: ~450 lines
- Backend Routes: ~70 lines  
- Backend Middleware: ~30 lines
- Frontend HTML: ~500 lines
- Frontend CSS: ~650 lines
- Frontend JavaScript: ~730 lines
- Database Schema: ~450 lines
- **Total: ~3,000+ lines of code**

### Database
- 9 Tables
- 50+ Columns total
- Foreign key relationships
- 3 Sample users
- 3 Sample movies
- 3 Sample theaters

### API Endpoints
- 20+ REST endpoints
- Authentication & authorization
- CRUD operations
- Admin functionality

### Features Implemented
- ✓ User Authentication (JWT)
- ✓ Movie Management
- ✓ Show Creation & Management
- ✓ Seat Booking System
- ✓ Booking History
- ✓ Admin Dashboard
- ✓ Revenue Reports
- ✓ Responsive UI

## Technology Stack

| Component | Technology |
|-----------|-----------|
| Backend   | Node.js, Express.js |
| Database  | MySQL |
| Frontend  | HTML5, CSS3, JavaScript |
| UI Framework | Bootstrap 5 |
| Authentication | JWT, bcryptjs |
| API Communication | REST, Fetch API |
| Styling | Custom CSS |

## File Sizes (Approximate)

- server.js: 5 KB
- All controllers: 18 KB
- All routes: 3 KB
- All middleware: 1 KB
- Database schema: 12 KB
- index.html: 3 KB
- booking.html: 5 KB
- admin.html: 8 KB
- style.css: 25 KB
- All JS files: 35 KB
- **Total: ~120 KB (excluding node_modules)**

## Key Features by File

| Feature | Files |
|---------|-------|
| User Auth | auth.js, userController.js, middleware/auth.js |
| Movies | movieController.js, movies.html, movies.js |
| Bookings | bookingController.js, booking.html, booking.js |
| Admin | adminController.js, admin.html, admin.js |
| Database | schema.sql, database.js |
| Styling | style.css, Bootstrap 5 CDN |

