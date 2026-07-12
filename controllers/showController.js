const pool = require('../config/database');

// Get all shows with filters
exports.getAllShows = async (req, res) => {
    try {
        const { movie_id, theater_id, date } = req.query;
        let query = `
            SELECT s.*, m.title, m.genre, m.duration, m.rating, t.name as theater_name, t.location
            FROM shows s
            JOIN movies m ON s.movie_id = m.movie_id
            JOIN theaters t ON s.theater_id = t.theater_id
            WHERE s.status = 'active'
        `;
        let params = [];

        if (movie_id) {
            query += ' AND s.movie_id = ?';
            params.push(movie_id);
        }
        if (theater_id) {
            query += ' AND s.theater_id = ?';
            params.push(theater_id);
        }
        if (date) {
            query += ' AND s.show_date = ?';
            params.push(date);
        }

        query += ' ORDER BY s.show_date ASC, s.show_time ASC';
        
        const [shows] = await pool.query(query, params);
        res.json(shows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get show by ID with seats
exports.getShowById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [shows] = await pool.query(
            `SELECT s.*, m.title, m.genre, m.duration, m.rating, t.name as theater_name, t.location
             FROM shows s
             JOIN movies m ON s.movie_id = m.movie_id
             JOIN theaters t ON s.theater_id = t.theater_id
             WHERE s.show_id = ?`,
            [id]
        );

        if (shows.length === 0) {
            return res.status(404).json({ message: 'Show not found' });
        }

        // Get seats for this show
        const [seats] = await pool.query('SELECT * FROM seats WHERE show_id = ? ORDER BY row_letter, seat_number', [id]);

        res.json({
            show: shows[0],
            seats: seats
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create show (Admin only)
exports.createShow = async (req, res) => {
    try {
        const { movie_id, theater_id, show_date, show_time, ticket_price, total_seats } = req.body;
        
        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            const [result] = await connection.query(
                'INSERT INTO shows (movie_id, theater_id, show_date, show_time, ticket_price, available_seats, total_seats) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [movie_id, theater_id, show_date, show_time, ticket_price, total_seats, total_seats]
            );

            const show_id = result.insertId;

            // Create seats in A, B, C rows
            const rows = ['A', 'B', 'C'];
            const seatsPerRow = Math.ceil(total_seats / 3);

            for (let row of rows) {
                for (let i = 1; i <= seatsPerRow && (rows.indexOf(row) * seatsPerRow + i) <= total_seats; i++) {
                    await connection.query(
                        'INSERT INTO seats (show_id, seat_number, row_letter, seat_status) VALUES (?, ?, ?, ?)',
                        [show_id, i, row, 'available']
                    );
                }
            }

            await connection.commit();
            res.status(201).json({ message: 'Show created successfully', show_id: show_id });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Cancel show (Admin only)
exports.cancelShow = async (req, res) => {
    try {
        const { id } = req.params;
        
        await pool.query('UPDATE shows SET status = "cancelled" WHERE show_id = ?', [id]);
        res.json({ message: 'Show cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
