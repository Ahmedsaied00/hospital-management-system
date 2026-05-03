// 1. تعريف مصفوفة البيانات هنا عشان السيرش يقدر يقراها
let bloodInventory = [];

document.addEventListener("DOMContentLoaded", () => {
    fetchBloodData();
});

// جلب البيانات من الـ API
async function fetchBloodData() {
    try {
        const response = await fetch('http://localhost:5000/api/blood/all');
        const data = await response.json();

        if (response.ok) {
            bloodInventory = data; // 2. تخزين الداتا في المصفوفة
            renderTable(bloodInventory);
            updateStats(bloodInventory);
        }
    } catch (error) {
        console.error("Error fetching blood data:", error);
    }
}

// حساب الإحصائيات (تم التعديل لتكون 5 أكياس مع تغيير الألوان)
function updateStats(data) {
    let total = 0;
    data.forEach(item => total += (item.bags || 0));

    document.getElementById("totalBags").innerText = total;
    document.getElementById("availableBags").innerText = total;

    // 3. تلوين كارت المخزون حسب العدد
    const inventoryStatus = document.getElementById("inventoryStatus");
    if (total < 5) {
        inventoryStatus.innerText = "Low Stock";
        inventoryStatus.style.color = "#ef4444"; // أحمر لو خطر
    } else {
        inventoryStatus.innerText = "Stable";
        inventoryStatus.style.color = "#22c55e"; // أخضر لو أمان
    }
}

// رسم الجدول
function renderTable(data) {
    const tbody = document.querySelector("#bloodTable tbody");
    tbody.innerHTML = "";

    data.forEach((item, index) => {
        let row = `
            <tr>
                <td>${index + 1}</td>
                <td><span class="blood-badge">${item.bloodType}</span></td>
                <td><strong>${item.donorName}</strong></td>
                <td>${item.bags} Bags</td>
                <td><i class="fa-regular fa-calendar" style="color: #94a3b8; margin-right: 6px;"></i>${item.donationDate}</td>
                <td style="color: #ef4444; font-weight: bold;"><i class="fa-solid fa-stopwatch" style="margin-right: 6px;"></i>${item.expiryDate}</td>
                <td>
                    <button class="delete" title="Remove" onclick="deleteBag('${item._id}')" style="background:#fee2e2; color:#ef4444; border:none; padding:8px 12px; border-radius:6px; cursor:pointer;">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// إضافة تبرع جديد
function addNewDonation() {
    Swal.fire({
        title: 'Add Blood Donation',
        html: `
            <select id="bType" class="swal2-input" style="width: 80%;">
                <option value="A+">A+</option><option value="A-">A-</option>
                <option value="B+">B+</option><option value="B-">B-</option>
                <option value="AB+">AB+</option><option value="AB-">AB-</option>
                <option value="O+">O+</option><option value="O-">O-</option>
            </select>
            <input id="dName" class="swal2-input" placeholder="Donor Name" style="width: 80%;">
            <input id="bagsCount" type="number" class="swal2-input" placeholder="Number of Bags" value="1" style="width: 80%;">
            <input id="dDate" type="date" class="swal2-input" title="Donation Date" style="width: 80%;">
            <input id="eDate" type="date" class="swal2-input" title="Expiry Date" style="width: 80%;">
        `,
        confirmButtonText: 'Save Data',
        confirmButtonColor: '#ef4444',
        showCancelButton: true,
        preConfirm: () => {
            return {
                bloodType: document.getElementById('bType').value,
                donorName: document.getElementById('dName').value,
                bags: document.getElementById('bagsCount').value,
                donationDate: document.getElementById('dDate').value,
                expiryDate: document.getElementById('eDate').value
            }
        }
    }).then(async (result) => {
        if (result.isConfirmed) {
            const res = await fetch('http://localhost:5000/api/blood/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(result.value)
            });
            if (res.ok) {
                Swal.fire('Saved!', 'Blood data added successfully.', 'success');
                fetchBloodData();
            }
        }
    });
}

// حذف تبرع
async function deleteBag(id) {
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: "This bag will be removed from inventory.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'Yes, remove it!'
    });

    if (result.isConfirmed) {
        await fetch(`http://localhost:5000/api/blood/delete/${id}`, { method: 'DELETE' });
        fetchBloodData();
    }
}

// 4. تشغيل شريط البحث (دلوقتي هيشتغل زي الفل عشان المصفوفة اتعرفت فوق)
document.getElementById('searchInput').addEventListener('input', function (e) {
    const searchTerm = e.target.value.toLowerCase();
    const filteredData = bloodInventory.filter(item =>
        item.bloodType.toLowerCase().includes(searchTerm) ||
        item.donorName.toLowerCase().includes(searchTerm)
    );
    renderTable(filteredData);
});