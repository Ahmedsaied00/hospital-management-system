let ticketsList = [];

document.addEventListener("DOMContentLoaded", () => {
    fetchTickets();
});

// 1. جلب البيانات من الباك إيند
async function fetchTickets() {
    try {
        const response = await fetch('http://localhost:5000/api/equipment/all');
        const data = await response.json();
        if (response.ok) {
            ticketsList = data;
            renderKanban(ticketsList);
        }
    } catch (error) {
        console.error("Error fetching tickets:", error);
    }
}

// 2. رسم الكروت في الأعمدة المخصصة
function renderKanban(data) {
    const colOpen = document.getElementById("col-Open");
    const colProgress = document.getElementById("col-InProgress");
    const colResolved = document.getElementById("col-Resolved");

    // تفريغ الأعمدة قبل الرسم
    colOpen.innerHTML = ""; colProgress.innerHTML = ""; colResolved.innerHTML = "";

    data.forEach(ticket => {
        let borderClass = ticket.status === 'Open' ? 'ticket-open' : (ticket.status === 'In Progress' ? 'ticket-progress' : 'ticket-resolved');

        let cardHTML = `
            <div class="ticket-card ${borderClass}">
                <div class="ticket-title">
                    ${ticket.equipmentName}
                    <span class="ticket-date">${ticket.reportDate}</span>
                </div>
                <div class="ticket-desc">"${ticket.issueDescription}"</div>
                <div class="ticket-footer">
                    <span><i class="fa-solid fa-building-user"></i> ${ticket.department}</span>
                    <span><i class="fa-solid fa-user-pen"></i> ${ticket.reportedBy}</span>
                </div>
                <div class="ticket-actions">
                    ${ticket.status === 'Open' ? `<button class="btn-ticket btn-start" onclick="changeStatus('${ticket._id}', 'In Progress')">Start Fix</button>` : ''}
                    ${ticket.status === 'In Progress' ? `<button class="btn-ticket btn-resolve" onclick="changeStatus('${ticket._id}', 'Resolved')">Mark Resolved</button>` : ''}
                    <button class="btn-ticket btn-delete" onclick="deleteTicket('${ticket._id}')"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `;

        if (ticket.status === 'Open') colOpen.innerHTML += cardHTML;
        else if (ticket.status === 'In Progress') colProgress.innerHTML += cardHTML;
        else colResolved.innerHTML += cardHTML;
    });
}

// 3. إضافة بلاغ جديد
function addTicket() {
    const today = new Date().toISOString().split('T')[0];

    Swal.fire({
        title: 'Report Equipment Issue',
        html: `
            <input id="eqName" class="swal2-input" placeholder="Equipment Name (e.g., MRI Scanner)">
            <select id="eqDept" class="swal2-input">
                <option value="Laboratory">Laboratory</option>
                <option value="Radiology">Radiology</option>
                <option value="ICU">ICU</option>
                <option value="Operations">Operations</option>
            </select>
            <textarea id="eqDesc" class="swal2-textarea" placeholder="Describe the issue..."></textarea>
            <input id="eqReporter" class="swal2-input" placeholder="Your Name">
        `,
        confirmButtonText: 'Submit Ticket',
        confirmButtonColor: '#3b82f6',
        preConfirm: () => {
            return {
                equipmentName: document.getElementById('eqName').value,
                department: document.getElementById('eqDept').value,
                issueDescription: document.getElementById('eqDesc').value,
                reportedBy: document.getElementById('eqReporter').value,
                reportDate: today
            }
        }
    }).then(async (result) => {
        if (result.isConfirmed) {
            await fetch('http://localhost:5000/api/equipment/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(result.value)
            });
            fetchTickets();
            Swal.fire('Reported!', 'Ticket added to the board.', 'success');
        }
    });
}

// 4. تغيير الحالة (نقل الكارت من عمود لعمود)
async function changeStatus(id, newStatus) {
    await fetch(`http://localhost:5000/api/equipment/update-status/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    });
    fetchTickets();
}

// 5. حذف البلاغ
async function deleteTicket(id) {
    const res = await Swal.fire({ title: 'Delete Ticket?', icon: 'warning', showCancelButton: true });
    if (res.isConfirmed) {
        await fetch(`http://localhost:5000/api/equipment/delete/${id}`, { method: 'DELETE' });
        fetchTickets();
    }
}

// 6. شريط البحث
document.getElementById('searchInput').addEventListener('input', function (e) {
    const term = e.target.value.toLowerCase();
    const filtered = ticketsList.filter(t =>
        t.equipmentName.toLowerCase().includes(term) || t.department.toLowerCase().includes(term)
    );
    renderKanban(filtered);
});