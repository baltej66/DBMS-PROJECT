// Bookings history page functionality

document.addEventListener('DOMContentLoaded', () => {
    protectPage();
    loadUserBookings();
});

async function loadUserBookings() {
    try {
        const response = await apiCall('/bookings/');
        const bookings = response;

        const container = document.getElementById('bookingsContainer');
        const noBookings = document.getElementById('noBookings');

        if (bookings.length === 0) {
            noBookings.classList.remove('d-none');
            container.innerHTML = '';
            return;
        }

        noBookings.classList.add('d-none');
        container.innerHTML = '';

        bookings.forEach(booking => {
            const card = document.createElement('div');
            card.className = 'card mb-3';
            
            const statusBadge = booking.booking_status === 'confirmed' 
                ? '<span class="badge bg-success">Confirmed</span>'
                : '<span class="badge bg-danger">Cancelled</span>';

            card.innerHTML = `
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-8">
                            <h5 class="card-title">${booking.title}</h5>
                            <p class="card-text">
                                <strong>Theater:</strong> ${booking.theater_name} (${booking.location})<br>
                                <strong>Show Date & Time:</strong> ${formatDate(booking.show_date)} at ${formatTime(booking.show_time)}<br>
                                <strong>Seats:</strong> ${booking.seats.join(', ')}<br>
                                <strong>Number of Seats:</strong> ${booking.number_of_seats}<br>
                                <strong>Total Price:</strong> ₹${booking.total_price}
                            </p>
                            <p class="card-text">
                                <small class="text-muted">Booking ID: ${booking.booking_id}</small><br>
                                <small class="text-muted">Booked on: ${new Date(booking.booking_date).toLocaleDateString('en-IN')}</small>
                            </p>
                            <div>${statusBadge}</div>
                        </div>
                        <div class="col-md-4 d-flex align-items-center justify-content-end">
                            ${booking.booking_status === 'confirmed' 
                                ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking(${booking.booking_id})">Cancel Booking</button>` 
                                : '<span class="text-muted">Already Cancelled</span>'}
                        </div>
                    </div>
                </div>
            `;
            
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading bookings:', error);
        alert('Error loading bookings: ' + error.message);
    }
}

function cancelBooking(bookingId) {
    const modal = new bootstrap.Modal(document.getElementById('cancelModal'));
    modal.show();

    document.getElementById('confirmCancelBtn').onclick = async () => {
        try {
            await apiCall(`/bookings/${bookingId}`, 'DELETE');
            modal.hide();
            alert('Booking cancelled successfully!');
            loadUserBookings();
        } catch (error) {
            alert('Error: ' + error.message);
        }
    };
}
