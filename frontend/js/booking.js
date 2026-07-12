// Booking page functionality

let currentMovie = null;
let currentShow = null;
let selectedSeats = [];
let bookingModal = null;

document.addEventListener('DOMContentLoaded', () => {
    protectPage();
    bookingModal = new bootstrap.Modal(document.getElementById('bookingModal'));
    loadBookingPage();
});

async function loadBookingPage() {
    try {
        const params = new URLSearchParams(window.location.search);
        const movieId = params.get('movie_id');

        if (!movieId) {
            alert('Movie not found');
            window.location.href = 'index.html';
            return;
        }

        // Load movie details
        const movieResponse = await apiCall(`/movies/${movieId}`);
        currentMovie = movieResponse;

        document.getElementById('movieTitle').textContent = movieResponse.title;
        document.getElementById('movieInfo').textContent = 
            `${movieResponse.genre} • ${movieResponse.duration} min • ${movieResponse.language} • ⭐ ${movieResponse.rating}`;
        document.getElementById('summaryMovie').textContent = movieResponse.title;

        // Load shows for this movie
        loadShows(movieId);
    } catch (error) {
        console.error('Error loading movie:', error);
        alert('Error loading movie: ' + error.message);
    }
}

async function loadShows(movieId) {
    try {
        const response = await apiCall(`/shows/?movie_id=${movieId}`);
        const shows = response;

        const showsList = document.getElementById('showsList');
        showsList.innerHTML = '';

        if (shows.length === 0) {
            showsList.innerHTML = '<p class="text-muted">No shows available for this movie</p>';
            return;
        }

        shows.forEach(show => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'list-group-item list-group-item-action';
            button.innerHTML = `
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${show.theater_name}</strong> - ${show.location}<br>
                        <small class="text-muted">${formatDate(show.show_date)} at ${formatTime(show.show_time)}</small><br>
                        <small class="text-success">₹${show.ticket_price}</small>
                    </div>
                    <span class="badge bg-info">${show.available_seats}/${show.total_seats}</span>
                </div>
            `;
            button.addEventListener('click', () => selectShow(show));
            showsList.appendChild(button);
        });
    } catch (error) {
        console.error('Error loading shows:', error);
    }
}

async function selectShow(show) {
    currentShow = show;
    selectedSeats = [];

    document.getElementById('summaryShow').textContent = 
        `${formatDate(show.show_date)} at ${formatTime(show.show_time)}`;
    document.getElementById('summaryTheater').textContent = `${show.theater_name} (${show.location})`;
    document.getElementById('ticketPrice').textContent = show.ticket_price;

    // Load seats
    loadSeats(show.show_id);
}

async function loadSeats(showId) {
    try {
        const response = await apiCall(`/shows/${showId}`);
        const seats = response.seats;

        const container = document.getElementById('seatsContainer');
        container.innerHTML = '';

        // Group seats by row
        const rows = {};
        seats.forEach(seat => {
            if (!rows[seat.row_letter]) {
                rows[seat.row_letter] = [];
            }
            rows[seat.row_letter].push(seat);
        });

        // Display seats row by row
        Object.keys(rows).sort().forEach(row => {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'mb-3 text-center';
            
            const rowLabel = document.createElement('strong');
            rowLabel.textContent = `Row ${row}: `;
            rowDiv.appendChild(rowLabel);

            rows[row].sort((a, b) => a.seat_number - b.seat_number).forEach(seat => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'btn btn-sm m-1';
                button.textContent = `${row}${seat.seat_number}`;
                
                if (seat.seat_status === 'available') {
                    button.classList.add('btn-success');
                    button.addEventListener('click', () => toggleSeatSelection(seat, button));
                } else if (seat.seat_status === 'booked') {
                    button.classList.add('btn-danger');
                    button.disabled = true;
                } else {
                    button.classList.add('btn-secondary');
                    button.disabled = true;
                }
                
                button.dataset.seatId = seat.seat_id;
                button.dataset.seatNumber = `${row}${seat.seat_number}`;

                rowDiv.appendChild(button);
            });

            container.appendChild(rowDiv);
        });

        // Add screen label
        const screenDiv = document.createElement('div');
        screenDiv.className = 'mt-4 p-2 bg-light text-center';
        screenDiv.innerHTML = '<strong>🎬 SCREEN</strong>';
        container.appendChild(screenDiv);
    } catch (error) {
        console.error('Error loading seats:', error);
    }
}

function toggleSeatSelection(seat, button) {
    const seatIndex = selectedSeats.findIndex(s => s.seat_id === seat.seat_id);

    if (seatIndex > -1) {
        selectedSeats.splice(seatIndex, 1);
        button.classList.remove('btn-primary');
        button.classList.add('btn-success');
    } else {
        selectedSeats.push(seat);
        button.classList.remove('btn-success');
        button.classList.add('btn-primary');
    }

    updateBookingSummary();
}

function updateBookingSummary() {
    const numSeats = selectedSeats.length;
    const totalPrice = numSeats * currentShow.ticket_price;

    const seatNumbers = selectedSeats.map(s => `${s.row_letter}${s.seat_number}`).join(', ');

    document.getElementById('selectedSeatsDisplay').innerHTML = 
        seatNumbers ? `<small class="badge bg-primary">${seatNumbers}</small>` : '<p class="text-muted">No seats selected</p>';

    document.getElementById('numSeats').textContent = numSeats;
    document.getElementById('totalPrice').textContent = totalPrice;

    // Enable/disable book button
    const bookButton = document.getElementById('bookButton');
    bookButton.disabled = numSeats === 0;
}

function completeBooking() {
    if (selectedSeats.length === 0) {
        alert('Please select at least one seat');
        return;
    }

    const numSeats = selectedSeats.length;
    const totalPrice = numSeats * currentShow.ticket_price;

    document.getElementById('modalSeats').textContent = numSeats;
    document.getElementById('modalTotal').textContent = totalPrice;

    bookingModal.show();
}

async function confirmBooking() {
    try {
        const seatIds = selectedSeats.map(s => s.seat_id);
        
        const response = await apiCall('/bookings/', 'POST', {
            show_id: currentShow.show_id,
            seat_ids: seatIds
        });

        bookingModal.hide();

        alert('Booking confirmed successfully!');
        window.location.href = 'bookings.html';
    } catch (error) {
        console.error('Error confirming booking:', error);
        alert('Error: ' + error.message);
    }
}

// Connect button to modal
document.addEventListener('DOMContentLoaded', () => {
    const bookButton = document.getElementById('bookButton');
    if (bookButton) {
        bookButton.addEventListener('click', completeBooking);
    }
});
