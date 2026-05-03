document.addEventListener("DOMContentLoaded", () => {
    fetchQueue();
});

// جلب الطابور (الباك إيند بيرجعه مترتب جاهز بفضل الخوارزمية)
async function fetchQueue() {
    try {
        const response = await fetch('http://localhost:5000/api/er/queue');
        const data = await response.json();
        renderQueue(data);
    } catch (error) {
        console.error("Error fetching ER queue:", error);
    }
}

// رسم الطابور في الشاشة
function renderQueue(data) {
    const container = document.getElementById("queueContainer");
    container.innerHTML = "";

    if (data.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding: 40px; color:#94a3b8;"><i class="fa-solid fa-bed" style="font-size:40px; margin-bottom:10px;"></i><br>ER is currently empty.</div>`;
        return;
    }

    data.forEach((patient, index) => {
        // لو هو أول واحد، بنكتب إنه "Next"
        const isFirst = index === 0;

        let card = `
            <div class="patient-card severity-${patient.severityCode}">
                <div class="patient-info">
                    <h4>
                        ${patient.patientName} 
                        <span class="badge-priority">Code ${patient.severityCode}</span>
                        ${isFirst ? '<span style="color:#ef4444; font-size:12px; margin-left:10px;"><i class="fa-solid fa-arrow-right"></i> NEXT IN LINE</span>' : ''}
                    </h4>
                    <p><i class="fa-solid fa-stethoscope"></i> ${patient.conditionDesc}</p>
                    <p style="font-size: 11px; margin-top: 5px;"><i class="fa-regular fa-clock"></i> Arrived: ${new Date(patient.arrivalTime).toLocaleTimeString()}</p>
                </div>
                <div>
                    ${isFirst ? `<button class="btn-treat" onclick="treatPatient('${patient._id}')"><i class="fa-solid fa-user-doctor"></i> Treat Patient</button>` : ''}
                </div>
            </div>
        `;
        container.innerHTML += card;
    });
}

// إضافة مريض للطوارئ
function addPatient() {
    Swal.fire({
        title: 'Admit ER Patient',
        html: `
            <input id="pName" class="swal2-input" placeholder="Patient Name">
            <input id="pDesc" class="swal2-input" placeholder="Symptoms / Condition">
            <select id="pSeverity" class="swal2-input">
                <option value="Green">Code Green (Normal - E.g., minor cut)</option>
                <option value="Yellow">Code Yellow (Urgent - E.g., broken bone)</option>
                <option value="Red">Code Red (Critical - E.g., heart attack)</option>
            </select>
        `,
        confirmButtonText: 'Admit to Queue',
        confirmButtonColor: '#ef4444',
        showCancelButton: true,
        preConfirm: () => {
            const name = document.getElementById('pName').value;
            const desc = document.getElementById('pDesc').value;
            if (!name || !desc) {
                Swal.showValidationMessage('Please fill all fields');
                return false;
            }
            return {
                patientName: name,
                conditionDesc: desc,
                severityCode: document.getElementById('pSeverity').value
            }
        }
    }).then(async (result) => {
        if (result.isConfirmed) {
            await fetch('http://localhost:5000/api/er/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(result.value)
            });
            fetchQueue();
            Swal.fire({ icon: 'success', title: 'Admitted', text: 'Patient added to Priority Queue', timer: 1500, showConfirmButton: false });
        }
    });
}

// معالجة المريض (سحبه من أول الطابور)
async function treatPatient(id) {
    await fetch(`http://localhost:5000/api/er/treat/${id}`, { method: 'DELETE' });
    fetchQueue();
}