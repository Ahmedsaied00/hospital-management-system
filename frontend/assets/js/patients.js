let patients = [];
let filteredPatients = [];
let currentPage = 1;
let rowsPerPage = 5;

document.addEventListener("DOMContentLoaded", () => {
  // أول ما الصفحة تفتح، نكلم السيرفر يجيب المرضى
  fetchPatients();
});

// دالة جلب المرضى من قاعدة البيانات
async function fetchPatients() {
  try {
    const response = await fetch('http://localhost:5000/api/patients/all');
    const data = await response.json();

    if (response.ok) {
      patients = data; // نحفظ الداتا اللي جاية من السيرفر
      filteredPatients = patients; // ننسخها للفلترة
      renderTable(); // نرسم الجدول
    } else {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load patients' });
    }
  } catch (error) {
    console.error("Error fetching patients:", error);
    Swal.fire({ icon: 'error', title: 'Connection Error', text: 'Could not connect to the database.' });
  }
}

function renderTable() {
  let tbody = document.querySelector("#patientsTable tbody");
  let table = document.getElementById("patientsTable");
  let emptyState = document.getElementById("emptyState");
  let paginationContainer = document.getElementById("pagination");

  tbody.innerHTML = "";

  if (filteredPatients.length === 0) {
    table.style.display = "none";
    paginationContainer.style.display = "none";

    if (patients.length === 0) {
      emptyState.style.display = "block";
      emptyState.querySelector("p").innerText = "The database is empty. Start by adding a new patient.";
      if (emptyState.querySelector("button")) emptyState.querySelector("button").style.display = "inline-block";
    } else {
      emptyState.style.display = "block";
      emptyState.querySelector("p").innerText = "No patients match your search.";
      if (emptyState.querySelector("button")) emptyState.querySelector("button").style.display = "none";
    }
  } else {
    table.style.display = "table";
    if (emptyState) emptyState.style.display = "none";
    paginationContainer.style.display = "flex";

    let start = (currentPage - 1) * rowsPerPage;
    let end = start + rowsPerPage;
    let paginatedData = filteredPatients.slice(start, end);

    paginatedData.forEach((p, index) => {
      // بنستخدم الـ _id اللي جاي من MongoDB بدل الـ index
      let patientId = p._id;
      // نظبط شكل التاريخ
      let dateToShow = p.registrationDate || new Date(p.createdAt).toLocaleString();

      let row = `
                <tr>
                    <td>${start + index + 1}</td>
                    <td>${p.fileNumber}</td>
                    <td>${p.name}</td>
                    <td>${p.age}</td>
                    <td>${p.gender}</td>
                    <td>${p.phone}</td>
                    <td>${dateToShow}</td>
                    <td>
                        <button class="edit" onclick="editPatient('${patientId}')">Edit</button>
                        <button class="delete" onclick="deletePatient('${patientId}')">Delete</button>
                        <button class="view" onclick="viewPatient('${patientId}')">View</button>
                    </td>
                </tr>
            `;
      tbody.innerHTML += row;
    });

    renderPagination();
  }
}

function renderPagination() {
  let paginationContainer = document.getElementById("pagination");
  paginationContainer.innerHTML = "";

  let totalPages = Math.ceil(filteredPatients.length / rowsPerPage);

  if (totalPages <= 1) {
    paginationContainer.style.display = "none";
    return;
  }

  let prevBtn = document.createElement("button");
  prevBtn.innerText = "Prev";
  prevBtn.disabled = currentPage === 1;
  prevBtn.onclick = () => {
    if (currentPage > 1) {
      currentPage--;
      renderTable();
    }
  };
  paginationContainer.appendChild(prevBtn);

  for (let i = 1; i <= totalPages; i++) {
    let pageBtn = document.createElement("button");
    pageBtn.innerText = i;
    if (i === currentPage) pageBtn.classList.add("active");
    pageBtn.onclick = () => {
      currentPage = i;
      renderTable();
    };
    paginationContainer.appendChild(pageBtn);
  }

  let nextBtn = document.createElement("button");
  nextBtn.innerText = "Next";
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.onclick = () => {
    if (currentPage < totalPages) {
      currentPage++;
      renderTable();
    }
  };
  paginationContainer.appendChild(nextBtn);
}

// كود البحث (زي ما هو شغال على الداتا اللي جبناها)
let searchInput = document.getElementById("searchInput");
if (searchInput) {
  searchInput.addEventListener("keyup", function () {
    let value = this.value.toLowerCase().trim();

    if (value === "") {
      filteredPatients = patients;
    } else {
      filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(value) ||
        p.phone.includes(value) ||
        p.fileNumber.toLowerCase().includes(value) // ضفتلك بحث برقم الملف كمان بيبقى أسهل
      );
    }

    currentPage = 1;
    renderTable();
  });
}

// التعديل هنا: دالة الحذف بقت بتكلم السيرفر
function deletePatient(id) {
  Swal.fire({
    title: 'Are you sure?',
    text: "You won't be able to revert this data from the database!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Yes, delete it!'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        // نبعت طلب حذف للسيرفر
        const response = await fetch(`http://localhost:5000/api/patients/delete/${id}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          Swal.fire({ title: 'Deleted!', text: 'Patient has been deleted.', icon: 'success', timer: 1500, showConfirmButton: false });

          // نحدث الجدول من السيرفر تاني عشان نعكس التغيير
          fetchPatients();
        } else {
          Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete the patient.' });
        }
      } catch (error) {
        console.error("Delete Error:", error);
        Swal.fire({ icon: 'error', title: 'Server Error', text: 'Could not connect to the database.' });
      }
    }
  });
}

// حفظ الـ ID الحقيقي عشان نستخدمه في التعديل
function editPatient(id) {
  localStorage.setItem("editPatientId", id);
  window.location.href = "add-patient.html";
}

// حفظ الـ ID الحقيقي عشان نستخدمه في العرض
function viewPatient(id) {
  localStorage.setItem("viewPatientId", id);
  window.location.href = "view-patient.html";
}