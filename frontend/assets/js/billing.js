let invoices = [];
let filteredInvoices = [];
let currentPage = 1;
let rowsPerPage = 5;

document.addEventListener("DOMContentLoaded", () => {
    fetchInvoices();
});

// 1. جلب الفواتير من الباك إيند
async function fetchInvoices() {
    try {
        const response = await fetch('http://localhost:5000/api/billing/all');
        const data = await response.json();

        if (response.ok) {
            invoices = data;
            filteredInvoices = invoices;
            renderTable();
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load invoices' });
        }
    } catch (error) {
        console.error("Error fetching invoices:", error);
        Swal.fire({ icon: 'error', title: 'Connection Error', text: 'Could not connect to the database.' });
    }
}

// 2. حساب الإحصائيات المالية من الداتا الحقيقية
function calculateFinanceStats() {
    let totalCount = invoices.length;
    let totalRevenue = 0;
    let pendingRevenue = 0;

    invoices.forEach(inv => {
        let amount = parseFloat(inv.amount) || 0;
        if (inv.paymentStatus === "Paid") {
            totalRevenue += amount;
        } else {
            pendingRevenue += amount;
        }
    });

    let totalEl = document.getElementById("totalInvoicesCount");
    let revEl = document.getElementById("totalRevenue");
    let pendEl = document.getElementById("pendingRevenue");

    if (totalEl) totalEl.innerText = totalCount;
    if (revEl) revEl.innerText = totalRevenue.toLocaleString() + " EGP";
    if (pendEl) pendEl.innerText = pendingRevenue.toLocaleString() + " EGP";
}

// 3. رسم جدول الفواتير
function renderTable() {
    let tbody = document.querySelector("#billingTable tbody");
    if (!tbody) return;

    let table = document.getElementById("billingTable");
    let emptyState = document.getElementById("emptyState");
    let paginationContainer = document.getElementById("pagination");

    tbody.innerHTML = "";
    calculateFinanceStats();

    if (filteredInvoices.length === 0) {
        if (table) table.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "none";
        if (emptyState) emptyState.style.display = "block";
    } else {
        if (table) table.style.display = "table";
        if (emptyState) emptyState.style.display = "none";
        if (paginationContainer) paginationContainer.style.display = "flex";

        let start = (currentPage - 1) * rowsPerPage;
        let end = start + rowsPerPage;
        let paginatedData = filteredInvoices.slice(start, end);

        paginatedData.forEach((inv, index) => {
            let invId = inv._id;
            // تنسيق رقم الفاتورة عشان يبقى شكله حلو (INV-اخر 6 ارقام)
            let displayId = "INV-" + invId.substring(18).toUpperCase();

            // تظبيط التاريخ
            let dateObj = new Date(inv.createdAt);
            let displayDate = dateObj.toLocaleDateString();

            let patientName = inv.patient ? inv.patient.name : "Unknown";
            let amount = inv.amount;
            let status = inv.paymentStatus;

            let statusClass = status === "Paid" ? "status-completed" : "status-cancelled";

            // تحديد شكل زرار الدفع (لو ادفعت خلاص بنخليه رمادي ومقفول)
            let payButtonHtml = status === "Paid"
                ? `<button class="edit" style="background: #94a3b8; cursor: not-allowed;" title="Already Paid"><i class="fa-solid fa-check-double"></i></button>`
                : `<button class="edit" title="Process Payment" onclick="processPayment('${invId}')"><i class="fa-solid fa-money-bill-wave"></i></button>`;

            let row = `
                <tr>
                    <td>${start + index + 1}</td>
                    <td><strong>${displayId}</strong></td>
                    <td>${displayDate}</td>
                    <td>${patientName}</td>
                    <td style="font-weight: bold; color: #1e293b;">${amount} EGP</td>
                    <td><span class="status-badge ${statusClass}">${status}</span></td>
                    <td>
                        <button class="print-btn" title="Print Invoice" onclick="printInvoice('${invId}')"><i class="fa-solid fa-print"></i></button>
                        ${payButtonHtml}
                        <button class="delete" title="Delete" onclick="deleteInvoice('${invId}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });

        renderPagination();
    }
}

// 4. دالة دفع الفاتورة (بتكلم الباك إيند)
function processPayment(id) {
    Swal.fire({
        title: 'Process Payment',
        text: 'Select payment method:',
        input: 'select',
        inputOptions: {
            'Cash': 'Cash (كاش)',
            'Credit Card': 'Credit Card (فيزا)',
            'Insurance': 'Insurance (تأمين)'
        },
        inputPlaceholder: 'Select method',
        showCancelButton: true,
        confirmButtonText: 'Pay Now',
        confirmButtonColor: '#10b981'
    }).then(async (result) => {
        if (result.isConfirmed && result.value) {
            try {
                Swal.fire({ title: 'Processing...', allowOutsideClick: false, didOpen: () => { Swal.showLoading() } });

                const response = await fetch(`http://localhost:5000/api/billing/pay/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ paymentMethod: result.value })
                });

                if (response.ok) {
                    Swal.fire({ title: 'Paid!', text: `Payment processed via ${result.value}.`, icon: 'success', timer: 1500, showConfirmButton: false });
                    fetchInvoices(); // ريفرش للجدول عشان الإحصائيات تتحدث
                } else {
                    Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not process payment.' });
                }
            } catch (error) {
                console.error("Payment Error:", error);
                Swal.fire({ icon: 'error', title: 'Error', text: 'Server connection failed.' });
            }
        }
    });
}

