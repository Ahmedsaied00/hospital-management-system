document.addEventListener("DOMContentLoaded", async () => {
    // 1. إخفاء الـ Loader
    const loader = document.getElementById("loader");

    try {
        // 2. جلب الداتا الحقيقية من الداتا بيز (كل الجداول في نفس الوقت عشان السرعة)
        const [patientsRes, doctorsRes, appointmentsRes, billingRes] = await Promise.all([
            fetch('http://localhost:5000/api/patients/all'),
            fetch('http://localhost:5000/api/doctors/all'),
            fetch('http://localhost:5000/api/appointments/all'),
            fetch('http://localhost:5000/api/billing/all')
        ]);

        const patients = await patientsRes.json();
        const doctors = await doctorsRes.json();
        const appointments = await appointmentsRes.json();
        const invoices = await billingRes.json();

        // 3. حساب الإحصائيات
        const totalPatients = patients.length || 0;
        const totalDoctors = doctors.length || 0;
        const totalAppointments = appointments.length || 0;

        // حساب الأرباح (مجموع الفواتير المدفوعة Cash فقط)
        let revenue = 0;
        if (Array.isArray(invoices)) {
            invoices.forEach(inv => {
                if (inv.paymentStatus === "Paid") {
                    revenue += parseFloat(inv.amount || 0);
                }
            });
        }

        // 4. عرض الأرقام في الكروت
        document.getElementById("countPatients").innerText = totalPatients;
        document.getElementById("countDoctors").innerText = totalDoctors;
        document.getElementById("countAppointments").innerText = totalAppointments;
        document.getElementById("totalRevenue").innerText = "$" + revenue.toLocaleString();

        // 5. تشغيل الرسوم البيانية (Charts)
        renderCharts(totalPatients, revenue);

    } catch (error) {
        console.error("Error loading dashboard data:", error);
    } finally {
        if (loader) loader.style.display = "none";
    }
});

// دالة رسم الشارتس
function renderCharts(currentPatients, currentRevenue) {
    const ctxPatients = document.getElementById('patientsChart');
    if (ctxPatients) {
        new Chart(ctxPatients.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'This Month'],
                datasets: [{
                    label: 'New Patients',
                    data: [15, 22, 30, 45, 50, currentPatients],
                    backgroundColor: '#3b82f6',
                    borderRadius: 6
                }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true } } }
        });
    }

    const ctxRevenue = document.getElementById('revenueChart');
    if (ctxRevenue) {
        new Chart(ctxRevenue.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'This Month'],
                datasets: [{
                    label: 'Revenue ($)',
                    data: [2000, 3500, 4200, 6000, 8500, currentRevenue],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true } } }
        });
    }
}