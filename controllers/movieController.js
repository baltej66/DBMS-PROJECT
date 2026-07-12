const pool = require('../config/database');

// Get all movies
exports.getAllMovies = async (req, res) => {
    try {
        const [movies] = await pool.query(
            'SELECT * FROM movies WHERE status = "active" ORDER BY release_date DESC'
        );
        res.json(movies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get movie by ID
exports.getMovieById = async (req, res) => {
    try {
        const { id } = req.params;
        const [movies] = await pool.query('SELECT * FROM movies WHERE movie_id = ?', [id]);
        
        if (movies.length === 0) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        res.json(movies[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create movie (Admin only)
exports.createMovie = async (req, res) => {
    try {
        const { title, genre, description, duration, release_date, language, rating, poster_url } = req.body;
        
        const [result] = await pool.query(
            'INSERT INTO movies (title, genre, description, duration, release_date, language, rating, poster_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, genre, description, duration, release_date, language, rating, poster_url]
        );

        res.status(201).json({ 
            message: 'Movie created successfully', 
            movie_id: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update movie (Admin only)
exports.updateMovie = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, genre, description, duration, release_date, language, rating, poster_url, status } = req.body;
        
        await pool.query(
            'UPDATE movies SET title = ?, genre = ?, description = ?, duration = ?, release_date = ?, language = ?, rating = ?, poster_url = ?, status = ? WHERE movie_id = ?',
            [title, genre, description, duration, release_date, language, rating, poster_url, status, id]
        );

        res.json({ message: 'Movie updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete movie (Admin only)
exports.deleteMovie = async (req, res) => {
    try {
        const { id } = req.params;
        
        await pool.query('UPDATE movies SET status = "inactive" WHERE movie_id = ?', [id]);
        res.json({ message: 'Movie deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
