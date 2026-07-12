// Profile page functionality

document.addEventListener('DOMContentLoaded', () => {
    protectPage();
    loadUserProfile();
});

async function loadUserProfile() {
    try {
        const user = await apiCall('/users/profile');

        document.getElementById('profileName').textContent = user.name || 'N/A';
        document.getElementById('profileEmail').textContent = user.email || 'N/A';
        document.getElementById('profilePhone').textContent = user.phone || 'Not provided';
        
        const memberDate = new Date(user.created_at).toLocaleDateString('en-IN');
        document.getElementById('profileMember').textContent = memberDate;
        
        const roleBadge = user.role === 'admin' 
            ? '<span class="badge bg-warning">Admin</span>'
            : '<span class="badge bg-secondary">Customer</span>';
        document.getElementById('profileRole').innerHTML = roleBadge;
    } catch (error) {
        console.error('Error loading profile:', error);
        alert('Error loading profile: ' + error.message);
    }
}
