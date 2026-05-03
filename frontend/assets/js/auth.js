document.addEventListener("DOMContentLoaded", () => {
    // 1. التفتيش على التصريح (Token)
    const token = sessionStorage.getItem("token");

    // معرفة هل إحنا في الداشبورد (بره) ولا في فولدر داخلي (زي المرضى أو الدكاترة)
    const inSubFolder = window.location.pathname.includes('/patients/') ||
        window.location.pathname.includes('/doctors/') ||
        window.location.pathname.includes('/appointments/') ||
        window.location.pathname.includes('/billing/') ||
        window.location.pathname.includes('/pharmacy/') ||
        window.location.pathname.includes('/laboratory/') ||
        window.location.pathname.includes('/operations/') ||
        window.location.pathname.includes('/bloodbank/') ||
        window.location.pathname.includes('/ambulance/') ||
        window.location.pathname.includes('/equipment/') ||
        window.location.pathname.includes('/er/');

    const loginPath = inSubFolder ? "../login.html" : "login.html";

    // لو مفيش توكن، اطرده بره على صفحة اللوجين
    if (!token) {
        window.location.replace(loginPath);
        return;
    }

    // 2. طباعة اسم اليوزر وصلاحيته في النافبار (لو موجودين في الصفحة)
    const usernameDisplay = document.getElementById("loggedUserName");
    const roleDisplay = document.getElementById("loggedUserRole");

    if (usernameDisplay) {
        usernameDisplay.innerText = sessionStorage.getItem("username") || "User";
    }
    if (roleDisplay) {
        roleDisplay.innerText = sessionStorage.getItem("role") || "Staff";
    }
});

// 3. دالة تسجيل الخروج (Logout) اللي مربوطة بالزرار الأحمر في النافبار
function logout() {
    // مسح كل بيانات الجلسة
    sessionStorage.clear();

    // توجيه لصفحة اللوجين
    const inSubFolder = window.location.pathname.includes('/patients/') ||
        window.location.pathname.includes('/doctors/') ||
        window.location.pathname.includes('/appointments/') ||
        window.location.pathname.includes('/billing/') ||
        window.location.pathname.includes('/pharmacy/') ||
        window.location.pathname.includes('/laboratory/') ||
        window.location.pathname.includes('/operations/') ||
        window.location.pathname.includes('/bloodbank/') ||
        window.location.pathname.includes('/ambulance/') ||
        window.location.pathname.includes('/equipment/') ||
        window.location.pathname.includes('/er/');

    const loginPath = inSubFolder ? "../login.html" : "login.html";
    window.location.replace(loginPath);
}