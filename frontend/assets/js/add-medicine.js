let editMedId = localStorage.getItem("editMedId");

document.addEventListener("DOMContentLoaded", async () => {
    // لو إحنا في وضع التعديل
    if (editMedId) {
        document.getElementById("pageTitle").innerText = "Edit Medicine";
        document.getElementById("saveBtn").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Update Medicine';
        await loadMedicineData();
    }
});

// جلب بيانات الدواء من الداتا بيز عشان نعدلها
async function loadMedicineData() {
    try {
        const response = await fetch(`http://localhost:5000/api/pharmacy/${editMedId}`);
        const med = await response.json();

        if (response.ok) {
            document.getElementById("medName").value = med.name || "";
            document.getElementById("medCategory").value = med.category || "";
            document.getElementById("medQty").value = med.stock || 0;
            document.getElementById("medPrice").value = med.price || 0;
            document.getElementById("medExpiry").value = med.expiryDate || "";
        }
    } catch (error) {
        console.error("Error loading medicine:", error);
    }
}

// إضافة أو تعديل الدواء
async function saveMedicine() {
    let name = document.getElementById("medName").value.trim();
    let category = document.getElementById("medCategory").value;
    let stock = parseInt(document.getElementById("medQty").value); // الداتا بيز طالباها باسم stock
    let price = parseFloat(document.getElementById("medPrice").value);
    let expiryDate = document.getElementById("medExpiry").value; // الداتا بيز طالباها باسم expiryDate

    // 1. فحص البيانات الفارغة
    if (!name || !category || isNaN(stock) || isNaN(price) || !expiryDate) {
        Swal.fire({ icon: 'warning', title: 'Missing Info', text: 'Please fill all required fields.' });
        return;
    }

    // 2. فحص تاريخ الصلاحية
    let today = new Date().toISOString().split('T')[0];
    if (expiryDate < today) {
        Swal.fire({ icon: 'error', title: 'Expired!', text: 'You cannot add an expired medicine to the stock.' });
        return;
    }

    // 3. تجهيز أوبجكت الدواء للباك إيند
    let medicineData = {
        name,
        category,
        stock,
        price,
        expiryDate
    };

    try {
        Swal.fire({ title: 'Saving...', allowOutsideClick: false, didOpen: () => { Swal.showLoading() } });

        let url = 'http://localhost:5000/api/pharmacy/add';
        let method = 'POST';

        // لو فيه ID يبقى إحنا بنعمل Update مش Add
        if (editMedId) {
            url = `http://localhost:5000/api/pharmacy/update/${editMedId}`;
            method = 'PUT';
        }

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(medicineData)
        });

        const data = await response.json();

        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: editMedId ? 'Medicine Updated!' : 'Medicine Added!',
                text: 'Stock has been updated successfully.',
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                localStorage.removeItem("editMedId");
                window.location.href = "pharmacy.html";
            });
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: data.error || 'Failed to save medicine.' });
        }
    } catch (error) {
        console.error("Save Error:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
    }
}

function goBack() {
    localStorage.removeItem("editMedId");
    window.location.href = "pharmacy.html";
}