let operations = [];
let filteredOps = [];
let currentPage = 1;
let rowsPerPage = 5;

document.addEventListener("DOMContentLoaded", () => {
    fetchOperations();
});

// 1. جلب العمليات من السيرفر
async function fetchOperations() {
    try {
        const response = await fetch('http://localhost:5000/api/operations/all');
        const data = await response.json();

        if (response.ok) {
            operations = data;
            filteredOps = operations;
            renderTable();
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load operations' });
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        Swal.fire({ icon: 'error', title: 'Connection Error', text: 'Could not connect to the database.' });
    }
}

// 2. حساب الإحصائيات
function calculateStats() {
    let total = operations.length;
    let active = 0;
    let completed = 0;

    operations.forEach(op => {
        if (op.status === "In Progress") active++;
        if (op.status === "Completed") completed++;
    });

    let totalEl = document.getElementById("totalOps");
    let activeEl = document.getElementById("activeOps");
    let compEl = document.getElementById("completedOps");

    if (totalEl) totalEl.innerText = total;
    if (activeEl) activeEl.innerText = active;
    if (compEl) compEl.innerText = completed;
}

// 3. رسم الجدول
function renderTable() {
    let tbody = document.querySelector("#opTable tbody");
    if (!tbody) return;

    let table = document.getElementById("opTable");
    let emptyState = document.getElementById("emptyState");
    let paginationContainer = document.getElementById("pagination");

    tbody.innerHTML = "";
    calculateStats();

    if (filteredOps.length === 0) {
        if (table) table.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "none";
        if (emptyState) emptyState.style.display = "block";
    } else {
        if (table) table.style.display = "table";
        if (emptyState) emptyState.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "flex";

        let start = (currentPage - 1) * rowsPerPage;
        let end = start + rowsPerPage;
        let paginatedData = filteredOps.slice(start, end);

        paginatedData.forEach((op, index) => {
            let opId = op._id;
            let patientName = op.patient ? op.patient.name : "Unknown Patient";
            let doctorName = op.doctor ? op.doctor.name : "Unknown Doctor";

            let safeStatus = op.status || 'Scheduled';
            // إزالة المسافات وتصغير الحروف عشان تطابق كلاسات الـ CSS
            let statusClass = `status-${safeStatus.toLowerCase().replace(/\s+/g, '')}`;

            let row = `
                <tr>
                    <td>${start + index + 1}</td>
                    <td><strong>${patientName}</strong></td>
                    <td><span style="background:#f1f5f9; padding:4px 8px; border-radius:6px; font-size:13px;">${op.operationName}</span></td>
                    <td>Dr. ${doctorName}</td>
                    <td><strong>${op.roomNumber}</strong></td>
                    <td>
                        <i class="fa-regular fa-calendar"></i> ${op.operationDate}<br>
                        <i class="fa-regular fa-clock" style="color: #64748b; font-size: 12px;"></i> <span style="color: #64748b; font-size: 12px;">${op.operationTime}</span>
                    </td>
                    <td><span class="status-badge ${statusClass}">${safeStatus}</span></td>
                    <td>
                        <button class="edit" title="Update Status" onclick="changeStatus('${opId}', '${safeStatus}')"><i class="fa-solid fa-arrows-rotate"></i></button>
                        <button class="delete" title="Delete" onclick="deleteOperation('${opId}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });

        renderPagination();
    }
}

// 4. تغيير حالة العملية في الداتا بيز
function changeStatus(id, currentStatus) {
    Swal.fire({
        title: 'Update Operation Status',
        input: 'select',
        inputOptions: {
            'Scheduled': 'Scheduled (مجدولة)',
            'In Progress': 'In Progress (جارية الآن)',
            'Completed': 'Completed (تمت بنجاح)',
            'Cancelled': 'Cancelled (ملغية)'
        },
        inputValue: currentStatus,
        showCancelButton: true,
        confirmButtonColor: '#3b82f6'
    }).then(async (result) => {
        if (result.isConfirmed && result.value) {
            try {
                const response = await fetch(`http://localhost:5000/api/operations/update/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: result.value })
                });

                if (response.ok) {
                    Swal.fire({ title: 'Updated!', icon: 'success', timer: 1000, showConfirmButton: false });
                    fetchOperations(); // تحديث الجدول أوتوماتيك
                } else {
                    Swal.fire('Error', 'Failed to update status.', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Connection error.', 'error');
            }
        }
    });
}

// 5. الحذف من الداتا بيز
function deleteOperation(id) {
    Swal.fire({
        title: 'Cancel & Remove?',
        text: "Are you sure you want to delete this operation record?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'Yes, delete!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:5000/api/operations/delete/${id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    Swal.fire({ title: 'Deleted!', text: 'Operation removed.', icon: 'success', timer: 1500, showConfirmButton: false });
                    fetchOperations();
                } else {
                    Swal.fire('Error', 'Failed to delete operation.', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Connection error.', 'error');
            }
        }
    });
}

// 6. البحث والترقيم
let searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("keyup", function () {
        let val = this.value.toLowerCase().trim();
        filteredOps = operations.filter(op => {
            let pName = op.patient ? op.patient.name.toLowerCase() : "";
            let dName = op.doctor ? op.doctor.name.toLowerCase() : "";
            let oName = op.operationName ? op.operationName.toLowerCase() : "";

            return pName.includes(val) || dName.includes(val) || oName.includes(val);
        });
        currentPage = 1;
        renderTable();
    });
}

function renderPagination() {
    let paginationContainer = document.getElementById("pagination");
    if (!paginationContainer) return;
    paginationContainer.innerHTML = "";

    let totalPages = Math.ceil(filteredOps.length / rowsPerPage);
    if (totalPages <= 1) {
        paginationContainer.style.display = "none";
        return;
    } else {
        paginationContainer.style.display = "flex";
    }

    for (let i = 1; i <= totalPages; i++) {
        let pageBtn = document.createElement("button");
        pageBtn.innerText = i;
        if (i === currentPage) pageBtn.classList.add("active");
        pageBtn.onclick = () => { currentPage = i; renderTable(); };
        pageBtn.style = "padding: 8px 15px; border: 1px solid #3b82f6; background-color: white; color: #3b82f6; border-radius: 5px; cursor: pointer; margin: 0 5px;";
        if (i === currentPage) { pageBtn.style.backgroundColor = "#3b82f6"; pageBtn.style.color = "white"; }
        paginationContainer.appendChild(pageBtn);
    }
}