let appointments = [];
let filteredApps = [];
let currentPage = 1;
let rowsPerPage = 5;

document.addEventListener("DOMContentLoaded", () => {
    fetchAppointments();
});

// 1. جلب المواعيد من قاعدة البيانات
async function fetchAppointments() {
    try {
        const response = await fetch('http://localhost:5000/api/appointments/all');
        const data = await response.json();

        if (response.ok) {
            appointments = data;
            filteredApps = appointments;
            renderTable();
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load appointments' });
        }
    } catch (error) {
        console.error("Error fetching appointments:", error);
        Swal.fire({ icon: 'error', title: 'Connection Error', text: 'Could not connect to the database.' });
    }
}

// دالة تحويل الوقت (عشان يبقى AM/PM وشكله حلو)
function formatAMPM(time24) {
    if (!time24) return "";
    let [hours, minutes] = time24.split(':');
    hours = parseInt(hours);
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return hours.toString().padStart(2, '0') + ':' + minutes + ' ' + ampm;
}

// 2. دالة رسم الجدول
function renderTable() {
    let tbody = document.querySelector("#appTable tbody");
    if (!tbody) return;

    let emptyState = document.getElementById("emptyState");
    let table = document.getElementById("appTable");
    let paginationContainer = document.getElementById("pagination");

    tbody.innerHTML = "";

    if (filteredApps.length === 0) {
        if (table) table.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "none";
        if (emptyState) emptyState.style.display = "block";
    } else {
        if (table) table.style.display = "table";
        if (emptyState) emptyState.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "flex";

        let start = (currentPage - 1) * rowsPerPage;
        let end = start + rowsPerPage;
        let paginatedData = filteredApps.slice(start, end);

        paginatedData.forEach((app, index) => {
            let appId = app._id;
            let safeStatus = app.status || 'Pending';
            let statusClass = `status-${safeStatus.toLowerCase()}`;

            // حماية الكود: لو المريض أو الدكتور اتمسحوا من الداتا بيز
            let pName = app.patient ? app.patient.name : 'Unknown Patient';
            let pPhone = app.patient && app.patient.phone ? app.patient.phone : '';
            let dName = app.doctor ? app.doctor.name : 'Unknown Doctor';
            let dSpec = app.doctor ? app.doctor.specialization : '';
            let dFee = (app.doctor && app.doctor.consultationFee) ? app.doctor.consultationFee : '-';

            let formattedTime = formatAMPM(app.appointmentTime);

            let row = `
                <tr>
                    <td>${start + index + 1}</td>
                    <td><strong>${pName}</strong><br><small style="color:#64748b">${pPhone}</small></td>
                    <td>Dr. ${dName}<br><small style="color:#64748b">${dSpec}</small></td>
                    <td class="app-time-cell">
                        <i class="fa-regular fa-calendar"></i> ${app.appointmentDate || 'N/A'}<br>
                        <i class="fa-regular fa-clock"></i> ${formattedTime}
                    </td>
                    <td><span class="status-badge ${statusClass}">${safeStatus}</span></td>
                    <td style="font-weight: bold; color: #10b981;">${dFee} EGP</td>
                    <td>
                        <button class="edit" title="Change Status" onclick="changeStatus('${appId}', '${safeStatus}')"><i class="fa-solid fa-arrows-rotate"></i></button>
                        <button class="delete" title="Delete" onclick="deleteApp('${appId}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });

        renderPagination();
    }
}

// 3. دالة البحث الذكي (في الداتا اللي جاية من السيرفر)
let searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("keyup", function () {
        let val = this.value.toLowerCase().trim();
        filteredApps = appointments.filter(app => {
            let pName = app.patient ? app.patient.name.toLowerCase() : "";
            let dName = app.doctor ? app.doctor.name.toLowerCase() : "";
            let pPhone = app.patient && app.patient.phone ? app.patient.phone : "";

            return pName.includes(val) || dName.includes(val) || pPhone.includes(val);
        });
        currentPage = 1;
        renderTable();
    });
}

// 4. ترقيم الصفحات
function renderPagination() {
    let paginationContainer = document.getElementById("pagination");
    if (!paginationContainer) return;
    paginationContainer.innerHTML = "";

    let totalPages = Math.ceil(filteredApps.length / rowsPerPage);
    if (totalPages <= 1) {
        paginationContainer.style.display = "none";
        return;
    } else {
        paginationContainer.style.display = "flex";
    }

    let prevBtn = document.createElement("button");
    prevBtn.innerText = "Prev";
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => { if (currentPage > 1) { currentPage--; renderTable(); } };
    paginationContainer.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
        let pageBtn = document.createElement("button");
        pageBtn.innerText = i;
        if (i === currentPage) pageBtn.classList.add("active");
        pageBtn.onclick = () => { currentPage = i; renderTable(); };
        paginationContainer.appendChild(pageBtn);
    }

    let nextBtn = document.createElement("button");
    nextBtn.innerText = "Next";
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => { if (currentPage < totalPages) { currentPage++; renderTable(); } };
    paginationContainer.appendChild(nextBtn);
}

// 5. تغيير حالة الموعد في الداتا بيز
function changeStatus(id, currentStatus) {
    Swal.fire({
        title: 'Update Status',
        input: 'select',
        inputOptions: {
            'Pending': 'Pending (قيد الانتظار)',
            'Confirmed': 'Confirmed (تم التأكيد)',
            'Completed': 'Completed (تم الكشف)',
            'Cancelled': 'Cancelled (ملغي)'
        },
        inputValue: currentStatus,
        inputPlaceholder: 'Select status',
        showCancelButton: true,
        confirmButtonColor: '#3b82f6'
    }).then(async (result) => {
        if (result.isConfirmed && result.value) {
            try {
                const response = await fetch(`http://localhost:5000/api/appointments/update/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: result.value })
                });

                if (response.ok) {
                    Swal.fire({ title: 'Updated!', text: `Status changed to ${result.value}`, icon: 'success', timer: 1500, showConfirmButton: false });
                    fetchAppointments(); // تحديث الجدول من السيرفر
                } else {
                    Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not update status.' });
                }
            } catch (error) {
                Swal.fire({ icon: 'error', title: 'Error', text: 'Server connection failed.' });
            }
        }
    });
}

// 6. حذف الموعد من الداتا بيز
function deleteApp(id) {
    Swal.fire({
        title: 'Delete Appointment?',
        text: "This action cannot be undone!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:5000/api/appointments/delete/${id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    Swal.fire({ title: 'Deleted!', text: 'Appointment removed.', icon: 'success', timer: 1500, showConfirmButton: false });
                    fetchAppointments();
                } else {
                    Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete appointment.' });
                }
            } catch (error) {
                Swal.fire({ icon: 'error', title: 'Error', text: 'Server connection failed.' });
            }
        }
    });
}