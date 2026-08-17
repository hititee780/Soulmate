const API_URL = '/api';

// Auth Functions
function showLogin() {
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
}

function showSignup() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'block';
}

async function signup() {
    const data = {
        name: document.getElementById('signupName').value,
        email: document.getElementById('signupEmail').value,
        password: document.getElementById('signupPassword').value,
        age: parseInt(document.getElementById('signupAge').value),
        gender: document.getElementById('signupGender').value,
        interestedIn: document.getElementById('signupInterestedIn').value
    };
    
    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('userId', result.user.id);
            showMainApp();
            loadProfile();
            loadMatches();
        } else {
            alert(result.error);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function login() {
    const data = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('userId', result.user.id);
            showMainApp();
            loadProfile();
            loadMatches();
        } else {
            alert(result.error);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    location.reload();
}

function showMainApp() {
    document.getElementById('authScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
}

// Swipe Functions
let potentialMatches = [];
let currentCardIndex = 0;

async function loadMatches() {
    try {
        const response = await fetch(`${API_URL}/swipe/potential`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        
        potentialMatches = await response.json();
        currentCardIndex = 0;
        renderCard();
    } catch (error) {
        console.error('Error:', error);
    }
}

function renderCard() {
    const container = document.getElementById('cardContainer');
    
    if (currentCardIndex >= potentialMatches.length) {
        container.innerHTML = '<h2>No more profiles</h2>';
        return;
    }
    
    const user = potentialMatches[currentCardIndex];
    
    container.innerHTML = `
        <div class="card">
            <img src="${user.photos && user.photos[0] ? user.photos[0] : 'https://via.placeholder.com/300'}" alt="${user.name}">
            <h2>${user.name}, ${user.age}</h2>
            <p>${user.bio || 'No bio'}</p>
        </div>
    `;
}

async function swipeRight() {
    if (currentCardIndex >= potentialMatches.length) return;
    
    const user = potentialMatches[currentCardIndex];
    
    try {
        const response = await fetch(`${API_URL}/swipe/like/${user._id}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        
        const result = await response.json();
        
        if (result.matched) {
            alert(`It's a match with ${result.matchedUser.name}! 💕`);
        }
        
        currentCardIndex++;
        renderCard();
    } catch (error) {
        console.error('Error:', error);
    }
}

function swipeLeft() {
    if (currentCardIndex >= potentialMatches.length) return;
    currentCardIndex++;
    renderCard();
}

// Profile Functions
async function loadProfile() {
    try {
        const response = await fetch(`${API_URL}/auth/profile`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        
        const profile = await response.json();
        document.getElementById('profileBio').value = profile.bio || '';
        document.getElementById('profileInterests').value = profile.interests ? profile.interests.join(', ') : '';
    } catch (error) {
        console.error('Error:', error);
    }
}

async function saveProfile() {
    const data = {
        bio: document.getElementById('profileBio').value,
        interests: document.getElementById('profileInterests').value.split(',').map(i => i.trim())
    };
    
    try {
        await fetch(`${API_URL}/auth/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(data)
        });
        alert('Profile saved!');
    } catch (error) {
        alert('Error saving profile');
    }
}

// Tab Navigation
document.querySelectorAll('nav button').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.getElementById(`${btn.dataset.tab}Tab`).classList.add('active');
    });
});

// Check auth on load
if (localStorage.getItem('token')) {
    showMainApp();
    loadProfile();
    loadMatches();
}