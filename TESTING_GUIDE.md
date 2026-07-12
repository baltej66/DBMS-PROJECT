# Testing Guide - Movie Ticket Booking System

## 🧪 How to Test the System

### 1. AUTOMATED TESTING (Postman/Thunder Client)

#### Setup Postman
1. Download Postman from https://www.postman.com/downloads/
2. Create a new collection called "Movie Booking"
3. Create a folder "Auth" for authentication endpoints

#### 2. TEST SEQUENCE

**STEP 1: User Registration**

```
POST /api/users/signup
URL: http://localhost:5000/api/users/signup
Body (JSON):
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "phone": "9876543210"
}
Expected: 201 Created
Response: { "message": "User created successfully", "user_id": 4 }
```

**STEP 2: User Login**

```
POST /api/users/login
URL: http://localhost:5000/api/users/login
Body (JSON):
{
  "email": "test@example.com",
  "password": "password123"
}
Expected: 200 OK
Response: {
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "user_id": 4, "name": "Test User", "role": "customer" }
}

💾 SAVE THIS TOKEN - You'll need it for next steps!
In Postman: Copy token value → Settings → Add to Auth Tab
```

**STEP 3: Get Movies**

```
GET /api/movies
URL: http://localhost:5000/api/movies
No authentication needed
Expected: 200 OK
Response: Array of movies [
  {
    "movie_id": 1,
    "title": "The Matrix",
    "genre": "Sci-Fi",
    "duration": 136,
    "rating": 8.7
  }
]
```

**STEP 4: Get Shows**

```
GET /api/shows?movie_id=1
URL: http://localhost:5000/api/shows?movie_id=1
No authentication needed
Expected: 200 OK
Response: Array of shows with available seats
```

**STEP 5: Get Show with Seats**

```
GET /api/shows/1
URL: http://localhost:5000/api/shows/1
Expected: 200 OK
Response: {
  "show": { show details },
  "seats": [
    { "seat_id": 1, "seat_number": "1", "row_letter": "A", "seat_status": "available" }
  ]
}
```

**STEP 6: Book Tickets**

```
POST /api/bookings
URL: http://localhost:5000/api/bookings
Headers: Authorization: Bearer {token}
Body (JSON):
{
  "show_id": 1,
  "seat_ids": [1, 2, 3]
}
Expected: 201 Created
Response: {
  "message": "Booking successful",
  "booking_id": 1,
  "total_price": 750
}
```

**STEP 7: Get Your Bookings**

```
GET /api/bookings
URL: http://localhost:5000/api/bookings
Headers: Authorization: Bearer {token}
Expected: 200 OK
Response: Array of your bookings with seat details
```

**STEP 8: Cancel Booking**

```
DELETE /api/bookings/1
URL: http://localhost:5000/api/bookings/1
Headers: Authorization: Bearer {token}
Expected: 200 OK
Response: { "message": "Booking cancelled successfully" }
```

## 🔐 ADMIN TESTING

**Login as Admin**

```
POST /api/users/login
Body:
{
  "email": "admin@movieticket.com",
  "password": "123456"
}
Response: Token for admin user (role: "admin")
```

**Get Dashboard Stats**

```
GET /api/admin/stats/dashboard
Headers: Authorization: Bearer {admin_token}
Expected: 200 OK
Response: {
  "total_users": 3,
  "total_movies": 3,
  "total_shows": 10,
  "total_bookings": 5,
  "total_revenue": 3750
}
```

**Add New Movie (Admin)**

```
POST /api/movies
Headers: Authorization: Bearer {admin_token}
Content-Type: application/json
Body:
{
  "title": "Inception",
  "genre": "Sci-Fi",
  "description": "Dream within a dream",
  "duration": 148,
  "release_date": "2010-07-16",
  "language": "English",
  "rating": 8.8,
  "poster_url": "inception.jpg"
}
Expected: 201 Created
Response: { "message": "Movie created successfully", "movie_id": 4 }
```

**Add Theater (Admin)**

```
POST /api/admin/theaters/create
Headers: Authorization: Bearer {admin_token}
Body:
{
  "name": "PVR Cinemas",
  "location": "Phoenix Mall",
  "city": "Bangalore",
  "total_seats": 200,
  "phone": "9876543212",
  "email": "pvr@cinema.com"
}
Expected: 201 Created
Response: { "message": "Theater created successfully", "theater_id": 4 }
```

**Create Show (Admin)**

```
POST /api/shows
Headers: Authorization: Bearer {admin_token}
Body:
{
  "movie_id": 1,
  "theater_id": 1,
  "show_date": "2024-06-01",
  "show_time": "14:30",
  "ticket_price": 250,
  "total_seats": 150
}
Expected: 201 Created
Response: { "message": "Show created successfully", "show_id": 4 }
```

**Get Revenue Report (Admin)**

```
GET /api/admin/report/revenue
Headers: Authorization: Bearer {admin_token}
Expected: 200 OK
Response: [
  {
    "title": "The Matrix",
    "total_bookings": 2,
    "total_seats_sold": 6,
    "total_revenue": 1500
  }
]
```

## 🌐 BROWSER TESTING (Manual)

### Test Flow 1: Complete Booking Journey

1. **Open login page**
   - URL: http://localhost:8000/login.html
   - Enter: john@example.com / 123456
   - Click Login

