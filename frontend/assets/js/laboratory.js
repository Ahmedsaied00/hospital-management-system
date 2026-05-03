let labTests = [];
let filteredTests = [];
let currentPage = 1;
let rowsPerPage = 5;

document.addEventListener("DOMContentLoaded", () => {
    fetchLabTests();
});

// 1. جلب التحاليل من الداتا بيز
async function fetchLabTests() {
    try {
        const response = await fetch('http://localhost:5000/api/laboratory/all');
        const data = await response.json();

        if (response.ok) {
            labTests = data;
            filteredTests = labTests;
            renderTable();
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load lab tests' });
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        Swal.fire({ icon: 'error', title: 'Connection Error', text: 'Could not connect to the database.' });
    }
}

// 2. حساب الإحصائيات للكروت العلوية
function calculateStats() {
    let pendingCount = 0;
    let readyCount = 0;

    labTests.forEach(test => {
        if (test.status === "Pending") pendingCount++;
        else if (test.status === "Completed") readyCount++;
    });

    let totalEl = document.getElementById("totalTests");
    let pendEl = document.getElementById("pendingTests");
    let readyEl = document.getElementById("readyTests");

    if (totalEl) totalEl.innerText = labTests.length;
    if (pendEl) pendEl.innerText = pendingCount;
    if (readyEl) readyEl.innerText = readyCount;
}

// 3. رسم الجدول
function renderTable() {
    let tbody = document.querySelector("#labTable tbody");
    if (!tbody) return;

    let table = document.getElementById("labTable");
    let emptyState = document.getElementById("emptyState");
    let paginationContainer = document.getElementById("pagination");

    tbody.innerHTML = "";
    calculateStats();

    if (filteredTests.length === 0) {
        if (table) table.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "none";
        if (emptyState) emptyState.style.display = "block";
    } else {
        if (table) table.style.display = "table";
        if (emptyState) emptyState.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "flex";

        let start = (currentPage - 1) * rowsPerPage;
        let end = start + rowsPerPage;
        let paginatedData = filteredTests.slice(start, end);

        paginatedData.forEach((test, index) => {
            let testId = test._id;
            let patientName = test.patient ? test.patient.name : "Unknown Patient";

            let safeStatus = test.status || 'Pending';
            let statusClass = "status-pending";
            if (safeStatus === "Completed") statusClass = "status-completed";
            if (safeStatus === "Cancelled") statusClass = "status-cancelled";

            // عرض جزء من النتيجة لو طويلة
            let fullResult = test.result || "";
            let shortResult = fullResult.length > 25 ? fullResult.substring(0, 25) + '...' : fullResult;
            let resultDisplay = fullResult ? shortResult : '<span style="color:#94a3b8; font-style:italic;">Waiting...</span>';

            let row = `
                <tr>
                    <td>${start + index + 1}</td>
                    <td><strong>${patientName}</strong></td>
                    <td><span style="background:#f1f5f9; padding:4px 8px; border-radius:6px; font-size:13px;">${test.testCategory} - ${test.testName}</span></td>
                    <td>${test.testDate}</td>
                    <td><span class="status-badge ${statusClass}">${safeStatus}</span></td>
                    <td class="result-cell" title="${fullResult}">${resultDisplay}</td>
                    <td>
                        <button class="add-btn" title="Add/Edit Result" onclick="addResult('${testId}')" style="padding: 8px 10px; margin-right: 5px;"><i class="fa-solid fa-file-medical"></i></button>
                        <button class="edit" title="Change Status" onclick="changeStatus('${testId}', '${safeStatus}')"><i class="fa-solid fa-arrows-rotate"></i></button>
                        <button class="delete" title="Delete" onclick="deleteTest('${testId}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });

        renderPagination();
    }
}

// 4. كتابة نتيجة التحليل (بتكلم السيرفر وتحول الحالة لـ Completed أوتوماتيك)
function addResult(id) {
    let test = labTests.find(t => t._id === id);
    if (!test) return;

    let currentResult = test.result || "";

    Swal.fire({
        title: 'Add Lab Result',
        input: 'textarea',
        inputValue: currentResult,
        inputPlaceholder: 'Type the test results here...',
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        confirmButtonText: 'Save Result'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                // لو كتب نتيجة، نعتبر التحليل Completed
                let newStatus = result.value.trim() !== "" ? "Completed" : test.status;

                const response = await fetch(`http://localhost:5000/api/laboratory/update-result/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ result: result.value, status: newStatus })
                });

                if (response.ok) {
                    Swal.fire('Saved!', 'The lab result has been added.', 'success');
                    fetchLabTests(); // ريفرش من الداتا بيز
                } else {
                    Swal.fire('Error', 'Failed to save result.', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Connection error.', 'error');
            }
        }
    });
}

// 5. تغيير الحالة يدوياً
function changeStatus(id, currentStatus) {
    let test = labTests.find(t => t._id === id);
    if (!test) return;

    Swal.fire({
        title: 'Update Status',
        input: 'select',
        inputOptions: {
            'Pending': 'Pending (قيد الانتظار)',
            'Completed': 'Completed (تم ظهور النتيجة)',
            'Cancelled': 'Cancelled (ملغي)'
        },
        inputValue: currentStatus,
        showCancelButton: true,
        confirmButtonColor: '#3b82f6'
    }).then(async (result) => {
        if (result.isConfirmed && result.value) {
            try {
                // بنبعت النتيجة القديمة زي ما هي عشان متمسحش، وبنعدل الحالة بس
                const response = await fetch(`http://localhost:5000/api/laboratory/update-result/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ result: test.result, status: result.value })
                });

                if (response.ok) {
                    Swal.fire({ title: 'Updated!', icon: 'success', timer: 1000, showConfirmButton: false });
                    fetchLabTests();
                } else {
                    Swal.fire('Error', 'Failed to update status.', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Connection error.', 'error');
            }
        }
    });
}

// 6. حذف التحليل من الداتا بيز
function deleteTest(id) {
    Swal.fire({
        title: 'Delete Request?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'Yes, delete!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:5000/api/laboratory/delete/${id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    Swal.fire({ title: 'Deleted!', text: 'Lab request removed.', icon: 'success', timer: 1500, showConfirmButton: false });
                    fetchLabTests();
                } else {
                    Swal.fire('Error', 'Failed to delete test.', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Connection error.', 'error');
            }
        }
    });
}

// 7. البحث والفلترة
let searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("keyup", function () {
        let val = this.value.toLowerCase().trim();
        filteredTests = labTests.filter(test => {
            let pName = test.patient ? test.patient.name.toLowerCase() : "";
            let tType = test.testCategory ? test.testCategory.toLowerCase() : "";
            let tName = test.testName ? test.testName.toLowerCase() : "";

            return pName.includes(val) || tType.includes(val) || tName.includes(val);
        });
        currentPage = 1;
        renderTable();
    });
}

// 8. ترقيم الصفحات
function renderPagination() {
    let paginationContainer = document.getElementById("pagination");
    if (!paginationContainer) return;
    paginationContainer.innerHTML = "";
    let totalPages = Math.ceil(filteredTests.length / rowsPerPage);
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