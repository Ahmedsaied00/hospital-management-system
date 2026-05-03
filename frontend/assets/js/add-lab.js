document.addEventListener("DOMContentLoaded", async () => {
    await loadDropdowns();

    // وضع تاريخ اليوم كقيمة افتراضية
    document.getElementById("testDate").value = new Date().toISOString().split('T')[0];
});

// 1. جلب المرضى والدكاترة من السيرفر عشان نعرضهم في القوائم
async function loadDropdowns() {
    try {
        // جلب المرضى
        const pRes = await fetch('http://localhost:5000/api/patients/all');
        const patients = await pRes.json();
        let pSelect = document.getElementById("patientSelect");
        pSelect.innerHTML = '<option value="">-- Select Patient --</option>';
        patients.forEach(p => {
            let opt = document.createElement("option");
            opt.value = p._id; // القيمة اللي هتتبعت للباك إيند هي الـ ID
            opt.innerText = `${p.name} (File: ${p.fileNumber})`;
            pSelect.appendChild(opt);
        });

        // جلب الدكاترة
        const dRes = await fetch('http://localhost:5000/api/doctors/all');
        const doctors = await dRes.json();
        let dSelect = document.getElementById("doctorSelect");
        dSelect.innerHTML = '<option value="">-- Select Doctor --</option>';
        doctors.forEach(d => {
            let opt = document.createElement("option");
            opt.value = d._id;
            opt.innerText = `Dr. ${d.name} (${d.specialization})`;
            dSelect.appendChild(opt);
        });
    } catch (error) {
        console.error("Error loading data:", error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load patients or doctors data.' });
    }
}

// 2. حفظ طلب التحليل وإرساله للـ API
async function saveLabTest() {
    let patient = document.getElementById("patientSelect").value;
    let doctor = document.getElementById("doctorSelect").value;
    let testCategory = document.getElementById("testCategory").value;
    let testName = document.getElementById("testName").value.trim();
    let testDate = document.getElementById("testDate").value;
    let cost = parseFloat(document.getElementById("testPrice").value);

    // فحص البيانات الأساسية
    if (!patient || !doctor || !testCategory || !testName || !testDate || isNaN(cost)) {
        Swal.fire({ icon: 'warning', title: 'Wait!', text: 'Please fill all the main fields.' });
        return;
    }

    // تجهيز البيانات زي ما الـ Schema في الباك إيند طالباها
    let testData = {
        patient,
        doctor,
        testCategory,
        testName,
        testDate,
        cost
    };

    try {
        Swal.fire({ title: 'Sending Request...', allowOutsideClick: false, didOpen: () => { Swal.showLoading() } });

        const response = await fetch('http://localhost:5000/api/laboratory/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });

        const data = await response.json();

        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: 'Test Requested!',
                text: 'Lab technician will be notified.',
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                window.location.href = "laboratory.html";
            });
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: data.error || 'Failed to add test.' });
        }
    } catch (error) {
        console.error("Save Error:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
    }
}