// Movies page functionality

let selectedDate = null;

document.addEventListener('DOMContentLoaded', () => {
    protectPage();
    loadMovies();
    
    // Date filter
    const dateInput = document.getElementById('selectedDate');
    if (dateInput) {
        dateInput.addEventListener('change', () => {
            selectedDate = dateInput.value;
            loadMovies();
        });
    }
});

async function loadMovies() {
    try {
        const response = await apiCall('/movies/');
        const movies = response;

        const container = document.getElementById('moviesContainer');
        const noMovies = document.getElementById('noMovies');

        container.innerHTML = '';

        if (movies.length === 0) {
            noMovies.classList.remove('d-none');
            return;
        }

        noMovies.classList.add('d-none');

        movies.forEach(movie => {
            const card = document.createElement('div');
            card.className = 'col-md-4 mb-4';
            card.innerHTML = `
                <div class="card h-100 shadow-sm hover-shadow">
                    <div class="card-img-top bg-light d-flex align-items-center justify-content-center" style="height: 250px;">
                        <div class="text-center">
                            <div style="font-size: 48px;">🎬</div>
                            <p class="text-muted mt-2">${movie.title}</p>
                        </div>
                    </div>
                    <div class="card-body">
                        <h5 class="card-title">${movie.title}</h5>
                        <p class="card-text text-muted">
                            <small>
                                <strong>Genre:</strong> ${movie.genre}<br>
                                <strong>Duration:</strong> ${movie.duration} min<br>
                                <strong>Language:</strong> ${movie.language}<br>
                                <strong>Rating:</strong> ⭐ ${movie.rating}
                            </small>
                        </p>
                    </div>
                    <div class="card-footer bg-light">
                        <button class="btn btn-primary btn-sm w-100" onclick="goToBooking(${movie.movie_id})">
                            Book Tickets
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading movies:', error);
        alert('Error loading movies: ' + error.message);
    }
}

function goToBooking(movieId) {
    window.location.href = `booking.html?movie_id=${movieId}`;
}
