
let currentSection = 'batches';

// Icon mapping for aesthetics
const ICONS = {
    delete: '🗑️',
    edit: '✏️',
    add: '➕'
};

document.addEventListener('DOMContentLoaded', () => {
    const user = checkAuth('ADMIN');
    if (user) {
        loadSection('batches');
        document.getElementById('action-btn')?.addEventListener('click', handleAction);

        // Mobile Toggle Logic (Simplified)
        // const toggle = document.querySelector('.mobile-toggle');
    }
});

function loadSection(section) {
    currentSection = section;

    // Update Sidebar state
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    document.getElementById('nav-' + (section === 'assignments' ? 'assignments' : section))?.classList.add('active'); // Fixed ID mapping

    const titles = {
        'batches': 'Batch Management',
        'tech': 'Technology Stack',
        'users': 'User Management',
        'assignments': 'Evaluation Assignments',
        'reports': 'Analytics & Reports'
    };

    const subtitles = {
        'batches': 'Configure and track your evaluation cycles.',
        'tech': 'Manage technologies available for assessment.',
        'users': 'Admins, Evaluators, and Participants overview.',
        'assignments': 'Assign evaluators to participants for specific rounds.',
        'reports': 'Generate insights and export evaluation data.'
    };

    // Update Header
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) {
        pageTitle.innerText = titles[section];
        pageTitle.nextElementSibling.innerText = subtitles[section];
    }

    // Action Button visibility
    const actionBtn = document.getElementById('action-btn');
    if (actionBtn) {
        actionBtn.style.display = section === 'reports' ? 'none' : 'inline-flex';
        // Dynamic Label
        const btnLabels = {
            'batches': 'New Batch',
            'tech': 'New Tech',
            'users': 'Invte User',
            'assignments': 'Assign New'
        };
        actionBtn.innerHTML = `<span>+</span> ${btnLabels[section] || 'Create'}`;
    }

    const contentArea = document.getElementById('content-area');
    contentArea.innerHTML = `
        <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
            <div style="font-size: 2rem; margin-bottom: 1rem;">⏳</div>
            Loading data...
        </div>
    `;

    if (section === 'batches') loadBatches();
    else if (section === 'tech') loadTechnologies();
    else if (section === 'users') loadUsers();
    else if (section === 'assignments') loadAssignments();
    else if (section === 'reports') loadReports();
}

/**
 * SECTION: BATCHES
 */
async function loadBatches() {
    try {
        const batches = await Api.get('/config/batches');

        // Summary Cards Injection
        const activeBatches = batches.filter(b => !b.endDate || new Date(b.endDate) > new Date()).length;

        const summaryHtml = `
            <div class="summary-grid">
                <div class="summary-card">
                    <div class="summary-label">Total Batches</div>
                    <div class="summary-value">${batches.length}</div>
                    <div class="trend-indicator">All time</div>
                </div>
                <div class="summary-card">
                    <div class="summary-label">Active Batches</div>
                    <div class="summary-value" style="background: linear-gradient(90deg, #34d399, #10b981); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${activeBatches}</div>
                    <div class="trend-indicator">⚡ Current</div>
                </div>
            </div>
        `;

        const tableHtml = renderTable(['ID', 'Batch Name', 'Start Date', 'End Date', 'Actions'], batches, (b) => `
            <td>#${b.id}</td>
            <td style="font-weight: 500;">${b.name}</td>
            <td>${b.startDate}</td>
            <td>${b.endDate || '<span style="opacity:0.5">Ongoing</span>'}</td>
            <td>
                <button class="btn btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="deleteItem('/config/batches/${b.id}')">
                    ${ICONS.delete} Delete
                </button>
            </td>
        `);

        document.getElementById('content-area').innerHTML = summaryHtml + tableHtml;
    } catch (e) {
        renderError(e.message);
    }
}

/**
 * SECTION: TECHNOLOGIES
 */
async function loadTechnologies() {
    try {
        const techs = await Api.get('/config/technologies');
        const html = renderTable(['ID', 'Technology Name', 'Actions'], techs, (t) => `
            <td>#${t.id}</td>
            <td style="font-weight: 500;">
                <span style="display: inline-block; width: 8px; height: 8px; background: var(--secondary-color); border-radius: 50%; margin-right: 8px;"></span>
                ${t.name}
            </td>
            <td>
                <button class="btn btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="deleteItem('/config/technologies/${t.id}')">
                    ${ICONS.delete} Delete
                </button>
            </td>
        `);
        document.getElementById('content-area').innerHTML = html;
    } catch (e) { renderError(e.message); }
}

