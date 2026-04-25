const API_BASE_URL = 'http://localhost:3000/api';

// Fetch and display statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        const result = await response.json();
        
        if (result.success) {
            document.getElementById('stats').innerHTML = `
                <p><strong>Total Users:</strong> ${result.data.totalUsers}</p>
                <p><strong>Total Notes:</strong> ${result.data.totalNotes}</p>
            `;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
        document.getElementById('stats').innerHTML = '<p class="error">Error loading stats</p>';
    }
}

// Fetch and display users
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
            const usersHtml = result.data.map(user => `
                <div class="user-item">
                    <strong>${escapeHtml(user.name)}</strong>
                    <small>${escapeHtml(user.email)}</small>
                    <small>ID: ${user.id}</small>
                </div>
            `).join('');
            document.getElementById('users-list').innerHTML = usersHtml;
            
            // Update user dropdown in add form
            const userSelect = document.getElementById('note-user-id');
            userSelect.innerHTML = '<option value="">Select User</option>' + 
                result.data.map(user => `<option value="${user.id}">${escapeHtml(user.name)}</option>`).join('');
        } else {
            document.getElementById('users-list').innerHTML = '<p>No users found</p>';
        }
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('users-list').innerHTML = '<p class="error">Error loading users</p>';
    }
}

// Fetch and display notes
async function loadNotes() {
    try {
        const response = await fetch(`${API_BASE_URL}/notes`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
            const notesHtml = result.data.map(note => `
                <div class="note-item">
                    <strong>${escapeHtml(note.title)}</strong>
                    <small>by ${escapeHtml(note.user_name)}</small>
                    <p>${escapeHtml(note.content?.substring(0, 100) || '')}</p>
                    <small>${new Date(note.created_at).toLocaleDateString()}</small>
                    <div>
                        <button class="delete-btn" data-id="${note.id}" data-type="note">Delete</button>
                    </div>
                </div>
            `).join('');
            document.getElementById('notes-list').innerHTML = notesHtml;
            
            // Add delete event listeners
            document.querySelectorAll('.delete-btn[data-type="note"]').forEach(btn => {
                btn.addEventListener('click', () => deleteNote(btn.dataset.id));
            });
        } else {
            document.getElementById('notes-list').innerHTML = '<p>No notes found</p>';
        }
    } catch (error) {
        console.error('Error loading notes:', error);
        document.getElementById('notes-list').innerHTML = '<p class="error">Error loading notes</p>';
    }
}

// Add new user
async function addUser(name, email) {
    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('User added successfully!');
            loadUsers();
            loadStats();
            return true;
        } else {
            alert('Error: ' + result.error);
            return false;
        }
    } catch (error) {
        console.error('Error adding user:', error);
        alert('Error adding user');
        return false;
    }
}

// Add new note
async function addNote(userId, title, content) {
    try {
        const response = await fetch(`${API_BASE_URL}/notes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: parseInt(userId), title, content })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('Note added successfully!');
            loadNotes();
            loadStats();
            return true;
        } else {
            alert('Error: ' + result.error);
            return false;
        }
    } catch (error) {
        console.error('Error adding note:', error);
        alert('Error adding note');
        return false;
    }
}

// Delete note
async function deleteNote(noteId) {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        if (result.success) {
            alert('Note deleted successfully!');
            loadNotes();
            loadStats();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Error deleting note:', error);
        alert('Error deleting note');
    }
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Tab switching
function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            
            // Update active tab button
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Update active content
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            // Load data when tab is opened
            if (tabId === 'users') {
                loadUsers();
            } else if (tabId === 'notes') {
                loadNotes();
            }
        });
    });
}

// Event listeners
function initEventListeners() {
    // Add user form
    document.getElementById('add-user-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('user-name').value;
        const email = document.getElementById('user-email').value;
        
        if (await addUser(name, email)) {
            document.getElementById('add-user-form').reset();
        }
    });
    
    // Add note form
    document.getElementById('add-note-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const userId = document.getElementById('note-user-id').value;
        const title = document.getElementById('note-title').value;
        const content = document.getElementById('note-content').value;
        
        if (userId && title) {
            if (await addNote(userId, title, content)) {
                document.getElementById('add-note-form').reset();
            }
        } else {
            alert('Please select a user and enter a title');
        }
    });
}

// Initialize extension
async function init() {
    initTabs();
    initEventListeners();
    await loadStats();
    await loadUsers();
    await loadNotes();
}

// Start the extension
init();