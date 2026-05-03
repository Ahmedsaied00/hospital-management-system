let editPatientId = localStorage.getItem("editPatientId");

document.addEventListener("DOMContentLoaded", async () => {

    // لو إحنا في وضع التعديل (Edit Mode)
    if (editPatientId) {

        let titleElement = document.getElementById("pageTitle");
        if (titleElement) titleElement.innerText = "Edit Patient";

        try {
            // بنجيب بيانات المريض من السيرفر
            const response = await fetch(`http://localhost:5000/api/patients/${editPatientId}`);
            const patient = await response.json();

            if (response.ok) {
                // بنملى الفورم بالبيانات اللي رجعت (التأمين شغال عشان لو عنصر مش موجود)
                if (document.getElementById("name")) document.getElementById("name").value = patient.name || "";
                if (document.getElementById("age")) document.getElementById("age").value = patient.age || "";
                if (document.getElementById("gender")) document.getElementById("gender").value = patient.gender || "";
                if (document.getElementById("phone")) document.getElementById("phone").value = patient.phone || "";
                if (document.getElementById("address")) document.getElementById("address").value = patient.address || "";
                if (document.getElementById("governorate")) document.getElementById("governorate").value = patient.governorate || "Cairo";
                if (document.getElementById("nationalId")) document.getElementById("nationalId").value = patient.nationalId || "";
                if (document.getElementById("bloodType")) document.getElementById("bloodType").value = patient.bloodType || "";
                if (document.getElementById("fileNumber")) document.getElementById("fileNumber").value = patient.fileNumber || "";
                if (document.getElementById("date")) document.getElementById("date").value = patient.registrationDate || new Date(patient.createdAt).toLocaleString();
            } else {
                console.error("Patient not found in DB");
            }
        } catch (error) {
            console.error("Error fetching patient:", error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Could not load patient data.' });
        }
    } else {
        // لو إحنا في وضع إضافة مريض جديد (New Mode)
        let fileCounter = Math.floor(Math.random() * 9000) + 1000;
        if (document.getElementById("fileNumber")) document.getElementById("fileNumber").value = "MR-" + fileCounter;
        if (document.getElementById("date")) document.getElementById("date").value = new Date().toLocaleString();
    }
});

async function savePatient() {
    let name = document.getElementById("name").value.trim();
    let age = parseInt(document.getElementById("age").value.trim());
    let gender = document.getElementById("gender").value;
    let phone = document.getElementById("phone").value.trim();
    let address = document.getElementById("address").value.trim();
    let governorate = document.getElementById("governorate").value;
    let nationalId = document.getElementById("nationalId").value.trim();
    let bloodType = document.getElementById("bloodType").value;
    let fileNumber = document.getElementById("fileNumber").value;
    let registrationDate = document.getElementById("date").value;

    // Validation ...
    if (!name) return Swal.fire({ icon: 'warning', title: 'Oops...', text: 'Patient name is empty!' });
    if (!age || isNaN(age) || age <= 0 || age > 120) return Swal.fire({ icon: 'error', title: 'Invalid Age', text: 'Enter age between 1-120' });
    if (!gender) return Swal.fire({ icon: 'warning', title: 'Gender not selected', text: 'Please select a gender' });

    let phoneRegex = /^01[0125][0-9]{8}$/;
    if (!phone || !phoneRegex.test(phone)) return Swal.fire({ icon: 'error', title: 'Invalid Phone Number', text: 'Enter a valid Egyptian mobile' });

    let nationalIdRegex = /^[0-9]{14}$/;
    if (!nationalId || !nationalIdRegex.test(nationalId)) return Swal.fire({ icon: 'error', title: 'Invalid National ID', text: 'Must be 14 digits' });
    if (!bloodType) return Swal.fire({ icon: 'warning', title: 'Missing Blood Type', text: 'Please select blood type' });

    let patientData = {
        name, age, gender, phone, address, governorate, nationalId, bloodType, fileNumber, registrationDate
    };

    try {
        Swal.fire({ title: 'Saving...', allowOutsideClick: false, didOpen: () => { Swal.showLoading() } });

        let url = 'http://localhost:5000/api/patients/add'; // الديفولت إضافة
        let method = 'POST';

        // لو فيه ID، يبقى بنعدل
        if (editPatientId) {
            url = `http://localhost:5000/api/patients/update/${editPatientId}`;
            method = 'PUT';
        }

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });

        const data = await response.json();

        if (!response.ok) {
            Swal.fire({ icon: 'error', title: 'Error!', text: data.error || 'Failed to save patient.' });
            return;
        }

        Swal.fire({
            icon: 'success',
            title: editPatientId ? 'Updated!' : 'Saved!',
            text: editPatientId ? 'Patient updated successfully.' : 'New patient saved successfully.',
            showConfirmButton: false,
            timer: 1500
        }).then(() => {
            localStorage.removeItem("editPatientId"); // بننضف ورا المريض
            window.location.href = "patients.html";
        });

    } catch (error) {
        console.error("Error saving patient:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
    }
}

function goBack() {
    localStorage.removeItem("editPatientId"); // عشان لو داس رجوع من غير ما يسيف
    window.location.href = "patients.html";
}