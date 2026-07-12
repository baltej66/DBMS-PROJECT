# API Testing with Sample Requests

## 1. USER AUTHENTICATION

### Signup
POST http://localhost:5000/api/users/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456",
  "phone": "9876543210"
}

### Login
POST http://localhost:5000/api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "123456"
}

### Get Profile
GET http://localhost:5000/api/users/profile
Authorization: Bearer {token}

---

## 2. MOVIES

### Get All Movies
GET http://localhost:5000/api/movies

### Get Movie by ID
GET http://localhost:5000/api/movies/1

### Add Movie (Admin)
POST http://localhost:5000/api/movies
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "title": "The Matrix",
  "genre": "Sci-Fi",
  "description": "A computer hacker learns about reality",
  "duration": 136,
  "release_date": "1999-03-31",
  "language": "English",
  "rating": 8.7,
  "poster_url": "matrix.jpg"
}

### Update Movie (Admin)
PUT http://localhost:5000/api/movies/1
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "title": "The Matrix Updated",
  "genre": "Sci-Fi",
  "duration": 136,
  "language": "English",
  "rating": 8.7,
  "status": "active"
}

### Delete Movie (Admin)
DELETE http://localhost:5000/api/movies/1
Authorization: Bearer {admin_token}

---

## 3. SHOWS

### Get All Shows
GET http://localhost:5000/api/shows

### Get Shows with Filters
GET http://localhost:5000/api/shows?movie_id=1&theater_id=1&date=2024-06-01

### Get Show with Seats
GET http://localhost:5000/api/shows/1

### Add Show (Admin)
POST http://localhost:5000/api/shows
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "movie_id": 1,
  "theater_id": 1,
  "show_date": "2024-06-01",
  "show_time": "14:30",
  "ticket_price": 250,
  "total_seats": 150
}

### Cancel Show (Admin)
DELETE http://localhost:5000/api/shows/1
Authorization: Bearer {admin_token}

---

## 4. BOOKINGS

### Create Booking (User)
POST http://localhost:5000/api/bookings
Authorization: Bearer {user_token}
Content-Type: application/json

{
  "show_id": 1,
  "seat_ids": [1, 2, 3]
}

### Get User Bookings
GET http://localhost:5000/api/bookings
Authorization: Bearer {user_token}

### Get Booking Details
GET http://localhost:5000/api/bookings/1
Authorization: Bearer {user_token}

### Cancel Booking
DELETE http://localhost:5000/api/bookings/1
Authorization: Bearer {user_token}

---

## 5. ADMIN OPERATIONS

### Dashboard Statistics
GET http://localhost:5000/api/admin/stats/dashboard
Authorization: Bearer {admin_token}

### Get All Users
GET http://localhost:5000/api/admin/users/all
Authorization: Bearer {admin_token}

### Get All Theaters
GET http://localhost:5000/api/admin/theaters/all
Authorization: Bearer {admin_token}

### Create Theater
POST http://localhost:5000/api/admin/theaters/create
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "City Cinema",
  "location": "123 Main Street",
  "city": "Mumbai",
  "total_seats": 150,
  "phone": "9876543210",
  "email": "city@cinema.com"
}

### Get All Bookings
GET http://localhost:5000/api/admin/bookings/all
Authorization: Bearer {admin_token}

### Revenue Report
GET http://localhost:5000/api/admin/report/revenue
Authorization: Bearer {admin_token}

---

## NOTES

1. Replace {token} with actual JWT token from login response
2. Replace {admin_token} with token from admin login
3. Replace IDs (1, 2, 3) with actual database IDs
4. For testing in Postman, paste the token in Authorization tab
5. Content-Type should always be application/json for JSON payloads

