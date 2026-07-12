# 🎬 Movie Ticket Booking System

A complete full-stack application for booking movie tickets. Built with Node.js + Express backend, MySQL database, and HTML/CSS/JavaScript frontend.

## 📋 Features

### User Features
- ✅ User Registration & Login (with JWT authentication)
- ✅ Browse all movies with filters
- ✅ View movie details and showtimes
- ✅ Interactive seat selection
- ✅ Book tickets with real-time seat availability
- ✅ View booking history
- ✅ Cancel bookings
- ✅ User profile management

### Admin Features
- ✅ Dashboard with statistics
- ✅ Add/Edit movies
- ✅ Create shows (movie + theater + timing)
- ✅ Manage theaters
- ✅ View all bookings
- ✅ Revenue reports by movie
- ✅ Real-time seat management

## 🗂️ Project Structure

```
movie-ticket-booking/
├── backend/
│   ├── config/
│   │   └── database.js           # MySQL connection configuration
│   ├── controllers/
│   │   ├── userController.js     # User signup/login logic
│   │   ├── movieController.js    # Movie management
│   │   ├── showController.js     # Show management
│   │   ├── bookingController.js  # Booking logic
│   │   └── adminController.js    # Admin dashboard
│   ├── middleware/
│   │   └── auth.js               # JWT authentication middleware
│   ├── routes/
│   │   ├── userRoutes.js         # User endpoints
│   │   ├── movieRoutes.js        # Movie endpoints
│   │   ├── showRoutes.js         # Show endpoints
│   │   ├── bookingRoutes.js      # Booking endpoints
│   │   └── adminRoutes.js        # Admin endpoints
│   ├── .env                       # Environment variables
│   ├── package.json              # Node.js dependencies
│   └── server.js                 # Express server setup
├── frontend/
│   ├── css/
│   │   └── style.css             # Custom styles
│   ├── js/
│   │   ├── config.js             # API configuration
│   │   ├── auth.js               # Authentication logic
│   │   ├── movies.js             # Movies page logic
│   │   ├── booking.js            # Booking page logic
│   │   ├── bookings.js           # Booking history logic
│   │   ├── admin.js              # Admin panel logic
│   │   └── profile.js            # Profile page logic
│   ├── index.html                # Home page
│   ├── login.html                # Login page
│   ├── signup.html               # Signup page
│   ├── booking.html              # Booking page
│   ├── bookings.html             # My bookings page
│   ├── admin.html                # Admin dashboard
│   └── profile.html              # User profile
└── database/
    └── schema.sql                # MySQL database schema
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server
- npm or yarn

### Step 1: Database Setup

1. Open MySQL command line or MySQL Workbench
2. Run the SQL schema:

```bash
# Open MySQL
mysql -u root -p

# Create database and tables
source /path/to/database/schema.sql
```

Or copy the content of `database/schema.sql` and execute in MySQL.

### Step 2: Backend Setup

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables - Edit `.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=movie_ticket_db
JWT_SECRET=your_secret_key
PORT=5000
```

4. Start the server:
```bash
npm start

# Or with nodemon for development
npm run dev
```

Server runs on `http://localhost:5000`

### Step 3: Frontend Setup

1. Navigate to frontend folder:
```bash
cd frontend
```

2. Update API URL in `js/config.js` if needed (default: `http://localhost:5000/api`)

3. Open `index.html` in your browser or use a local server:
```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx http-server
```

Access frontend on `http://localhost:8000`

## 📊 Database Schema

### Tables

1. **users** - User account information
   - user_id, name, email, password, phone, role, created_at

2. **movies** - Movie details
   - movie_id, title, genre, description, duration, release_date, language, rating

3. **theaters** - Cinema theaters
   - theater_id, name, location, city, total_seats, phone, email

4. **shows** - Movie showings
   - show_id, movie_id, theater_id, show_date, show_time, ticket_price, available_seats

5. **seats** - Individual seats in shows
   - seat_id, show_id, seat_number, row_letter, seat_status

6. **bookings** - Customer bookings
   - booking_id, user_id, show_id, booking_date, total_price, number_of_seats, booking_status

7. **booking_details** - Individual seats in a booking
   - detail_id, booking_id, seat_id, seat_number, price

8. **payments** - Payment information
   - payment_id, booking_id, amount, payment_method, transaction_id

9. **reviews** - Movie reviews
   - review_id, user_id, movie_id, rating, comment

## 🔑 API Endpoints

### User Routes
- `POST /api/users/signup` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile (protected)

