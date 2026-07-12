# DBMS Concepts & Implementation in Movie Ticket Booking System

## 📚 Database Design Concepts

### 1. RELATIONAL DATABASE MODEL
**Concept**: Data is organized into tables (relations) with rows (tuples) and columns (attributes).

**Implementation in Project**:
- 9 tables: users, movies, theaters, shows, seats, bookings, booking_details, payments, reviews
- Each table has a primary key (e.g., user_id, movie_id, show_id)
- Tables relate to each other through foreign keys

### 2. NORMALIZATION (REDUCING REDUNDANCY)

#### First Normal Form (1NF)
**Rule**: All attributes must be atomic (single value)
**Example**: 
```sql
-- ❌ NOT 1NF - Actor column has multiple values
CREATE TABLE movies (movie_id INT, actors VARCHAR(200));

-- ✓ 1NF - Each cell has single value
CREATE TABLE movies (movie_id INT, title VARCHAR(200));
CREATE TABLE actors (actor_id INT, movie_id INT, name VARCHAR(100));
```

#### Second Normal Form (2NF)
**Rule**: Must be in 1NF + No partial dependencies on primary key
**Example**:
```sql
-- ❌ NOT 2NF - theater_city depends on theater_id, not show_id
CREATE TABLE shows (
  show_id INT PRIMARY KEY,
  movie_id INT,
  theater_name VARCHAR(100),
  theater_city VARCHAR(100)
);

-- ✓ 2NF - Separate theaters table
CREATE TABLE shows (show_id INT PRIMARY KEY, movie_id INT, theater_id INT);
CREATE TABLE theaters (theater_id INT PRIMARY KEY, name VARCHAR(100), city VARCHAR(100));
```

#### Third Normal Form (3NF)
**Rule**: Must be in 2NF + No transitive dependencies
**Our Project**: All tables are normalized to 3NF

```sql
-- Booking table - Each attribute depends only on booking_id
CREATE TABLE bookings (
  booking_id INT PRIMARY KEY,
  user_id INT,
  show_id INT,
  total_price DECIMAL(10,2),
  booking_status ENUM('confirmed', 'cancelled')
);
```

### 3. ENTITY-RELATIONSHIP (ER) MODEL

**Entities**: users, movies, theaters, shows, seats, bookings

**Relationships**:
- User → Bookings (1:Many)
- Movie → Shows (1:Many)
- Theater → Shows (1:Many)
- Show → Seats (1:Many)
- Show → Bookings (1:Many)
- Booking → Booking_Details (1:Many)
- Booking_Details ↔ Seats (M:1)

```
┌────────────────────────────────────────────────────┐
│                  ER DIAGRAM                         │
├────────────────────────────────────────────────────┤

USERS (1) ─────────→ (M) BOOKINGS
                           │
                           ├─→ (1) SHOWS ←─┬─ (1) MOVIES
                           │                │
                           ├─→ (M) BOOKING_DETAILS ←─ (1) SEATS
                           │                                 │
                           └────────────────────→ (1) SHOWS ←─┴─ (1) THEATERS
```

### 4. KEYS IN RELATIONAL DATABASE

#### Primary Key
**Definition**: Unique identifier for each record
**Project Examples**:
```sql
-- user_id is unique identifier for users
CREATE TABLE users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(100) UNIQUE NOT NULL
);

-- Composite primary key for seats
CREATE TABLE seats (
  seat_id INT PRIMARY KEY AUTO_INCREMENT,
  show_id INT,
  seat_number VARCHAR(10),
  UNIQUE KEY unique_seat (show_id, seat_number)
);
```

#### Foreign Key
**Definition**: Links to primary key in another table (referential integrity)
**Project Examples**:
```sql
-- Foreign key ensures booking only for existing users and shows
CREATE TABLE bookings (
  booking_id INT PRIMARY KEY,
  user_id INT NOT NULL,
  show_id INT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (show_id) REFERENCES shows(show_id)
);
```

#### Unique Key
**Definition**: Ensures uniqueness but allows NULL
**Project Examples**:
```sql
CREATE TABLE users (
  user_id INT PRIMARY KEY,
  email VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE shows (
  show_id INT PRIMARY KEY,
  movie_id INT,
  theater_id INT,
  show_date DATE,
  show_time TIME,
  UNIQUE KEY unique_show (movie_id, theater_id, show_date, show_time)
);
```

