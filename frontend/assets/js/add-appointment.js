let editAppId = localStorage.getItem("editAppId");
let allDoctors = [];
let allPatients = [];

document.addEventListener("DOMContentLoaded", async () => {
    // 1. نغير العنوان لو في وضع التعديل
    if (editAppId) {
        let titleElement = document.getElementById("pageTitle");
        if (titleElement) titleElement.innerText = "Edit Appointment";
    }

    // 2. نجيب بيانات الدكاترة والمرضى من الداتا بيز عشان نملى القوائم
    await loadDropdownData();

    // 3. لو إحنا في وضع التعديل، نجيب بيانات الحجز نفسه ونعرضها
    if (editAppId) {
        await loadAppointmentData();
    }
});

async function loadDropdownData() {
    try {
        // جلب المرضى
        const pRes = await fetch('http://localhost:5000/api/patients/all');
        allPatients = await pRes.json();
        let pSelect = document.getElementById("patientSelect");

        allPatients.forEach(p => {
            let opt = document.createElement("option");
            opt.value = p._id; // القيمة اللي هتتسيف هي الـ ID الحقيقي
            opt.innerText = `${p.name} (File: ${p.fileNumber})`;
            pSelect.appendChild(opt);
        });

        // جلب الدكاترة
        const dRes = await fetch('http://localhost:5000/api/doctors/all');
        allDoctors = await dRes.json();
        let dSelect = document.getElementById("doctorSelect");

        allDoctors.forEach(d => {
            let opt = document.createElement("option");
            opt.value = d._id;
            opt.innerText = `Dr. ${d.name} (${d.specialization})`;
            dSelect.appendChild(opt);
        });
    } catch (error) {
        console.error("Error loading dropdowns:", error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load patients or doctors data.' });
    }
}

// تحديث خانة (السعر والتخصص) أول ما نختار اسم الدكتور
function updateDoctorInfo() {
    let selectedDocId = document.getElementById("doctorSelect").value;
    let infoInput = document.getElementById("docInfo");

    if (selectedDocId) {
        let doc = allDoctors.find(d => d._id === selectedDocId);
        if (doc) {
            infoInput.value = `${doc.specialization} | Fee: ${doc.consultationFee} EGP`;
        }
    } else {
        infoInput.value = "";
    }
}

// جلب بيانات الحجز لو كنا دايسين Edit
async function loadAppointmentData() {
    try {
        const response = await fetch(`http://localhost:5000/api/appointments/${editAppId}`);
        const app = await response.json();

        if (response.ok) {
            // الداتا بيز بترجع المريض والدكتور كـ Object عشان احنا مستخدمين populate، فناخد منهم الـ _id
            let pId = app.patient._id || app.patient;
            let dId = app.doctor._id || app.doctor;

            if (document.getElementById("patientSelect")) document.getElementById("patientSelect").value = pId;
            if (document.getElementById("doctorSelect")) {
                document.getElementById("doctorSelect").value = dId;
                updateDoctorInfo(); // نشغل دي عشان السعر يظهر
            }
            if (document.getElementById("appDate")) document.getElementById("appDate").value = app.appointmentDate || "";
            if (document.getElementById("appTime")) document.getElementById("appTime").value = app.appointmentTime || "";
            if (document.getElementById("appStatus")) document.getElementById("appStatus").value = app.status || "Pending";
        }
    } catch (error) {
        console.error("Error fetching appointment:", error);
    }
}

// دالة حفظ الموعد
async function saveAppointment() {
    let patient = document.getElementById("patientSelect").value;
    let doctor = document.getElementById("doctorSelect").value;
    let appointmentDate = document.getElementById("appDate").value;
    let appointmentTime = document.getElementById("appTime").value;
    let status = document.getElementById("appStatus").value;

    if (!patient || !doctor || !appointmentDate || !appointmentTime) {
        Swal.fire({ icon: 'warning', title: 'Oops!', text: 'Please fill all appointment details.' });
        return;
    }

    // فحص التاريخ (منع الحجز في الماضي)
    let todayDate = new Date();
    // تظبيط فرق التوقيت عشان التاريخ يطلع مظبوط
    let todayStr = new Date(todayDate.getTime() - (todayDate.getTimezoneOffset() * 60000)).toISOString().split("T")[0];

    if (appointmentDate < todayStr) {
        Swal.fire({ icon: 'error', title: 'Invalid Date', text: 'You cannot book an appointment in the past!' });
        return;
    }

    // تجهيز الداتا للباك إيند
    let appData = { patient, doctor, appointmentDate, appointmentTime, status };

    try {
        Swal.fire({ title: 'Saving...', allowOutsideClick: false, didOpen: () => { Swal.showLoading() } });

        let url = 'http://localhost:5000/api/appointments/add';
        let method = 'POST';

        if (editAppId) {
            url = `http://localhost:5000/api/appointments/update/${editAppId}`;
            method = 'PUT';
        }

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(appData)
        });

        const data = await response.json();

        if (!response.ok) {
            Swal.fire({ icon: 'error', title: 'Error!', text: data.error || 'Failed to book appointment.' });
            return;
        }

        Swal.fire({
            icon: 'success',
            title: editAppId ? 'Updated!' : 'Booked!',
            text: editAppId ? 'Appointment updated successfully.' : 'The appointment has been scheduled successfully.',
            showConfirmButton: false,
            timer: 1500
        }).then(() => {
            localStorage.removeItem("editAppId");
            window.location.href = "appointments.html";
        });

    } catch (error) {
        console.error("Error saving appointment:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
    }
}

function goBack() {
    localStorage.removeItem("editAppId");
    window.location.href = "appointments.html";
}