### Movie Routes
- `GET /api/movies` - Get all movies
- `GET /api/movies/:id` - Get movie by ID
- `POST /api/movies` - Create movie (admin)
- `PUT /api/movies/:id` - Update movie (admin)
- `DELETE /api/movies/:id` - Delete movie (admin)

### Show Routes
- `GET /api/shows` - Get all shows with filters
- `GET /api/shows/:id` - Get show with seats
- `POST /api/shows` - Create show (admin)
- `DELETE /api/shows/:id` - Cancel show (admin)

### Booking Routes
- `POST /api/bookings` - Create new booking (protected)
- `GET /api/bookings` - Get user bookings (protected)
- `GET /api/bookings/:id` - Get booking details (protected)
- `DELETE /api/bookings/:id` - Cancel booking (protected)

### Admin Routes
- `GET /api/admin/stats/dashboard` - Dashboard statistics (admin)
- `GET /api/admin/users/all` - Get all users (admin)
- `GET /api/admin/theaters/all` - Get all theaters (admin)
- `POST /api/admin/theaters/create` - Create theater (admin)
- `GET /api/admin/bookings/all` - Get all bookings (admin)
- `GET /api/admin/report/revenue` - Revenue report (admin)

## 👥 Demo Credentials

### Customer
- Email: `john@example.com`
- Password: `123456`

### Admin
- Email: `admin@movieticket.com`
- Password: `123456`

## 🎓 Key Concepts for DBMS Viva

### Relational Database Design
- **Normalization**: Tables are normalized to 3NF
- **Foreign Keys**: Used for referential integrity
- **Primary Keys**: Unique identification for records
- **Indexes**: Performance optimization with indexes on frequently used columns

### Transactions
- Booking creation uses transactions to ensure atomicity
- Seat status updates and booking records are created together
- Rollback on any failure maintains data consistency

### Queries
- **JOIN Operations**: Movies with shows and theaters
- **Aggregate Functions**: COUNT, SUM for statistics
- **Filtering**: WHERE clauses with multiple conditions
- **Sorting**: ORDER BY for chronological ordering

### Database Relationships
- One-to-Many: Users to Bookings, Movies to Shows
- Many-to-Many: Bookings to Seats (through booking_details)

## 🔐 Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Authentication**: Token-based authentication
- **CORS**: Cross-Origin Resource Sharing enabled
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries using prepared statements
- **Protected Routes**: Authentication and authorization middleware

## 📱 Responsive Design

- Mobile-friendly interface
- Bootstrap 5 framework
- Adaptive layouts for all screen sizes
- Touch-friendly buttons and controls

## 🎨 UI Features

- Modern gradient design
- Smooth animations and transitions
- Interactive seat selection with visual feedback
- Real-time availability updates
- Toast notifications for user actions

## 🛠️ Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL2** - Database connector
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin support

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling
- **JavaScript (ES6)** - Interactivity
- **Bootstrap 5** - UI framework
- **Fetch API** - HTTP requests

### Database
- **MySQL** - Relational database

## 📝 Important Notes

1. **Password Hashing**: Passwords are hashed using bcryptjs before storage
2. **JWT Token**: Set custom secret in `.env` for production
3. **CORS**: Configure allowed origins in production
4. **Database Transactions**: Used for complex operations to ensure data consistency
5. **Seat Management**: Seats are automatically created when a show is added

## 🔧 Troubleshooting

### Database Connection Error
- Ensure MySQL is running
- Check DB_USER and DB_PASSWORD in .env
- Verify database name is `movie_ticket_db`

### Port Already in Use
- Change PORT in .env
- Kill process: `lsof -ti:5000 | xargs kill -9`

### CORS Error
- Ensure backend is running on http://localhost:5000
- Frontend API URL matches backend URL

### Module Not Found
- Run `npm install` in backend folder
- Ensure all dependencies are installed

## 📚 Learning Resources

- **MySQL**: Database design, queries, transactions
- **Node.js**: Async operations, middleware, error handling
- **REST API**: HTTP methods, status codes, request/response
- **Authentication**: JWT, tokens, session management
- **Frontend**: DOM manipulation, async JavaScript, event handling

## 🎯 DBMS Viva Topics Covered

✓ Relational Database Design
✓ Normalization (1NF, 2NF, 3NF)
✓ SQL Queries (SELECT, JOIN, INSERT, UPDATE, DELETE)
✓ Transactions and ACID properties
✓ Indexes and Query Optimization
✓ Foreign Keys and Referential Integrity
✓ Aggregation and Grouping
✓ Data Types and Constraints
✓ Relationships (One-to-Many, Many-to-Many)
✓ Database Performance Optimization

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Support

For questions or issues, please refer to the code comments or contact your DBMS instructor.

---

**Happy Booking! 🎬🍿**
