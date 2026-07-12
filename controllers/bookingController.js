const pool = require('../config/database');

// Create booking
exports.createBooking = async (req, res) => {
    try {
        const { show_id, seat_ids } = req.body;
        const user_id = req.user.user_id;

        if (!show_id || !seat_ids || seat_ids.length === 0) {
            return res.status(400).json({ message: 'Show ID and seat IDs are required' });
        }

        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            // Get show details
            const [shows] = await connection.query('SELECT * FROM shows WHERE show_id = ?', [show_id]);
            if (shows.length === 0) {
                throw new Error('Show not found');
            }
            const show = shows[0];

            // Verify seats are available
            const [seats] = await connection.query(
                'SELECT * FROM seats WHERE seat_id IN (?) AND seat_status = "available"',
                [seat_ids]
            );

            if (seats.length !== seat_ids.length) {
                throw new Error('Some seats are not available');
            }

            // Calculate total price
            const total_price = show.ticket_price * seat_ids.length;

            // Create booking
            const [bookingResult] = await connection.query(
                'INSERT INTO bookings (user_id, show_id, total_price, number_of_seats, booking_status) VALUES (?, ?, ?, ?, ?)',
                [user_id, show_id, total_price, seat_ids.length, 'confirmed']
            );

            const booking_id = bookingResult.insertId;

            // Create booking details and update seat status
            for (let seat_id of seat_ids) {
                // Get seat details
                const [seatData] = await connection.query('SELECT * FROM seats WHERE seat_id = ?', [seat_id]);
                const seat = seatData[0];

                // Insert booking detail
                await connection.query(
                    'INSERT INTO booking_details (booking_id, seat_id, seat_number, price) VALUES (?, ?, ?, ?)',
                    [booking_id, seat_id, seat.seat_number, show.ticket_price]
                );

                // Update seat status
                await connection.query(
                    'UPDATE seats SET seat_status = "booked" WHERE seat_id = ?',
                    [seat_id]
                );
            }

            // Update available seats
            await connection.query(
                'UPDATE shows SET available_seats = available_seats - ? WHERE show_id = ?',
                [seat_ids.length, show_id]
            );

            await connection.commit();

            res.status(201).json({ 
                message: 'Booking successful',
                booking_id: booking_id,
                total_price: total_price
            });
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

// Get user bookings
exports.getUserBookings = async (req, res) => {
    try {
        const user_id = req.user.user_id;

        const [bookings] = await pool.query(
            `SELECT b.*, m.title, m.genre, s.show_date, s.show_time, t.name as theater_name, t.location
             FROM bookings b
             JOIN shows s ON b.show_id = s.show_id
             JOIN movies m ON s.movie_id = m.movie_id
             JOIN theaters t ON s.theater_id = t.theater_id
             WHERE b.user_id = ?
             ORDER BY b.booking_date DESC`,
            [user_id]
        );

        // Get seat details for each booking
        for (let booking of bookings) {
            const [seats] = await pool.query(
                'SELECT bd.seat_number FROM booking_details bd WHERE bd.booking_id = ?',
                [booking.booking_id]
            );
            booking.seats = seats.map(s => s.seat_number);
        }

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get booking by ID
exports.getBookingById = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.user_id;

        const [bookings] = await pool.query(
            `SELECT b.*, m.title, m.genre, s.show_date, s.show_time, t.name as theater_name, t.location
             FROM bookings b
             JOIN shows s ON b.show_id = s.show_id
             JOIN movies m ON s.movie_id = m.movie_id
             JOIN theaters t ON s.theater_id = t.theater_id
             WHERE b.booking_id = ? AND b.user_id = ?`,
            [id, user_id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const [seats] = await pool.query(
            'SELECT bd.seat_number FROM booking_details bd WHERE bd.booking_id = ?',
            [id]
        );

        const booking = bookings[0];
        booking.seats = seats.map(s => s.seat_number);

        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.user_id;

        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            // Get booking
            const [bookings] = await connection.query(
                'SELECT * FROM bookings WHERE booking_id = ? AND user_id = ?',
                [id, user_id]
            );

            if (bookings.length === 0) {
                throw new Error('Booking not found');
            }

            const booking = bookings[0];

            // Get seat IDs from booking details
            const [bookingDetails] = await connection.query(
                'SELECT seat_id FROM booking_details WHERE booking_id = ?',
                [id]
            );

            // Update seat status to available
            for (let detail of bookingDetails) {
                await connection.query(
                    'UPDATE seats SET seat_status = "available" WHERE seat_id = ?',
                    [detail.seat_id]
                );
            }

            // Update show available seats
            await connection.query(
                'UPDATE shows SET available_seats = available_seats + ? WHERE show_id = ?',
                [booking.number_of_seats, booking.show_id]
            );

            // Update booking status
            await connection.query(
                'UPDATE bookings SET booking_status = "cancelled", cancelled_at = NOW() WHERE booking_id = ?',
                [id]
            );

            await connection.commit();
            res.json({ message: 'Booking cancelled successfully' });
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