/**
 * SECTION: USERS (Tabbed View)
 */
async function loadUsers() {
    try {
        const users = await Api.get('/users');
        const admins = users.filter(u => u.role === 'ADMIN');
        const evaluators = users.filter(u => u.role === 'EVALUATOR');
        const participants = users.filter(u => u.role === 'PARTICIPANT');

        // Store data globally for tab switching
        window.userCache = { admins, evaluators, participants };

        const html = `
            <div class="summary-grid">
                <div class="summary-card">
                    <div class="summary-label">Total Users</div>
                    <div class="summary-value">${users.length}</div>
                </div>
                <div class="summary-card">
                    <div class="summary-label">Evaluators</div>
                    <div class="summary-value" style="color: var(--secondary-color);">${evaluators.length}</div>
                </div>
                <div class="summary-card">
                    <div class="summary-label">Participants</div>
                    <div class="summary-value">${participants.length}</div>
                </div>
            </div>

            <div class="tab-container">
                <button class="tab-btn active" onclick="switchUserTab('admins', this)">Admins (${admins.length})</button>
                <button class="tab-btn" onclick="switchUserTab('evaluators', this)">Evaluators (${evaluators.length})</button>
                <button class="tab-btn" onclick="switchUserTab('participants', this)">Participants (${participants.length})</button>
            </div>

            <div id="user-table-container"></div>
        `;

        document.getElementById('content-area').innerHTML = html;
        // Load initial tab
        renderUserTable(admins);

    } catch (e) { renderError(e.message); }
}

window.switchUserTab = function (type, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderUserTable(window.userCache[type]);
}

function renderUserTable(data) {
    const html = renderTable(['ID', 'Name', 'Email', 'Role', 'Actions'], data, (u) => `
        <td><span style="opacity: 0.6">#</span>${u.id}</td>
        <td>
            <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div class="avatar" style="width: 28px; height: 28px; font-size: 0.75rem; background: var(--bg-card); border: 1px solid var(--border-color);">${u.name.charAt(0)}</div>
                ${u.name}
            </div>
        </td>
        <td style="font-family: monospace; color: var(--text-muted);">${u.email}</td>
        <td><span class="status-badge" style="background: rgba(255,255,255,0.05); color: var(--text-main); border: 1px solid var(--border-color);">${u.role}</span></td>
        <td><button class="btn btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="deleteItem('/users/${u.id}')">${ICONS.delete}</button></td> 
    `);
    document.getElementById('user-table-container').innerHTML = html;
}


/**
 * SECTION: ASSIGNMENTS
 */
async function loadAssignments() {
    try {
        const assignments = await Api.get('/evaluations/all');

        let html = '';
        if (!assignments || assignments.length === 0) {
            html += `<div style="text-align: center; padding: 4rem; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
                <div style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;">📝</div>
                <h3>No Assignments Yet</h3>
                <p class="text-muted">Create your first evaluation assignment to get started.</p>
                <button class="btn" style="margin-top: 1rem; width: auto;" onclick="handleAction()">Create Assignment</button>
            </div>`;
        } else {
            html += `<div class="assignments-grid">`;
            html += assignments.map(a => `
                <div class="assignment-card">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                         <span class="status-badge status-${a.status.toLowerCase()}">${a.status}</span>
                         <span style="font-size: 0.8rem; color: var(--text-muted);">Round ${a.roundNumber}</span>
                    </div>
                    <h4>${a.batch.name}<br><span style="font-size: 0.9rem; font-weight: 400; color: var(--text-muted);">${a.technology.name}</span></h4>
                    
                    <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                        <div class="assignment-detail">
                            <span>Candidate</span>
                            <span style="color: var(--text-main);">${a.participant.name}</span>
                        </div>
                        <div class="assignment-detail">
                            <span>Evaluator</span>
                            <span style="color: var(--text-main);">${a.evaluator.name}</span>
                        </div>
                    </div>
                </div>
            `).join('');
            html += '</div>';
        }
        document.getElementById('content-area').innerHTML = html;
    } catch (e) {
        renderError(e.message);
    }
}

