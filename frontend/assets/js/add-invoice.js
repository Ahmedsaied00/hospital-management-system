let appointmentsData = [];

document.addEventListener("DOMContentLoaded", () => {
    fetchAppointmentsForInvoice();
    calculateTotal();
});

// 1. جلب المواعيد من السيرفر وعرضها في القائمة المنسدلة
async function fetchAppointmentsForInvoice() {
    let select = document.getElementById("appointmentSelect");

    try {
        const response = await fetch('http://localhost:5000/api/appointments/all');
        const data = await response.json();

        if (response.ok) {
            appointmentsData = data;
            select.innerHTML = '<option value="">-- Select Completed/Confirmed Appointment --</option>';

            data.forEach((app, index) => {
                // هنجيب بس المواعيد اللي اتأكدت أو تمت (عشان مش منطقي نعمل فاتورة لموعد ملغي)
                if (app.status === "Confirmed" || app.status === "Completed") {
                    let pName = app.patient ? app.patient.name : "Unknown Patient";
                    let dName = app.doctor ? app.doctor.name : "Unknown Doctor";

                    let opt = document.createElement("option");
                    opt.value = index; // هنخزن الاندكس عشان نجيب باقي الداتا بسهولة
                    opt.innerText = `[${app.appointmentDate}] Patient: ${pName} | Dr. ${dName}`;
                    select.appendChild(opt);
                }
            });
        } else {
            select.innerHTML = '<option value="">Failed to load appointments</option>';
        }
    } catch (error) {
        console.error("Error:", error);
        select.innerHTML = '<option value="">Connection error</option>';
    }
}

// 2. تحديث الحقول أوتوماتيك لما اليوزر يختار موعد
function loadAppointmentData() {
    let index = document.getElementById("appointmentSelect").value;

    if (index !== "") {
        let app = appointmentsData[index];

        let pName = app.patient ? app.patient.name : "Unknown Patient";
        let dName = app.doctor ? app.doctor.name : "Unknown Doctor";
        let dFee = app.doctor && app.doctor.consultationFee ? app.doctor.consultationFee : 0;

        document.getElementById("patientName").value = pName;
        document.getElementById("doctorName").value = dName;
        document.getElementById("consultationFee").value = dFee;
    } else {
        document.getElementById("patientName").value = "";
        document.getElementById("doctorName").value = "";
        document.getElementById("consultationFee").value = 0;
    }

    calculateTotal();
}

// 3. إضافة سطر خدمة
function addServiceRow() {
    let container = document.getElementById("servicesContainer");
    let row = document.createElement("div");
    row.className = "service-row";
    row.innerHTML = `
        <input type="text" class="service-name" placeholder="Service Name (e.g., Blood Test)" style="flex: 2;">
        <input type="number" class="service-price" placeholder="Price (EGP)" value="0" style="flex: 1;" oninput="calculateTotal()">
        <button class="remove-btn" onclick="this.parentElement.remove(); calculateTotal();"><i class="fa-solid fa-xmark"></i></button>
    `;
    container.appendChild(row);
}

// 4. الحسابات الديناميكية
function calculateTotal() {
    let fee = parseFloat(document.getElementById("consultationFee").value) || 0;
    let discount = parseFloat(document.getElementById("discount").value) || 0;
    let taxRate = parseFloat(document.getElementById("tax").value) || 0;

    let servicesTotal = 0;
    let priceInputs = document.querySelectorAll(".service-price");
    priceInputs.forEach(input => {
        servicesTotal += parseFloat(input.value) || 0;
    });

    let subTotal = fee + servicesTotal;
    let amountAfterDiscount = subTotal - discount;
    if (amountAfterDiscount < 0) amountAfterDiscount = 0;

    let taxAmount = (amountAfterDiscount * taxRate) / 100;
    let grandTotal = amountAfterDiscount + taxAmount;

    document.getElementById("grandTotalDisplay").innerText = grandTotal.toFixed(2); // هنشيل كلمة EGP عشان ناخد الرقم بس للحفظ
}

// 5. حفظ الفاتورة وإرسالها للسيرفر
async function saveInvoice() {
    let index = document.getElementById("appointmentSelect").value;

    if (index === "") {
        Swal.fire({ icon: 'warning', title: 'Wait!', text: 'Please select an appointment first.' });
        return;
    }

    let selectedApp = appointmentsData[index];
    let grandTotal = parseFloat(document.getElementById("grandTotalDisplay").innerText);
    let status = document.getElementById("invoiceStatus").value;

    // تجهيز الداتا للباك إيند (بنفس أسماء حقول الـ Model)
    let invoiceData = {
        patient: selectedApp.patient._id,
        doctor: selectedApp.doctor._id,
        appointment: selectedApp._id,
        amount: grandTotal,
        paymentStatus: status,
        paymentMethod: status === 'Paid' ? 'Cash' : undefined
    };

    try {
        Swal.fire({ title: 'Generating...', allowOutsideClick: false, didOpen: () => { Swal.showLoading() } });

        const response = await fetch('http://localhost:5000/api/billing/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(invoiceData)
        });

        const data = await response.json();

        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: 'Invoice Generated!',
                text: 'The invoice has been saved to the billing system.',
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                window.location.href = "billing.html";
            });
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: data.error || 'Failed to create invoice.' });
        }
    } catch (error) {
        console.error("Save Error:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
    }
}