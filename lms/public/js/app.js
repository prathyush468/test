// Theme Toggle Logic
document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    document.body.setAttribute('data-theme', currentTheme);
    if(themeToggleBtn) {
        themeToggleBtn.textContent = currentTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
        
        themeToggleBtn.addEventListener('click', () => {
            const theme = document.body.getAttribute('data-theme');
            const newTheme = theme === 'dark' ? 'light' : 'dark';
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeToggleBtn.textContent = newTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
        });
    }

    // Setup initial data if setup button exists
    const setupBtn = document.getElementById('setup-btn');
    if(setupBtn) {
        setupBtn.addEventListener('click', async () => {
            try {
                const res = await fetchAPI('/auth/setup', 'POST');
                alert(res.message);
            } catch (err) {
                alert(err.message);
            }
        });
    }
});

// Utility to create tables dynamically
function renderTable(tableId, headers, data, actionRenderer = null) {
    const table = document.getElementById(tableId);
    if (!table) return;

    let html = `<thead><tr>`;
    headers.forEach(h => html += `<th>${h}</th>`);
    if(actionRenderer) html += `<th>Actions</th>`;
    html += `</tr></thead><tbody>`;

    data.forEach(row => {
        html += `<tr>`;
        headers.forEach(h => {
            const key = h.toLowerCase().replace(' ', '_');
            html += `<td>${row[key] || row[h.toLowerCase()] || ''}</td>`;
        });
        if(actionRenderer) {
            html += `<td>${actionRenderer(row)}</td>`;
        }
        html += `</tr>`;
    });

    html += `</tbody>`;
    table.innerHTML = html;
}
