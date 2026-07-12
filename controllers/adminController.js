const pool = require('../config/database');

// Get dashboard statistics (Admin only)
exports.getDashboardStats = async (req, res) => {
    try {
        const [totalUsers] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "customer"');
        const [totalMovies] = await pool.query('SELECT COUNT(*) as count FROM movies WHERE status = "active"');
        const [totalShows] = await pool.query('SELECT COUNT(*) as count FROM shows WHERE status = "active"');
        const [totalBookings] = await pool.query('SELECT COUNT(*) as count FROM bookings WHERE booking_status = "confirmed"');
        const [totalRevenue] = await pool.query('SELECT SUM(total_price) as revenue FROM bookings WHERE booking_status = "confirmed"');

        res.json({
            total_users: totalUsers[0].count,
            total_movies: totalMovies[0].count,
            total_shows: totalShows[0].count,
            total_bookings: totalBookings[0].count,
            total_revenue: totalRevenue[0].revenue || 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all users (Admin only)
exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query('SELECT user_id, name, email, phone, role, created_at FROM users');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all theaters (Admin only)
exports.getAllTheaters = async (req, res) => {
    try {
        const [theaters] = await pool.query('SELECT * FROM theaters ORDER BY city');
        res.json(theaters);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create theater (Admin only)
exports.createTheater = async (req, res) => {
    try {
        const { name, location, city, total_seats, phone, email } = req.body;

        const [result] = await pool.query(
            'INSERT INTO theaters (name, location, city, total_seats, phone, email) VALUES (?, ?, ?, ?, ?, ?)',
            [name, location, city, total_seats, phone, email]
        );

        res.status(201).json({ 
            message: 'Theater created successfully',
            theater_id: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all bookings (Admin only)
exports.getAllBookings = async (req, res) => {
    try {
        const [bookings] = await pool.query(
            `SELECT b.*, u.name, u.email, m.title, s.show_date, s.show_time, t.name as theater_name
             FROM bookings b
             JOIN users u ON b.user_id = u.user_id
             JOIN shows s ON b.show_id = s.show_id
             JOIN movies m ON s.movie_id = m.movie_id
             JOIN theaters t ON s.theater_id = t.theater_id
             ORDER BY b.booking_date DESC`
        );

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get revenue report (Admin only)
exports.getRevenueReport = async (req, res) => {
    try {
        const [report] = await pool.query(
            `SELECT 
                m.title,
                COUNT(b.booking_id) as total_bookings,
                SUM(b.number_of_seats) as total_seats_sold,
                SUM(b.total_price) as total_revenue
             FROM bookings b
             JOIN shows s ON b.show_id = s.show_id
             JOIN movies m ON s.movie_id = m.movie_id
             WHERE b.booking_status = 'confirmed'
             GROUP BY m.movie_id
             ORDER BY total_revenue DESC`
        );

        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
