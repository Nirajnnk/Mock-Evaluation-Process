document.addEventListener('DOMContentLoaded', () => {
    const user = checkAuth('EVALUATOR');
    if (user) {
        loadAssignments(user.id);
    }
});

async function loadAssignments(evaluatorId) {
    try {
        const assignments = await Api.get(`/evaluations/evaluator/${evaluatorId}`);
        const pending = assignments.filter(a => a.status === 'PENDING');

        if (pending.length === 0) {
            document.getElementById('content-area').innerHTML = `
                <div class="card" style="text-align: center; color: var(--text-muted); padding: 3rem;">
                    <div style="font-size: 2rem; margin-bottom: 1rem;">🎉</div>
                    <p> You're all caught up! No pending evaluations.</p>
                </div>
            `;
            return;
        }

        let html = `<div class="table-wrapper"><table>
            <thead><tr><th>Batch</th><th>Technology</th><th>Participant</th><th>Round</th><th>Action</th></tr></thead>
            <tbody>`;

        html += pending.map(a => `
            <tr>
                <td>${a.batch.name}</td>
                <td><span style="display:inline-block; width:8px; height:8px; background:var(--primary-color); border-radius:50%; margin-right:6px;"></span>${a.technology.name}</td>
                <td style="font-weight: 500;">${a.participant.name}</td>
                <td><span class="status-badge status-pending">Round ${a.roundNumber}</span></td>
                <td><button class="btn" style="padding: 0.4rem 1rem; font-size: 0.85rem;" onclick="openEvaluate(${a.id}, '${a.participant.name}', '${a.technology.name}')">Evaluate</button></td>
            </tr>
        `).join('');

        html += '</tbody></table></div>';
        document.getElementById('content-area').innerHTML = html;

    } catch (e) {
        document.getElementById('content-area').innerHTML = `<p class="error" style="color:var(--danger)">Error: ${e.message}</p>`;
    }
}

function openEvaluate(id, name, tech) {
    document.getElementById('eval-modal').classList.add('active');
    document.getElementById('assignment-id').value = id;
    document.getElementById('eval-details').innerHTML = `
        <div style="margin-bottom: 0.5rem; color: var(--text-muted); font-size: 0.85rem;">ASSESSING CANDIDATE</div>
        <div style="font-size: 1.1rem; font-weight: 600; color: var(--primary-color);">${name}</div>
        <div style="margin-top: 0.25rem;">Technology: ${tech}</div>
    `;
}

function closeEvalModal() {
    document.getElementById('eval-modal').classList.remove('active');
}

document.getElementById('eval-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const assignmentId = document.getElementById('assignment-id').value;
    const score = document.getElementById('score').value;
    const comments = document.getElementById('comments').value;

    try {
        await Api.post('/evaluations/submit', {
            assignment: { id: assignmentId },
            score: parseInt(score),
            comments: comments
        });
        alert('Evaluation Submitted!');
        closeEvalModal();
        const user = JSON.parse(localStorage.getItem('user'));
        loadAssignments(user.id);
    } catch (e) {
        alert('Submission failed: ' + e.message);
    }
});
