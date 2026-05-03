let doctors = [];
let filteredDoctors = [];
let currentPage = 1;
let rowsPerPage = 5;

document.addEventListener("DOMContentLoaded", () => {
    fetchDoctors();

    // ربط البحث والفلترة بالعناصر الصح في الـ HTML
    let searchInput = document.getElementById("searchInput");
    let filterSelect = document.getElementById("filterSpecialization");

    if (searchInput) searchInput.addEventListener("input", applyFilters);
    if (filterSelect) filterSelect.addEventListener("change", applyFilters);
});

async function fetchDoctors() {
    try {
        const response = await fetch('http://localhost:5000/api/doctors/all');
        const data = await response.json();

        if (response.ok) {
            doctors = data;
            filteredDoctors = doctors;
            updateStatsCards(); // تحديث الكروت اللي فوق
            renderTable();
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load doctors' });
        }
    } catch (error) {
        console.error("Error fetching doctors:", error);
        Swal.fire({ icon: 'error', title: 'Connection Error', text: 'Could not connect to the database.' });
    }
}

// دالة الفلترة الشاملة (بحث بالاسم + فلتر التخصص)
function applyFilters() {
    let searchInput = document.getElementById("searchInput");
    let filterSelect = document.getElementById("filterSpecialization");

    let searchValue = searchInput ? searchInput.value.toLowerCase().trim() : "";
    let filterValue = filterSelect ? filterSelect.value : "All";

    filteredDoctors = doctors.filter(doc => {
        let matchSearch = doc.name.toLowerCase().includes(searchValue) || doc.phone.includes(searchValue);
        let matchSpecialization = (filterValue === "All" || filterValue === "") ? true : doc.specialization === filterValue;

        return matchSearch && matchSpecialization;
    });

    currentPage = 1;
    renderTable();
}

function formatAMPM(time24) {
    if (!time24) return "";
    let [hours, minutes] = time24.split(':');
    hours = parseInt(hours);
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return hours.toString().padStart(2, '0') + ':' + minutes + ' ' + ampm;
}

// تحديث الكروت العلوية باستخدام الـ ID المباشر
function updateStatsCards() {
    let totalEl = document.getElementById("totalDoctorsCount");
    let topSpecEl = document.getElementById("topSpecialization");

    if (totalEl) totalEl.innerText = doctors.length;

    if (topSpecEl) {
        if (doctors.length === 0) {
            topSpecEl.innerText = "-";
        } else {
            let specCounts = {};
            let maxCount = 0;
            let topSpec = "-";

            doctors.forEach(doc => {
                let spec = doc.specialization;
                specCounts[spec] = (specCounts[spec] || 0) + 1;
                if (specCounts[spec] > maxCount) {
                    maxCount = specCounts[spec];
                    topSpec = spec;
                }
            });
            topSpecEl.innerText = topSpec;
        }
    }
}

function renderTable() {
    let tbody = document.querySelector("#doctorsTable tbody");
    if (!tbody) return;

    let table = document.getElementById("doctorsTable");
    let emptyState = document.getElementById("emptyState");
    let paginationContainer = document.getElementById("pagination");

    tbody.innerHTML = "";

    if (filteredDoctors.length === 0) {
        if (table) table.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "none";
        if (emptyState) emptyState.style.display = "block";
    } else {
        if (table) table.style.display = "table";
        if (emptyState) emptyState.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "flex";

        let start = (currentPage - 1) * rowsPerPage;
        let end = start + rowsPerPage;
        let paginatedData = filteredDoctors.slice(start, end);

        paginatedData.forEach((doc, index) => {
            let doctorId = doc._id;
            let startT = formatAMPM(doc.startTime);
            let endT = formatAMPM(doc.endTime);

            let row = `
                <tr>
                    <td>${start + index + 1}</td>
                    <td>${doc.name}</td>
                    <td>${doc.specialization}</td>
                    <td>${doc.phone}</td>
                    <td><span style="background: #e2e8f0; padding: 4px 8px; border-radius: 6px; font-size: 13px;">${doc.room || '-'}</span></td>
                    <td>
                        <div style="font-weight: 500;">${doc.workingDays}</div>
                        <small style="color: #64748b; font-size: 12px;"><i class="fa-regular fa-clock"></i> ${startT} - ${endT}</small>
                    </td>
                    <td style="font-weight: bold; color: #10b981;">${doc.consultationFee} EGP</td>
                    <td>
                        <button class="edit" onclick="editDoctor('${doctorId}')">Edit</button>
                        <button class="delete" onclick="deleteDoctor('${doctorId}')">Delete</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });

        renderPagination();
    }
}

function renderPagination() {
    let paginationContainer = document.getElementById("pagination");
    if (!paginationContainer) return;

    paginationContainer.innerHTML = "";
    let totalPages = Math.ceil(filteredDoctors.length / rowsPerPage);

    if (totalPages <= 1) {
        paginationContainer.style.display = "none";
        return;
    }

    let prevBtn = document.createElement("button");
    prevBtn.innerText = "Prev";
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
        }
    };
    paginationContainer.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
        let pageBtn = document.createElement("button");
        pageBtn.innerText = i;
        if (i === currentPage) pageBtn.classList.add("active");
        pageBtn.onclick = () => {
            currentPage = i;
            renderTable();
        };
        paginationContainer.appendChild(pageBtn);
    }

    let nextBtn = document.createElement("button");
    nextBtn.innerText = "Next";
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderTable();
        }
    };
    paginationContainer.appendChild(nextBtn);
}

function deleteDoctor(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this data from the database!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:5000/api/doctors/delete/${id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    Swal.fire({ title: 'Deleted!', text: 'Doctor has been deleted.', icon: 'success', timer: 1500, showConfirmButton: false });
                    fetchDoctors();
                } else {
                    Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete the doctor.' });
                }
            } catch (error) {
                console.error("Delete Error:", error);
                Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
            }
        }
    });
}

function editDoctor(id) {
    localStorage.setItem("editDoctorId", id);
    window.location.href = "add-doctor.html";
}