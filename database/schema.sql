-- Movie Ticket Booking System Database Schema

CREATE DATABASE IF NOT EXISTS movie_ticket_db;
USE movie_ticket_db;

-- Users Table (for both customers and admins)
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Movies Table
CREATE TABLE movies (
    movie_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    genre VARCHAR(100),
    description TEXT,
    duration INT COMMENT 'Duration in minutes',
    release_date DATE,
    language VARCHAR(50),
    rating DECIMAL(3, 1),
    poster_url VARCHAR(255),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status)
);

-- Theaters Table
CREATE TABLE theaters (
    theater_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    location VARCHAR(255) NOT NULL,
    city VARCHAR(100),
    total_seats INT,
    phone VARCHAR(15),
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_city (city)
);

-- Shows Table (Movie + Theater + Timing)
CREATE TABLE shows (
    show_id INT PRIMARY KEY AUTO_INCREMENT,
    movie_id INT NOT NULL,
    theater_id INT NOT NULL,
    show_date DATE NOT NULL,
    show_time TIME NOT NULL,
    ticket_price DECIMAL(10, 2) NOT NULL,
    available_seats INT,
    total_seats INT,
    status ENUM('active', 'cancelled') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (movie_id) REFERENCES movies(movie_id),
    FOREIGN KEY (theater_id) REFERENCES theaters(theater_id),
    INDEX idx_show_date (show_date),
    INDEX idx_movie_theater (movie_id, theater_id),
    UNIQUE KEY unique_show (movie_id, theater_id, show_date, show_time)
);

-- Seats Table
CREATE TABLE seats (
    seat_id INT PRIMARY KEY AUTO_INCREMENT,
    show_id INT NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    row_letter CHAR(1) NOT NULL,
    seat_status ENUM('available', 'booked', 'blocked') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (show_id) REFERENCES shows(show_id) ON DELETE CASCADE,
    INDEX idx_show_status (show_id, seat_status),
    UNIQUE KEY unique_seat (show_id, seat_number)
);

-- Bookings Table
CREATE TABLE bookings (
    booking_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    show_id INT NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_price DECIMAL(10, 2) NOT NULL,
    number_of_seats INT NOT NULL,
    booking_status ENUM('confirmed', 'cancelled', 'pending') DEFAULT 'confirmed',
    payment_status ENUM('paid', 'pending', 'failed') DEFAULT 'pending',
    cancelled_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (show_id) REFERENCES shows(show_id),
    INDEX idx_user_id (user_id),
    INDEX idx_booking_status (booking_status),
    INDEX idx_booking_date (booking_date)
);

-- Booking Details Table (Tracks individual seats in a booking)
CREATE TABLE booking_details (
    detail_id INT PRIMARY KEY AUTO_INCREMENT,
    booking_id INT NOT NULL,
    seat_id INT NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE,
    FOREIGN KEY (seat_id) REFERENCES seats(seat_id),
    INDEX idx_booking_id (booking_id)
);

-- Payments Table
CREATE TABLE payments (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50),
    transaction_id VARCHAR(100),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('success', 'failed', 'pending') DEFAULT 'pending',
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id),
    INDEX idx_booking_id (booking_id),
    INDEX idx_status (status)
);

-- Reviews Table
CREATE TABLE reviews (
    review_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    movie_id INT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (movie_id) REFERENCES movies(movie_id),
    INDEX idx_movie_id (movie_id)
);

-- Insert sample data
INSERT INTO users (name, email, password, phone, role) VALUES
('Admin User', 'admin@movieticket.com', 'hashedpassword123', '9876543210', 'admin'),
('John Doe', 'john@example.com', 'hashedpassword123', '9123456789', 'customer'),
('Jane Smith', 'jane@example.com', 'hashedpassword123', '9234567890', 'customer');

INSERT INTO theaters (name, location, city, total_seats, phone, email) VALUES
('City Cinema', '123 Main Street', 'Mumbai', 150, '9876543210', 'city@cinema.com'),
('PVR Cinemas', '456 Park Avenue', 'Delhi', 200, '9876543211', 'pvr@cinema.com'),
('Inox Theater', '789 Commerce Street', 'Bangalore', 180, '9876543212', 'inox@cinema.com');

INSERT INTO movies (title, genre, description, duration, release_date, language, rating, poster_url) VALUES
('The Matrix', 'Sci-Fi', 'A computer hacker learns about the true nature of reality and his role in the war against its controllers.', 136, '1999-03-31', 'English', 8.7, 'poster1.jpg'),
('Avatar', 'Fantasy', 'A paraplegic Marine dispatched to the moon Pandora on a unique mission becomes torn between following his orders and protecting the world he feels is his home.', 162, '2009-12-18', 'English', 7.8, 'poster2.jpg'),
('Inception', 'Sci-Fi', 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.', 148, '2010-07-16', 'English', 8.8, 'poster3.jpg');