// 5. حذف الفاتورة
function deleteInvoice(id) {
    Swal.fire({
        title: 'Delete Invoice?',
        text: "This action cannot be undone!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:5000/api/billing/delete/${id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    Swal.fire({ title: 'Deleted!', text: 'Invoice removed.', icon: 'success', timer: 1500, showConfirmButton: false });
                    fetchInvoices();
                } else {
                    Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete invoice.' });
                }
            } catch (error) {
                Swal.fire({ icon: 'error', title: 'Error', text: 'Server connection failed.' });
            }
        }
    });
}

// 6. طباعة الفاتورة 
function printInvoice(id) {
    let inv = invoices.find(i => i._id === id);
    if (!inv) return;

    let displayId = "INV-" + inv._id.substring(18).toUpperCase();
    let displayDate = new Date(inv.createdAt).toLocaleString();
    let patientName = inv.patient ? inv.patient.name : "Unknown";
    let doctorName = inv.doctor ? inv.doctor.name : "Unknown";

    let printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write(`
        <html>
        <head>
            <title>Print Invoice - ${displayId}</title>
            <style>
                body{font-family: Arial, sans-serif; padding: 40px; color: #333;} 
                .header{text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px;} 
                .header h1 { color: #1e293b; margin: 0; }
                .details{line-height: 1.8; font-size: 16px;} 
                .total{font-size: 24px; font-weight: bold; margin-top: 40px; border-top: 2px solid #e2e8f0; padding-top: 20px; text-align: right; color: #10b981;}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Hospital Official Invoice</h1>
                <p style="color: #64748b;">Invoice ID: ${displayId}</p>
            </div>
            <div class="details">
                <p><strong>Date:</strong> ${displayDate}</p>
                <p><strong>Patient Name:</strong> ${patientName}</p>
                <p><strong>Doctor / Consultant:</strong> Dr. ${doctorName}</p>
                <p><strong>Status:</strong> ${inv.paymentStatus} ${inv.paymentStatus === 'Paid' ? `(via ${inv.paymentMethod})` : ''}</p>
            </div>
            <div class="total">
                <p>Total Amount: ${inv.amount} EGP</p>
            </div>
            <p style="text-align:center; margin-top:50px; color:#888; font-size: 12px;">Thank you for trusting our hospital.</p>
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500); // ديلاي بسيط عشان الستايل يلحق يحمل
}

// 7. الترقيم والبحث
function renderPagination() {
    let paginationContainer = document.getElementById("pagination");
    if (!paginationContainer) return;
    paginationContainer.innerHTML = "";
    let totalPages = Math.ceil(filteredInvoices.length / rowsPerPage);
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        let pageBtn = document.createElement("button");
        pageBtn.innerText = i;
        if (i === currentPage) pageBtn.classList.add("active");
        pageBtn.onclick = () => { currentPage = i; renderTable(); };
        pageBtn.style = "padding: 8px 15px; border: 1px solid #3b82f6; background-color: white; color: #3b82f6; border-radius: 5px; cursor: pointer; margin: 0 5px;";
        if (i === currentPage) { pageBtn.style.backgroundColor = "#3b82f6"; pageBtn.style.color = "white"; }
        paginationContainer.appendChild(pageBtn);
    }
}

let searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("keyup", function () {
        let val = this.value.toLowerCase().trim();
        filteredInvoices = invoices.filter(inv => {
            let pName = inv.patient ? inv.patient.name.toLowerCase() : "";
            let invId = "INV-" + inv._id.substring(18).toLowerCase();
            return pName.includes(val) || invId.includes(val);
        });
        currentPage = 1;
        renderTable();
    });
}