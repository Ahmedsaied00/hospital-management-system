// 1. التطبيق الفوري عشان نمنع الفلاش الأبيض (Flicker) أول ما الصفحة تفتح
if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
    document.addEventListener("DOMContentLoaded", () => {
        document.body.classList.add("dark");
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const darkModeToggle = document.getElementById("darkModeToggle");
    const body = document.body;

    // 2. تشغيل الزرار لو موجود في الصفحة الحالية
    if (darkModeToggle) {
        darkModeToggle.addEventListener("click", () => {
            body.classList.toggle("dark");
            document.documentElement.classList.toggle("dark"); // للـ HTML tag

            // حفظ الاختيار
            if (body.classList.contains("dark")) {
                localStorage.setItem("theme", "dark");
            } else {
                localStorage.setItem("theme", "light");
            }
        });
    }
});