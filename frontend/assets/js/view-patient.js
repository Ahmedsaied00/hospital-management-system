document.addEventListener("DOMContentLoaded", () => {
    // 1. نجيب كل المرضى من الـ LocalStorage
    let patients = JSON.parse(localStorage.getItem("patients")) || [];

    // 2. نجيب رقم (index) المريض اللي اليوزر داس عليه من صفحة الجدول
    let selectedIndex = localStorage.getItem("selectedPatient");

    // 3. نتأكد إن في مريض فعلاً متسجل
    if (selectedIndex !== null && selectedIndex !== "") {
        let index = parseInt(selectedIndex);
        let p = patients[index];

        if (p) {
            // 4. نعرض البيانات في الـ HTML
            document.getElementById("v-name").innerText = p.name || "N/A";
            document.getElementById("v-age").innerText = p.age || "N/A";
            document.getElementById("v-gender").innerText = p.gender || "N/A";

            // البيانات الجديدة
            document.getElementById("v-nid").innerText = p.nationalId || "Not Registered";
            document.getElementById("v-blood").innerText = p.bloodType || "Not Registered";

            document.getElementById("v-phone").innerText = p.phone || "N/A";
            document.getElementById("v-address").innerText = p.address || "N/A";
            document.getElementById("v-gov").innerText = p.governorate || "N/A";
            document.getElementById("v-file").innerText = p.fileNumber || "N/A";

            // صلحنا التاريخ، ولو المريض قديم ومتسجل بكلمة date هيقراها برضه عشان ميطلعش undefined
            document.getElementById("v-date").innerText = p.registrationDate || p.date || "N/A";
        } else {
            // لو المريض مش موجود (تم حذفه مثلاً)
            alert("Patient data not found.");
            window.location.href = "patients.html";
        }
    } else {
        // لو حد فتح الصفحة دي من غير ما يدوس على زرار View
        window.location.href = "patients.html";
    }
});