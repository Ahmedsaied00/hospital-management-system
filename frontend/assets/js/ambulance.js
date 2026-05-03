let ambulanceFleet = [];

document.addEventListener("DOMContentLoaded", () => {
    fetchAmbulances();
});

// جلب البيانات
async function fetchAmbulances() {
    try {
        const response = await fetch('http://localhost:5000/api/ambulances/all');
        const data = await response.json();
        if (response.ok) {
            ambulanceFleet = data;
            renderAmbulances(ambulanceFleet);
        }
    } catch (error) {
        console.error("Error fetching ambulances:", error);
    }
}

// رسم الكروت
function renderAmbulances(data) {
    const container = document.getElementById("ambulanceContainer");
    container.innerHTML = "";

    data.forEach(amb => {
        // تحديد كلاس الحالة عشان اللون
        let statusClass = "status-Available";
        if (amb.status === "On Mission") statusClass = "status-Mission";
        if (amb.status === "Maintenance") statusClass = "status-Maintenance";

        let card = `
            <div class="amb-card">
                <div class="amb-header">
                    <div class="amb-plate">
                        <i class="fa-solid fa-truck-medical" style="color: #f97316;"></i> ${amb.vehicleNumber}
                    </div>
                    <span class="status-badge ${statusClass}">${amb.status}</span>
                </div>
                <div class="amb-info">
                    <div><i class="fa-solid fa-id-card"></i> <strong>Driver:</strong> ${amb.driverName}</div>
                    <div><i class="fa-solid fa-phone"></i> <strong>Phone:</strong> ${amb.phoneNumber}</div>
                    <div><i class="fa-solid fa-location-dot"></i> <strong>Location:</strong> ${amb.currentLocation}</div>
                </div>
                <div class="amb-actions">
                    ${amb.status === 'Available' ?
                `<button class="btn-dispatch" onclick="updateStatus('${amb._id}', 'On Mission', 'En route to patient')"><i class="fa-solid fa-siren-on"></i> Dispatch</button>`
                :
                `<button class="btn-return" onclick="updateStatus('${amb._id}', 'Available', 'Hospital Base')"><i class="fa-solid fa-house-medical"></i> Return</button>`
            }
                    <button class="delete" onclick="deleteAmbulance('${amb._id}')" style="background:#f1f5f9; color:#ef4444; border:none; padding:8px; border-radius:6px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `;
        container.innerHTML += card;
    });
}

// إضافة عربية جديدة
// إضافة عربية جديدة (تم تحديثها بالرسايل)
function addAmbulance() {
    Swal.fire({
        title: 'Add New Ambulance',
        html: `
            <input id="vNum" class="swal2-input" placeholder="Plate Number (e.g., AMB-101)">
            <input id="dName" class="swal2-input" placeholder="Driver Name">
            <input id="dPhone" class="swal2-input" placeholder="Phone Number">
        `,
        confirmButtonText: 'Save Vehicle',
        confirmButtonColor: '#f97316',
        showCancelButton: true,
        preConfirm: () => {
            const vNum = document.getElementById('vNum').value;
            const dName = document.getElementById('dName').value;
            const dPhone = document.getElementById('dPhone').value;

            // التأكد إن البيانات مش فاضية
            if (!vNum || !dName || !dPhone) {
                Swal.showValidationMessage('Please fill all fields');
                return false;
            }

            return {
                vehicleNumber: vNum,
                driverName: dName,
                phoneNumber: dPhone
            }
        }
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const res = await fetch('http://localhost:5000/api/ambulances/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(result.value)
                });

                if (res.ok) {
                    Swal.fire('Saved!', 'Vehicle added to the fleet.', 'success');
                    fetchAmbulances(); // تحديث الشاشة
                } else {
                    Swal.fire('Error!', 'Failed to save to database.', 'error');
                }
            } catch (error) {
                Swal.fire('Error!', 'Cannot connect to server.', 'error');
            }
        }
    });
}
// تغيير حالة العربية (طلعت مهمة أو رجعت)
async function updateStatus(id, newStatus, newLocation) {
    await fetch(`http://localhost:5000/api/ambulances/update-status/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, currentLocation: newLocation })
    });
    fetchAmbulances();
}

// حذف عربية
async function deleteAmbulance(id) {
    const result = await Swal.fire({
        title: 'Remove Vehicle?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'Yes, remove'
    });

    if (result.isConfirmed) {
        await fetch(`http://localhost:5000/api/ambulances/delete/${id}`, { method: 'DELETE' });
        fetchAmbulances();
    }
}

// السيرش
document.getElementById('searchInput').addEventListener('input', function (e) {
    const searchTerm = e.target.value.toLowerCase();
    const filtered = ambulanceFleet.filter(item =>
        item.driverName.toLowerCase().includes(searchTerm) ||
        item.vehicleNumber.toLowerCase().includes(searchTerm)
    );
    renderAmbulances(filtered);
});

// تشغيل خوارزمية ديكسترا
function calculateRoute() {
    Swal.fire({
        title: '🚑 Smart Routing (Dijkstra)',
        text: 'Select Emergency Location:',
        input: 'select',
        inputOptions: {
            'Downtown': 'Downtown',
            'Maadi': 'Maadi',
            'Nasr City': 'Nasr City',
            'Heliopolis': 'Heliopolis',
            'Zamalek': 'Zamalek'
        },
        inputPlaceholder: 'Select an area',
        showCancelButton: true,
        confirmButtonColor: '#8b5cf6',
        confirmButtonText: 'Calculate Route'
    }).then(async (result) => {
        if (result.isConfirmed && result.value) {
            try {
                const res = await fetch('http://localhost:5000/api/ambulances/smart-route', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ destination: result.value })
                });
                const data = await res.json();

                if (res.ok) {
                    Swal.fire({
                        icon: 'info',
                        title: 'Shortest Path Found!',
                        html: `
                            <div style="font-size: 16px; margin-top: 10px;">
                                <strong>Distance:</strong> <span style="color:#ef4444;">${data.totalDistance} KM</span><br><br>
                                <div style="background:#f1f5f9; padding:15px; border-radius:8px; color:#1e293b; font-weight:bold; letter-spacing:1px;">
                                    ${data.routePath}
                                </div>
                            </div>
                        `
                    });
                }
            } catch (err) {
                console.error(err);
            }
        }
    });
}