### 5. INDEXES FOR PERFORMANCE

**Purpose**: Speed up data retrieval

**Types Used**:
```sql
-- Simple Index
CREATE INDEX idx_email ON users(email);

-- Composite Index (multiple columns)
CREATE INDEX idx_show_status ON seats(show_id, seat_status);

-- Unique Index (built-in primary key)
PRIMARY KEY (user_id);
```

**Usage in Project**:
```sql
-- Fast user lookup by email
SELECT * FROM users WHERE email = 'john@example.com';

-- Fast seat lookup with show_id and status
SELECT * FROM seats WHERE show_id = 1 AND seat_status = 'available';
```

### 6. CONSTRAINTS

#### NOT NULL
```sql
CREATE TABLE users (
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL
);
```

#### DEFAULT
```sql
CREATE TABLE bookings (
  booking_status ENUM('confirmed', 'cancelled') DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### CHECK
```sql
CREATE TABLE reviews (
  rating INT CHECK (rating >= 1 AND rating <= 5)
);
```

#### ENUM
```sql
CREATE TABLE users (
  role ENUM('customer', 'admin') DEFAULT 'customer'
);

CREATE TABLE seats (
  seat_status ENUM('available', 'booked', 'blocked') DEFAULT 'available'
);
```

### 7. TRANSACTIONS & ACID PROPERTIES

**ACID**: Atomicity, Consistency, Isolation, Durability

**Implementation in Booking Process**:
```javascript
// NodeJS Backend - Transaction for ticket booking
const connection = await pool.getConnection();
await connection.beginTransaction();

try {
  // 1. Create booking record (Atomicity)
  const [bookingResult] = await connection.query(
    'INSERT INTO bookings (...) VALUES (...)',
    [...]
  );
  
  // 2. Update seat status
  await connection.query(
    'UPDATE seats SET seat_status = "booked" WHERE seat_id = ?',
    [seatId]
  );
  
  // 3. Update available seats count
  await connection.query(
    'UPDATE shows SET available_seats = available_seats - ? WHERE show_id = ?',
    [numSeats, showId]
  );
  
  // Commit all or nothing (Atomicity)
  await connection.commit();
} catch (error) {
  // Rollback if any step fails
  await connection.rollback();
  throw error;
}
```

**Properties Ensured**:
- **Atomicity**: All 3 updates happen or none happen
- **Consistency**: Database remains valid (no orphaned bookings)
- **Isolation**: Other users won't see partial updates
- **Durability**: Committed data survives system failure

### 8. JOIN OPERATIONS

**Purpose**: Combine data from multiple tables

**Types Used**:

#### INNER JOIN
```sql
-- Get movies with their shows
SELECT m.title, s.show_date, s.show_time, t.name as theater_name
FROM shows s
INNER JOIN movies m ON s.movie_id = m.movie_id
INNER JOIN theaters t ON s.theater_id = t.theater_id;
```

#### LEFT JOIN
```sql
-- Get all movies and their shows (even if no shows exist)
SELECT m.title, COUNT(s.show_id) as num_shows
FROM movies m
LEFT JOIN shows s ON m.movie_id = s.movie_id
GROUP BY m.movie_id;
```

**Project Usage**: Booking history query
```sql
SELECT b.*, m.title, m.genre, s.show_date, s.show_time, 
       t.name as theater_name, t.location
FROM bookings b
JOIN shows s ON b.show_id = s.show_id
JOIN movies m ON s.movie_id = m.movie_id
JOIN theaters t ON s.theater_id = t.theater_id
WHERE b.user_id = ?
ORDER BY b.booking_date DESC;
```

### 9. AGGREGATE FUNCTIONS

```sql
-- COUNT: Number of bookings
SELECT COUNT(*) as total_bookings FROM bookings WHERE booking_status = 'confirmed';

-- SUM: Total revenue
SELECT SUM(total_price) as revenue FROM bookings WHERE booking_status = 'confirmed';

-- AVG: Average rating
SELECT AVG(rating) as avg_rating FROM reviews WHERE movie_id = 1;

-- MIN/MAX
SELECT MIN(ticket_price) as min_price, MAX(ticket_price) as max_price FROM shows;

