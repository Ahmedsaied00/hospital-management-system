document.addEventListener("DOMContentLoaded", async () => {
    await loadDropdowns();

    // وضع تاريخ اليوم كقيمة افتراضية لتسهيل الإدخال
    document.getElementById("opDate").value = new Date().toISOString().split('T')[0];
});

// 1. جلب المرضى والدكاترة من الداتا بيز
async function loadDropdowns() {
    try {
        // جلب المرضى
        const pRes = await fetch('http://localhost:5000/api/patients/all');
        const patients = await pRes.json();
        let pSelect = document.getElementById("opPatient");
        pSelect.innerHTML = '<option value="">-- Select Patient --</option>';

        patients.forEach(p => {
            let opt = document.createElement("option");
            opt.value = p._id; // بنسيف الـ ID بتاع المريض
            opt.innerText = `${p.name} (File: ${p.fileNumber})`;
            pSelect.appendChild(opt);
        });

        // جلب الدكاترة
        const dRes = await fetch('http://localhost:5000/api/doctors/all');
        const doctors = await dRes.json();
        let dSelect = document.getElementById("opDoctor");
        dSelect.innerHTML = '<option value="">-- Select Surgeon --</option>';

        doctors.forEach(d => {
            let opt = document.createElement("option");
            opt.value = d._id; // بنسيف الـ ID بتاع الدكتور
            opt.innerText = `Dr. ${d.name} (${d.specialization})`;
            dSelect.appendChild(opt);
        });
    } catch (error) {
        console.error("Error loading dropdowns:", error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load patients or doctors.' });
    }
}

// 2. إرسال العملية للباك إيند
async function saveOperation() {
    let patient = document.getElementById("opPatient").value;
    let doctor = document.getElementById("opDoctor").value;
    let operationName = document.getElementById("opName").value.trim();
    let roomNumber = document.getElementById("opRoom").value;
    let operationDate = document.getElementById("opDate").value;
    let operationTime = document.getElementById("opTime").value;
    let cost = parseFloat(document.getElementById("opCost").value);
    let notes = document.getElementById("opNotes").value.trim();

    let today = new Date().toISOString().split('T')[0];

    // الفحوصات الأساسية (Validation)
    if (!patient || !doctor || !operationName || !roomNumber || !operationDate || !operationTime || isNaN(cost)) {
        Swal.fire({ icon: 'warning', title: 'Missing Info', text: 'Please fill all required operation details including cost.' });
        return;
    }

    if (operationDate < today) {
        Swal.fire({ icon: 'error', title: 'Invalid Date', text: 'Operation date cannot be in the past!' });
        return;
    }

    // تجهيز الداتا بالشكل اللي الـ Schema متوقعاه
    let operationData = {
        patient,
        doctor,
        operationName,
        roomNumber,
        operationDate,
        operationTime,
        cost,
        notes
    };

    try {
        Swal.fire({ title: 'Scheduling...', allowOutsideClick: false, didOpen: () => { Swal.showLoading() } });

        const response = await fetch('http://localhost:5000/api/operations/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(operationData)
        });

        const data = await response.json();

        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: 'Operation Scheduled!',
                text: 'The operating room has been reserved.',
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                window.location.href = "operations.html";
            });
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: data.error || 'Failed to schedule operation.' });
        }
    } catch (error) {
        console.error("Save Error:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
    }
}