/**
 * SECTION: REPORTS
 */
function loadReports() {
    document.getElementById('content-area').innerHTML = `
        <div class="card" style="max-width: 600px; margin: 0 auto;">
            <h3 style="margin-bottom: 1.5rem;">Generate Report</h3>
            <div class="form-group">
                <label>Batch ID</label>
                <input type="number" id="report-batch-id" placeholder="e.g. 1">
            </div>
            <div class="form-group">
                <label>Technology ID</label>
                <input type="number" id="report-tech-id" placeholder="e.g. 1">
            </div>
            <button class="btn" onclick="generateReport()">Generate & View</button>
        </div>
        <div id="report-results" style="margin-top: 2rem;"></div>
    `;
}

async function generateReport() {
    const batchId = document.getElementById('report-batch-id').value;
    const techId = document.getElementById('report-tech-id').value;
    try {
        const results = await Api.get(`/reports/batch/${batchId}/tech/${techId}`);
        const html = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <h3>Results (${results.length})</h3>
                <a href="http://localhost:8089/api/reports/export/batch/${batchId}/tech/${techId}" class="btn btn-secondary" style="width:auto;">⬇ Export CSV</a>
            </div>
            ${renderTable(['Participant', 'Evaluator', 'Round', 'Score', 'Comments'], results, (r) => `
                <td>${r.assignment.participant.name}</td>
                <td>${r.assignment.evaluator.name}</td>
                <td style="text-align: center;">${r.assignment.roundNumber}</td>
                <td style="font-weight: bold; color: var(--primary-color);">${r.score}</td>
                <td style="color: var(--text-muted); font-size: 0.9rem;">${r.comments || '-'}</td>
            `)}
        `;
        document.getElementById('report-results').innerHTML = html;
    } catch (e) {
        alert("Error: " + e.message);
    }
}

/**
 * UTILITIES
 */
function renderTable(headers, data, rowMapper) {
    if (!data || data.length === 0) return '<div class="card" style="text-align:center; color: var(--text-muted);">No records found.</div>';

    let html = `<div class="table-wrapper"><table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>`;
    html += data.map(item => `<tr>${rowMapper(item)}</tr>`).join('');
    html += '</tbody></table></div>';
    return html;
}

function renderError(msg) {
    document.getElementById('content-area').innerHTML = `
        <div style="color: var(--danger); background: rgba(239, 68, 68, 0.1); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--danger);">
            Error: ${msg}
        </div>
    `;
}

/**
 * MODAL & ACTIONS
 */
function handleAction() {
    const modal = document.getElementById('modal');
    const form = document.getElementById('modal-form');
    // Simple reset
    form.innerHTML = '';
    modal.classList.add('active');

    if (currentSection === 'batches') {
        document.getElementById('modal-title').textContent = 'Create New Batch';
        form.innerHTML = `
            <div class="form-group"><label>Batch Name</label><input id="b-name" required placeholder="e.g. 2024 Interns"></div>
            <div class="form-group"><label>Start Date</label><input type="date" id="b-start" required></div>
            <div class="form-group"><label>End Date (Optional)</label><input type="date" id="b-end"></div>
            <button type="submit" class="btn">Create Batch</button>
        `;
        form.onsubmit = async (e) => {
            e.preventDefault();
            await Api.post('/config/batches', {
                name: document.getElementById('b-name').value,
                startDate: document.getElementById('b-start').value,
                endDate: document.getElementById('b-end').value
            });
            closeModal();
            loadBatches();
        };
    }
    else if (currentSection === 'tech') {
        document.getElementById('modal-title').textContent = 'Add Technology';
        form.innerHTML = `
             <div class="form-group"><label>Technology Name</label><input id="t-name" required placeholder="e.g. Java, React"></div>
             <button type="submit" class="btn">Add Technology</button>
        `;
        form.onsubmit = async (e) => {
            e.preventDefault();
            await Api.post('/config/technologies', { name: document.getElementById('t-name').value });
            closeModal();
            loadTechnologies();
        };
    }
    else if (currentSection === 'users') {
        document.getElementById('modal-title').textContent = 'Register User';
        form.innerHTML = `
            <div class="form-group"><label>Full Name</label><input id="u-name" required placeholder="John Doe"></div>
            <div class="form-group"><label>Email Address</label><input type="email" id="u-email" required placeholder="john@example.com"></div>
            <div class="form-group"><label>Password</label><input type="password" id="u-pass" required></div>
            <div class="form-group"><label>Role</label>
                <select id="u-role">
                    <option value="ADMIN">Admin</option>
                    <option value="EVALUATOR">Evaluator</option>
                    <option value="PARTICIPANT">Participant</option>
                </select>
            </div>
            <button type="submit" class="btn">Register User</button>
        `;
        form.onsubmit = async (e) => {
            e.preventDefault();
            await Api.post('/users/register', {
                name: document.getElementById('u-name').value,
                email: document.getElementById('u-email').value,
                password: document.getElementById('u-pass').value,
                role: document.getElementById('u-role').value
            });
            closeModal();
            loadUsers();
        };
    }
    else if (currentSection === 'assignments') {
        document.getElementById('modal-title').textContent = 'Bulk Evaluation Assignment';
        form.innerHTML = '<div style="text-align:center;">Loading resources...</div>';

        Promise.all([
            Api.get('/config/batches'),
            Api.get('/config/technologies'),
            Api.get('/users')
        ]).then(([batches, techs, users]) => {
            const participants = users.filter(u => u.role === 'PARTICIPANT');
            const evaluators = users.filter(u => u.role === 'EVALUATOR');

            form.innerHTML = `
                  <div class="form-group">
                      <label>Select Batches</label>
                      <div class="multi-select-container" id="multi-batches"></div>
                      <select id="a-batch" onchange="addChip('multi-batches', this)">
                          <option value="" disabled selected>+ Add Batch</option>
                          ${batches.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}
                      </select>
                  </div>

                   <div class="form-group">
                       <label>Select Participants</label>
                       <div class="multi-select-container" id="multi-parts"></div>
                       <select id="a-part" onchange="addChip('multi-parts', this)">
                           <option value="" disabled selected>+ Add Participant</option>
                           ${participants.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
                       </select>
                  </div>

                   <div class="form-group"><label>Technology</label>
                      <select id="a-tech">${techs.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</select>
                  </div>

                   <div class="form-group"><label>Evaluator</label>
                      <select id="a-eval">${evaluators.map(e => `<option value="${e.id}">${e.name}</option>`).join('')}</select>
                  </div>
                  <div class="form-group"><label>Round Number</label>
                      <input type="number" id="a-round" value="1" min="1">
                  </div>
                  <button type="submit" class="btn">Confirm Assignment</button>
            `;

            form.onsubmit = async (e) => {
                e.preventDefault();
                const batchIds = getChipValues('multi-batches');
                const participantIds = getChipValues('multi-parts');

                if (batchIds.length === 0 || participantIds.length === 0) {
                    alert('Please select at least one batch and one participant.');
                    return;
                }

                await Api.post('/evaluations/assign-bulk', {
                    batchIds: batchIds,
                    technologyId: document.getElementById('a-tech').value,
                    participantIds: participantIds,
                    evaluatorId: document.getElementById('a-eval').value,
                    roundNumber: document.getElementById('a-round').value
                });
                closeModal();
                alert('Assignments created successfully!');
                loadAssignments();
            };
        });
    }
}

// Multi-select Logic
function addChip(containerId, selectElement) {
    const value = selectElement.value;
    const text = selectElement.options[selectElement.selectedIndex].text;
    const container = document.getElementById(containerId);

    // Prevent duplicates
    if (container.querySelector(`[data-value="${value}"]`)) {
        selectElement.value = "";
        return;
    }

    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.setAttribute('data-value', value);
    chip.innerHTML = `
        ${text}
        <span class="chip-remove" onclick="this.parentElement.remove()">×</span>
    `;
    container.appendChild(chip);
    selectElement.value = ""; // Reset select
}

function getChipValues(containerId) {
    return Array.from(document.getElementById(containerId).children).map(c => c.getAttribute('data-value'));
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
}

async function deleteItem(endpoint) {
    if (confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
        await Api.delete(endpoint);
        loadSection(currentSection);
    }
}
