// غيرنا الاسم لـ ID عشان هنعتمد على قاعدة البيانات
let editDoctorId = localStorage.getItem("editDoctorId");

document.addEventListener("DOMContentLoaded", async () => {

    // لو إحنا في وضع التعديل (Edit Mode)
    if (editDoctorId) {
        let titleElement = document.getElementById("pageTitle");
        if (titleElement) titleElement.innerText = "Edit Doctor";

        try {
            // بنجيب بيانات الدكتور من السيرفر
            const response = await fetch(`http://localhost:5000/api/doctors/${editDoctorId}`);
            const doc = await response.json();

            if (response.ok) {
                // بنملى الفورم بالبيانات اللي رجعت
                if (document.getElementById("name")) document.getElementById("name").value = doc.name || "";
                if (document.getElementById("specialization")) document.getElementById("specialization").value = doc.specialization || "";
                if (document.getElementById("phone")) document.getElementById("phone").value = doc.phone || "";
                if (document.getElementById("room")) document.getElementById("room").value = doc.room || "";
                if (document.getElementById("fee")) document.getElementById("fee").value = doc.consultationFee || "";
                if (document.getElementById("days")) document.getElementById("days").value = doc.workingDays || "";
                if (document.getElementById("startTime")) document.getElementById("startTime").value = doc.startTime || "";
                if (document.getElementById("endTime")) document.getElementById("endTime").value = doc.endTime || "";
            } else {
                console.error("Doctor not found in DB");
            }
        } catch (error) {
            console.error("Error fetching doctor:", error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Could not load doctor data.' });
        }
    }
});

async function saveDoctor() {
    let name = document.getElementById("name").value.trim();
    let specialization = document.getElementById("specialization").value;
    let phone = document.getElementById("phone").value.trim();
    let room = document.getElementById("room").value.trim();
    let fee = parseFloat(document.getElementById("fee").value.trim());
    let days = document.getElementById("days").value;
    let startTime = document.getElementById("startTime").value;
    let endTime = document.getElementById("endTime").value;

    // Validation
    if (!name || !specialization) return Swal.fire({ icon: 'warning', title: 'Missing Data', text: 'Please enter name and specialization.' });

    let phoneRegex = /^01[0125][0-9]{8}$/;
    if (!phone || !phoneRegex.test(phone)) return Swal.fire({ icon: 'error', title: 'Invalid Phone', text: 'Enter a valid Egyptian mobile number.' });

    if (!days) return Swal.fire({ icon: 'warning', title: 'Missing Days', text: 'Please select working days.' });
    if (!startTime || !endTime) return Swal.fire({ icon: 'warning', title: 'Missing Hours', text: 'Please select both start and end times.' });
    if (!fee || isNaN(fee) || fee < 0) return Swal.fire({ icon: 'error', title: 'Invalid Fee', text: 'Consultation fee must be a valid positive number.' });

    // تجهيز الداتا عشان تتبعت للسيرفر (بنفس أسماء الـ Model)
    let doctorData = {
        name,
        specialization,
        phone,
        room,
        workingDays: days,
        startTime,
        endTime,
        consultationFee: fee
    };

    try {
        Swal.fire({ title: 'Saving...', allowOutsideClick: false, didOpen: () => { Swal.showLoading() } });

        let url = 'http://localhost:5000/api/doctors/add';
        let method = 'POST';

        // لو في وضع التعديل، نغير المسار للـ Update
        if (editDoctorId) {
            url = `http://localhost:5000/api/doctors/update/${editDoctorId}`;
            method = 'PUT';
        }

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doctorData)
        });

        const data = await response.json();

        if (!response.ok) {
            Swal.fire({ icon: 'error', title: 'Error!', text: data.error || 'Failed to save doctor.' });
            return;
        }

        Swal.fire({
            icon: 'success',
            title: editDoctorId ? 'Updated!' : 'Saved!',
            text: editDoctorId ? 'Doctor data updated successfully.' : 'New doctor added successfully.',
            showConfirmButton: false,
            timer: 1500
        }).then(() => {
            localStorage.removeItem("editDoctorId");
            window.location.href = "doctors.html";
        });

    } catch (error) {
        console.error("Error saving doctor:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
    }
}

function goBack() {
    localStorage.removeItem("editDoctorId");
    window.location.href = "doctors.html";
}