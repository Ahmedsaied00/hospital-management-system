let medicines = [];
let filteredMeds = [];
let currentPage = 1;
let rowsPerPage = 5;

document.addEventListener("DOMContentLoaded", () => {
    fetchMedicines();
});

// 1. جلب الأدوية من السيرفر
async function fetchMedicines() {
    try {
        const response = await fetch('http://localhost:5000/api/pharmacy/all');
        const data = await response.json();

        if (response.ok) {
            medicines = data;
            filteredMeds = medicines;
            renderTable();
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load pharmacy stock' });
        }
    } catch (error) {
        console.error("Error fetching medicines:", error);
        Swal.fire({ icon: 'error', title: 'Connection Error', text: 'Could not connect to the database.' });
    }
}

// 2. حساب الإحصائيات الذكية
function calculateStats() {
    let total = medicines.length;
    let lowStockCount = 0;
    let today = new Date().toISOString().split('T')[0];

    medicines.forEach(med => {
        let stockLevel = med.stock || 0;
        let alertLevel = 10; // رقم ثابت للتنبيه، لو الدواء أقل من 10 ينور

        // بنعد الدواء في النواقص لو مش منتهي الصلاحية وكميته قليلة
        if (stockLevel <= alertLevel && med.expiryDate >= today) {
            lowStockCount++;
        }
    });

    let totalEl = document.getElementById("totalMeds");
    let lowEl = document.getElementById("lowStockMeds");

    if (totalEl) totalEl.innerText = total;
    if (lowEl) lowEl.innerText = lowStockCount + " Items";
}

// 3. رسم الجدول والباجات
function renderTable() {
    let tbody = document.querySelector("#pharmacyTable tbody");
    if (!tbody) return;

    let table = document.getElementById("pharmacyTable");
    let emptyState = document.getElementById("emptyState");
    let paginationContainer = document.getElementById("pagination");

    tbody.innerHTML = "";
    calculateStats();

    if (filteredMeds.length === 0) {
        if (table) table.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "none";
        if (emptyState) emptyState.style.display = "block";
    } else {
        if (table) table.style.display = "table";
        if (emptyState) emptyState.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "flex";

        let start = (currentPage - 1) * rowsPerPage;
        let end = start + rowsPerPage;
        let paginatedData = filteredMeds.slice(start, end);

        let today = new Date().toISOString().split('T')[0];

        paginatedData.forEach((med, index) => {
            let medId = med._id;
            let displayId = "MED-" + medId.substring(18).toUpperCase();

            let stockLevel = med.stock || 0;
            let alertLevel = 10;

            // المنطق الذكي لتحديد حالة الدواء
            let statusText = "In Stock";
            let statusClass = "status-instock"; // تأكدي إن الكلاس ده لونه أخضر في الـ CSS عندك

            if (med.expiryDate < today) {
                statusText = "Expired";
                statusClass = "status-expired"; // أحمر
            } else if (stockLevel === 0) {
                statusText = "Out of Stock";
                statusClass = "status-expired"; // أحمر
            } else if (stockLevel <= alertLevel) {
                statusText = "Low Stock";
                statusClass = "status-lowstock"; // أصفر/برتقالي
            }

            let row = `
                <tr>
                    <td>${start + index + 1}</td>
                    <td><strong>${med.name}</strong><br><small style="color: #64748b;">${displayId}</small></td>
                    <td>${med.category}</td>
                    <td><strong>${stockLevel}</strong></td>
                    <td style="color: #10b981; font-weight: bold;">${med.price} EGP</td>
                    <td>${med.expiryDate}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>
                        <button class="edit" title="Edit" onclick="editMed('${medId}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="delete" title="Delete" onclick="deleteMed('${medId}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });

        renderPagination();
    }
}

// 4. فلترة وبحث
function filterData() {
    let searchValue = document.getElementById("searchInput").value.toLowerCase().trim();
    let catValue = document.getElementById("filterCategory").value;

    filteredMeds = medicines.filter(med => {
        let displayId = "MED-" + med._id.substring(18).toLowerCase();
        let matchSearch = med.name.toLowerCase().includes(searchValue) || displayId.includes(searchValue);
        let matchCat = catValue === "All" || med.category === catValue;
        return matchSearch && matchCat;
    });

    currentPage = 1;
    renderTable();
}

let searchInput = document.getElementById("searchInput");
if (searchInput) searchInput.addEventListener("input", filterData);

let filterCategory = document.getElementById("filterCategory");
if (filterCategory) filterCategory.addEventListener("change", filterData);

// 5. التوجيه لصفحة التعديل
function editMed(id) {
    localStorage.setItem("editMedId", id);
    window.location.href = "add-medicine.html";
}

// 6. حذف دواء من الداتا بيز
function deleteMed(id) {
    Swal.fire({
        title: 'Delete Medicine?',
        text: "Are you sure you want to remove this from inventory?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:5000/api/pharmacy/delete/${id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    Swal.fire({ title: 'Deleted!', text: 'Medicine removed from stock.', icon: 'success', timer: 1500, showConfirmButton: false });
                    fetchMedicines(); // ريفرش الجدول
                } else {
                    Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete medicine.' });
                }
            } catch (error) {
                console.error("Delete Error:", error);
                Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
            }
        }
    });
}

// 7. الترقيم
function renderPagination() {
    let paginationContainer = document.getElementById("pagination");
    if (!paginationContainer) return;
    paginationContainer.innerHTML = "";

    let totalPages = Math.ceil(filteredMeds.length / rowsPerPage);
    if (totalPages <= 1) return;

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