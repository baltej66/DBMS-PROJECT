// Admin panel functionality

document.addEventListener('DOMContentLoaded', () => {
    protectPage();
    checkAdminAccess();
    loadDashboardStats();
    
    // Load data when tabs are clicked
    document.getElementById('movies-tab').addEventListener('click', loadAdminMovies);
    document.getElementById('shows-tab').addEventListener('click', loadAdminShows);
    document.getElementById('theaters-tab').addEventListener('click', loadAdminTheaters);
    document.getElementById('bookings-tab').addEventListener('click', loadAdminBookings);
    document.getElementById('revenue-tab').addEventListener('click', loadRevenueReport);
});

function checkAdminAccess() {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
        alert('Admin access required');
        window.location.href = 'index.html';
    }
}

async function loadDashboardStats() {
    try {
        const stats = await apiCall('/admin/stats/dashboard');
        
        document.getElementById('totalUsers').textContent = stats.total_users;
        document.getElementById('totalMovies').textContent = stats.total_movies;
        document.getElementById('totalBookings').textContent = stats.total_bookings;
        document.getElementById('totalRevenue').textContent = stats.total_revenue;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadAdminMovies() {
    try {
        const movies = await apiCall('/movies/');
        const table = document.getElementById('moviesTable');
        
        if (movies.length === 0) {
            table.innerHTML = '<p class="text-muted">No movies found</p>';
            return;
        }

        let html = '<table class="table table-striped"><thead><tr><th>Title</th><th>Genre</th><th>Duration</th><th>Language</th><th>Rating</th></tr></thead><tbody>';
        
        movies.forEach(movie => {
            html += `
                <tr>
                    <td>${movie.title}</td>
                    <td>${movie.genre}</td>
                    <td>${movie.duration} min</td>
                    <td>${movie.language}</td>
                    <td>${movie.rating}</td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        table.innerHTML = html;
    } catch (error) {
        console.error('Error loading movies:', error);
    }
}

async function loadAdminShows() {
    try {
        const shows = await apiCall('/shows/');
        const table = document.getElementById('showsTable');
        
        if (shows.length === 0) {
            table.innerHTML = '<p class="text-muted">No shows found</p>';
            return;
        }

        let html = '<table class="table table-striped"><thead><tr><th>Movie</th><th>Theater</th><th>Date</th><th>Time</th><th>Price</th><th>Available Seats</th></tr></thead><tbody>';
        
        shows.forEach(show => {
            html += `
                <tr>
                    <td>${show.title}</td>
                    <td>${show.theater_name}</td>
                    <td>${formatDate(show.show_date)}</td>
                    <td>${formatTime(show.show_time)}</td>
                    <td>₹${show.ticket_price}</td>
                    <td>${show.available_seats}/${show.total_seats}</td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        table.innerHTML = html;
    } catch (error) {
        console.error('Error loading shows:', error);
    }
}

async function loadAdminTheaters() {
    try {
        const theaters = await apiCall('/admin/theaters/all');
        const table = document.getElementById('theatersTable');
        
        if (theaters.length === 0) {
            table.innerHTML = '<p class="text-muted">No theaters found</p>';
            return;
        }

        let html = '<table class="table table-striped"><thead><tr><th>Name</th><th>Location</th><th>City</th><th>Total Seats</th><th>Phone</th></tr></thead><tbody>';
        
        theaters.forEach(theater => {
            html += `
                <tr>
                    <td>${theater.name}</td>
                    <td>${theater.location}</td>
                    <td>${theater.city}</td>
                    <td>${theater.total_seats}</td>
                    <td>${theater.phone}</td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        table.innerHTML = html;

        // Load theaters for show creation dropdown
        const selectTheater = document.getElementById('showTheater');
        selectTheater.innerHTML = '<option value="">Select Theater</option>';
        theaters.forEach(theater => {
            const option = document.createElement('option');
            option.value = theater.theater_id;
            option.textContent = `${theater.name} (${theater.city})`;
            selectTheater.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading theaters:', error);
    }
}

async function loadAdminBookings() {
    try {
        const bookings = await apiCall('/admin/bookings/all');
        const table = document.getElementById('bookingsTable');
        
        if (bookings.length === 0) {
            table.innerHTML = '<p class="text-muted">No bookings found</p>';
            return;
        }

        let html = '<table class="table table-striped"><thead><tr><th>Booking ID</th><th>Customer</th><th>Movie</th><th>Theater</th><th>Date</th><th>Seats</th><th>Total Price</th><th>Status</th></tr></thead><tbody>';
        
        bookings.forEach(booking => {
            const statusClass = booking.booking_status === 'confirmed' ? 'success' : 'danger';
            html += `
                <tr>
                    <td>#${booking.booking_id}</td>
                    <td>${booking.name}</td>
                    <td>${booking.title}</td>
                    <td>${booking.theater_name}</td>
                    <td>${formatDate(booking.show_date)}</td>
                    <td>${booking.number_of_seats}</td>
                    <td>₹${booking.total_price}</td>
                    <td><span class="badge bg-${statusClass}">${booking.booking_status}</span></td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        table.innerHTML = html;
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

async function loadRevenueReport() {
    try {
        const report = await apiCall('/admin/report/revenue');
        const table = document.getElementById('revenueTable');
        
        if (report.length === 0) {
            table.innerHTML = '<p class="text-muted">No revenue data available</p>';
            return;
        }

        let html = '<table class="table table-striped"><thead><tr><th>Movie</th><th>Total Bookings</th><th>Seats Sold</th><th>Total Revenue</th></tr></thead><tbody>';
        
        report.forEach(row => {
            html += `
                <tr>
                    <td>${row.title}</td>
                    <td>${row.total_bookings}</td>
                    <td>${row.total_seats_sold}</td>
                    <td>₹${row.total_revenue}</td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        table.innerHTML = html;
    } catch (error) {
        console.error('Error loading revenue report:', error);
    }
}

async function addMovie() {
    const title = document.getElementById('movieTitle').value;
    const genre = document.getElementById('movieGenre').value;
    const duration = document.getElementById('movieDuration').value;
    const language = document.getElementById('movieLanguage').value;
    const rating = document.getElementById('movieRating').value;

    if (!title || !genre || !duration || !language) {
        alert('Please fill in all required fields');
        return;
    }

    try {
        await apiCall('/movies/', 'POST', {
            title, genre, description: '', duration, 
            release_date: new Date().toISOString().split('T')[0],
            language, rating, poster_url: 'poster.jpg'
        });

        alert('Movie added successfully!');
        bootstrap.Modal.getInstance(document.getElementById('addMovieModal')).hide();
        document.getElementById('addMovieForm').reset();
        loadAdminMovies();
        loadDashboardStats();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function addShow() {
    const movie_id = document.getElementById('showMovie').value;
    const theater_id = document.getElementById('showTheater').value;
    const show_date = document.getElementById('showDate').value;
    const show_time = document.getElementById('showTime').value;
    const ticket_price = document.getElementById('showPrice').value;

    if (!movie_id || !theater_id || !show_date || !show_time || !ticket_price) {
        alert('Please fill in all fields');
        return;
    }

    try {
        await apiCall('/shows/', 'POST', {
            movie_id, theater_id, show_date, show_time, 
            ticket_price, total_seats: 150
        });

        alert('Show added successfully!');
        bootstrap.Modal.getInstance(document.getElementById('addShowModal')).hide();
        document.getElementById('addShowForm').reset();
        loadAdminShows();
        loadDashboardStats();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function addTheater() {
    const name = document.getElementById('theaterName').value;
    const location = document.getElementById('theaterLocation').value;
    const city = document.getElementById('theaterCity').value;
    const total_seats = document.getElementById('theaterSeats').value;
    const phone = document.getElementById('theaterPhone').value;

    if (!name || !location || !city || !total_seats) {
        alert('Please fill in all required fields');
        return;
    }

    try {
        await apiCall('/admin/theaters/create', 'POST', {
            name, location, city, total_seats, phone, email: ''
        });

        alert('Theater added successfully!');
        bootstrap.Modal.getInstance(document.getElementById('addTheaterModal')).hide();
        document.getElementById('addTheaterForm').reset();
        loadAdminTheaters();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Load movie dropdown on page load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const movies = await apiCall('/movies/');
        const selectMovie = document.getElementById('showMovie');
        selectMovie.innerHTML = '<option value="">Select Movie</option>';
        movies.forEach(movie => {
            const option = document.createElement('option');
            option.value = movie.movie_id;
            option.textContent = movie.title;
            selectMovie.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading movies dropdown:', error);
    }
});