-- GROUP BY with aggregate
SELECT m.title, COUNT(b.booking_id) as total_bookings, SUM(b.total_price) as revenue
FROM bookings b
JOIN shows s ON b.show_id = s.show_id
JOIN movies m ON s.movie_id = m.movie_id
GROUP BY m.movie_id
ORDER BY revenue DESC;
```

### 10. QUERY OPTIMIZATION

**Techniques Used**:

1. **Indexes**
```sql
-- Fast filtering
CREATE INDEX idx_booking_date ON bookings(booking_date);
CREATE INDEX idx_show_date ON shows(show_date);
```

2. **Selective Column Selection**
```sql
-- ❌ Inefficient - Gets all columns
SELECT * FROM bookings WHERE user_id = 1;

-- ✓ Efficient - Gets only needed columns
SELECT booking_id, show_id, total_price, booking_status 
FROM bookings WHERE user_id = 1;
```

3. **WHERE Clause Optimization**
```sql
-- ✓ Good - Uses indexed column first
SELECT * FROM seats 
WHERE show_id = 1 AND seat_status = 'available';
```

4. **LIMIT for Pagination**
```sql
-- ✓ Good - Gets only needed records
SELECT * FROM bookings LIMIT 10 OFFSET 0;
```

## 🎯 VIVA QUESTION ANSWERS

### Q1: Why are tables normalized?
**A**: To eliminate data redundancy, ensure data consistency, and minimize storage space. This prevents anomalies during INSERT, UPDATE, and DELETE operations.

### Q2: What's the difference between Primary and Foreign Key?
**A**: 
- Primary Key: Uniquely identifies a record in a table
- Foreign Key: Links to the primary key in another table, maintaining referential integrity

### Q3: Explain the booking transaction in this system.
**A**: When a user books seats, the system:
1. Creates a booking record
2. Updates seat status to 'booked'
3. Decrements available seat count
All three happen atomically - if any fails, all rollback.

### Q4: Why use indexes?
**A**: Indexes speed up data retrieval by creating a sorted structure. Used when frequently filtering (email lookup) or when joining large tables.

### Q5: What are ACID properties?
**A**: 
- Atomicity: All-or-nothing transactions
- Consistency: Database stays valid
- Isolation: Transactions don't interfere
- Durability: Committed data persists

### Q6: How do you prevent double-booking?
**A**: 
- Use transactions to ensure atomic updates
- Check seat status before marking as booked
- Use unique constraints on (show_id, seat_number)

### Q7: Explain the ER relationships in this system.
**A**: 
- 1:M relationships: User→Bookings, Movie→Shows, Theater→Shows
- Weak entity: Seats (depends on Show)
- Bridge entity: Booking_Details (connects Bookings to Seats)

### Q8: What queries are most important for performance?
**A**: 
- User login (index on email)
- Show listing (index on show_date, status)
- Seat availability (composite index on show_id, seat_status)
- Booking history (index on user_id, booking_date)

## 📊 Data Flow Diagram

```
SIGNUP
  ↓
INSERT → users table (with hashed password)
  ↓
LOGIN
  ↓
SELECT from users (with bcrypt verification)
  ↓
Generate JWT Token
  ↓
BROWSE MOVIES
  ↓
SELECT * FROM movies WHERE status = 'active'
  ↓
SELECT SHOWS
  ↓
SELECT * FROM shows JOIN movies JOIN theaters
  ↓
SELECT SEATS
  ↓
SELECT * FROM seats WHERE show_id = ? AND seat_status = 'available'
  ↓
BOOK TICKET
  ↓
BEGIN TRANSACTION
  → INSERT booking
  → INSERT booking_details
  → UPDATE seats SET status = 'booked'
  → UPDATE shows SET available_seats = available_seats - 1
COMMIT or ROLLBACK
  ↓
BOOKING CONFIRMATION
  ↓
Display booking details with booked seats
```

## 🔍 Key Takeaways for VIVA

1. ✓ Project demonstrates real-world DBMS usage
2. ✓ Proper normalization prevents data anomalies
3. ✓ Transactions ensure consistency
4. ✓ Foreign keys maintain referential integrity
5. ✓ Indexes optimize query performance
6. ✓ Joins combine data from multiple tables
7. ✓ Aggregate functions provide statistics
8. ✓ Constraints enforce data quality