2. **Home page**
   - URL: http://localhost:8000/index.html
   - Should show movie listings
   - Click on a movie

3. **Booking page**
   - URL: http://localhost:8000/booking.html?movie_id=1
   - Select a show from dropdown
   - Click on available seats (green buttons)
   - Verify total price calculation
   - Click "Complete Booking"
   - Confirm in modal

4. **Booking confirmation**
   - Should redirect to bookings.html
   - Your booking should appear in list
   - Shows movie name, seats, price

5. **Cancel booking**
   - Click "Cancel Booking" button
   - Confirm cancellation
   - Booking status changes to "Cancelled"

### Test Flow 2: Admin Operations

1. **Login as Admin**
   - Email: admin@movieticket.com
   - Password: 123456

2. **Admin Dashboard**
   - URL: http://localhost:8000/admin.html
   - Should see 4 statistic cards
   - Try different tabs

3. **Add Movie**
   - Click "Movies" tab
   - Click "+ Add Movie"
   - Fill form and submit
   - New movie appears in table

4. **Add Theater**
   - Click "Theaters" tab
   - Click "+ Add Theater"
   - Fill form and submit
   - New theater appears in table

5. **Add Show**
   - Click "Shows" tab
   - Click "+ Add Show"
   - Select movie and theater from dropdowns
   - Set date and time
   - Submit
   - New show appears in table

## 📊 DATABASE VERIFICATION

### Check Records in MySQL

**User Records**
```sql
SELECT * FROM users;
```

**Movie Records**
```sql
SELECT * FROM movies WHERE status = 'active';
```

**Show Records with Join**
```sql
SELECT s.show_id, m.title, t.name as theater_name, 
       s.show_date, s.show_time, s.ticket_price, s.available_seats
FROM shows s
JOIN movies m ON s.movie_id = m.movie_id
JOIN theaters t ON s.theater_id = t.theater_id;
```

**Booking Records**
```sql
SELECT b.booking_id, u.name as customer, m.title as movie, 
       s.show_date, b.total_price, b.booking_status
FROM bookings b
JOIN users u ON b.user_id = u.user_id
JOIN shows s ON b.show_id = s.show_id
JOIN movies m ON s.movie_id = m.movie_id;
```

**Seats Status**
```sql
SELECT show_id, row_letter, seat_number, seat_status, COUNT(*) as count
FROM seats
GROUP BY show_id, row_letter, seat_status;
```

**Revenue Analysis**
```sql
SELECT m.title, COUNT(b.booking_id) as bookings, 
       SUM(b.total_price) as revenue
FROM bookings b
JOIN shows s ON b.show_id = s.show_id
JOIN movies m ON s.movie_id = m.movie_id
WHERE b.booking_status = 'confirmed'
GROUP BY m.movie_id;
```

## ⚠️ ERROR TESTING

Test how system handles errors:

**Invalid Credentials**
```
POST /api/users/login
Body: { "email": "invalid@test.com", "password": "wrong" }
Expected: 401 Unauthorized - "Invalid email or password"
```

**Duplicate Email**
```
POST /api/users/signup
Body: { "email": "john@example.com", "password": "test" }
Expected: 400 Bad Request - "Email already exists"
```

**Booking Non-existent Show**
```
POST /api/bookings
Body: { "show_id": 999, "seat_ids": [1, 2] }
Expected: 500 Error - "Show not found"
```

**Booking Booked Seat**
```
POST /api/bookings
Body: { "show_id": 1, "seat_ids": [1, 2, 3] } (after already booked)
Expected: 500 Error - "Some seats are not available"
```

**No Authentication**
```
GET /api/bookings
(without Authorization header)
Expected: 401 Unauthorized - "No token provided"
```

**Non-Admin Access**
```
POST /api/movies
(with customer token instead of admin token)
Expected: 403 Forbidden - "Admin access required"
```

## 📝 TEST REPORT TEMPLATE

```
Test Date: ___________
Tester Name: ___________

✓ User Registration    [PASS / FAIL]
✓ User Login           [PASS / FAIL]
✓ Movie Listing        [PASS / FAIL]
✓ Show Listing         [PASS / FAIL]
✓ Seat Selection       [PASS / FAIL]
✓ Booking Creation     [PASS / FAIL]
✓ Booking History      [PASS / FAIL]
✓ Booking Cancellation [PASS / FAIL]
✓ Admin Dashboard      [PASS / FAIL]
✓ Add Movie (Admin)    [PASS / FAIL]
✓ Add Theater (Admin)  [PASS / FAIL]
✓ Add Show (Admin)     [PASS / FAIL]
✓ Revenue Report       [PASS / FAIL]

Issues Found:
_________________________________

Overall Status: [PASS / FAIL]
```

## 🎯 VIVA DEMONSTRATION CHECKLIST

Before your DBMS viva, demonstrate:

- [ ] System login (both customer and admin)
- [ ] Movie browsing and filtering
- [ ] Seat selection with visual feedback
- [ ] Booking confirmation
- [ ] Booking history display
- [ ] Admin dashboard with statistics
- [ ] Add movie functionality
- [ ] Create show and seats
- [ ] Revenue report generation
- [ ] Database transactions (double-booking prevention)
- [ ] Error handling (invalid inputs)
- [ ] Responsive design (mobile view)

---

**Happy Testing! 🧪**
