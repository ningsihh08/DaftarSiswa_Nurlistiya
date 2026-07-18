document.addEventListener("DOMContentLoaded", () => {
    
    // Tautan dasar avatar (Warna tetep Pink & Biru cerah!)
    const basePerempuan = "https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=hijab&backgroundColor=ff5c9f&radius=50"; 
    const baseLakiLaki = "https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=boy&backgroundColor=3b82f6&radius=50"; 

    // Fungsi pintar penentu ekspresi: Aktif = Senyum (happy), Nonaktif = Sedih (sad)
    function getAvatarUrl(gender, status) {
        const moodParam = (status === "Aktif") ? "&mood[]=happy" : "&mood[]=sad";
        if (gender === "Perempuan") {
            return basePerempuan + moodParam;
        } else {
            return baseLakiLaki + moodParam;
        }
    }

    // DATA DUMMY AWAL (Otomatis panggil fungsi getAvatarUrl)
    let students = [
        {
            nisn: "0081234567",
            name: "nur",
            kelas: "xii",
            jurusan: "PPLG",
            ttl: "2008-05-12",
            gender: "Perempuan",
            image: getAvatarUrl("Perempuan", "Aktif"), 
            status: "Aktif"
        }
    ];

    const studentList = document.getElementById("studentList");
    const studentCount = document.getElementById("studentCount");
    const searchInput = document.getElementById("searchInput");
    const warningBox = document.getElementById("warningBox");

    let editIndex = null;
    let deleteIndex = null; 

    /* RENDER UTAMA */
    function renderStudents(data = students) {
        studentList.innerHTML = "";

        if (data.length === 0) {
            studentList.innerHTML = `
                <div style="text-align:center; padding: 40px 0; color: #999;">
                    <i class="fa-solid fa-folder-open" style="font-size: 40px; margin-bottom:10px; color:#ffb6d3;"></i>
                    <h3>Belum ada siswa</h3>
                </div>
            `;
            studentCount.innerHTML = "0 siswa";
            renderStatistics();
            return;
        }

        data.forEach((student) => {
            const originalIndex = students.indexOf(student);
            const isNonactiveClass = student.status === "Nonaktif" ? "style='opacity: 0.65; border-left: 5px solid #ff5b66;'" : "";

            studentList.innerHTML += `
                <div class="student-card" ${isNonactiveClass}>
                    <div class="student-left" onclick="showStudentDetail(${originalIndex})">
                        <div class="avatar">
                            <img src="${student.image}" alt="avatar">
                        </div>
                        <div class="student-info">
                            <h3>${student.name} ${student.status === 'Nonaktif' ? '<small style="color:#ff5b66; font-size:11px;">(Nonaktif)</small>' : ''}</h3>
                            <p>${student.kelas.toUpperCase()} - ${student.jurusan}</p>
                            <small>NISN: ${student.nisn}</small>
                        </div>
                    </div>
                    <div class="student-actions">
                        <div class="action-btn edit" onclick="editStudent(${originalIndex})">
                            <i class="fa-solid fa-pen"></i>
                        </div>
                        <div class="action-btn delete" onclick="deleteStudent(${originalIndex})">
                            <i class="fa-solid fa-trash"></i>
                        </div>
                    </div>
                </div>
            `;
        });

        studentCount.innerHTML = students.length + " siswa";
        renderStatistics();
    }

    /* SEARCH FILTER */
    searchInput.addEventListener("keyup", () => {
        const keyword = searchInput.value.toLowerCase();
        const filtered = students.filter((student) => {
            return (
                student.name.toLowerCase().includes(keyword) ||
                student.nisn.includes(keyword) ||
                student.jurusan.toLowerCase().includes(keyword)
            );
        });
        renderStudents(filtered);
    });

    /* CONTROL MODAL INPUT */
    window.openModal = function () {
        editIndex = null;
        document.getElementById("modalTitle").innerText = "Tambah Siswa";
        warningBox.style.display = "none";

        document.getElementById("nisn").value = "";
        document.getElementById("name").value = "";
        document.getElementById("kelas").value = "";
        document.getElementById("jurusan").value = "";
        document.getElementById("ttl").value = "";
        document.getElementById("gender").value = "";
        document.getElementById("status").value = "Aktif"; 

        document.getElementById("modal").style.display = "flex";
    };

    window.closeModal = function () {
        document.getElementById("modal").style.display = "none";
    };

    /* SAVE / UPDATE DATA (SUDAH FIX!) */
    window.saveStudent = function () {
        const nisn = document.getElementById("nisn").value.trim();
        const name = document.getElementById("name").value.trim();
        const kelas = document.getElementById("kelas").value.trim();
        const jurusan = document.getElementById("jurusan").value;
        const ttl = document.getElementById("ttl").value;
        const gender = document.getElementById("gender").value;
        const status = document.getElementById("status").value;

        if (!nisn || !name || !kelas || !jurusan || !ttl || !gender || !status) {
            warningBox.style.display = "block";
            return;
        }
        warningBox.style.display = "none";

        // Di-generate ulang di sini biar pas edit gambarnya ikutan nge-refresh ekspresi!
        const image = getAvatarUrl(gender, status);

        if (editIndex !== null) {
            students[editIndex] = { ...students[editIndex], nisn, name, kelas, jurusan, ttl, gender, image, status };
        } else {
            students.push({ nisn, name, kelas, jurusan, ttl, gender, image, status });
        }

        renderStudents();
        closeModal();
    };

    /* EDIT DATA */
    window.editStudent = function (index) {
        editIndex = index;
        const student = students[index];

        document.getElementById("modalTitle").innerText = "Edit Data Siswa";
        document.getElementById("nisn").value = student.nisn;
        document.getElementById("name").value = student.name;
        document.getElementById("kelas").value = student.kelas;
        document.getElementById("jurusan").value = student.jurusan;
        document.getElementById("ttl").value = student.ttl;
        document.getElementById("gender").value = student.gender;
        document.getElementById("status").value = student.status;

        warningBox.style.display = "none";
        document.getElementById("modal").style.display = "flex";
    };

    /* POP-UP DELETE TRIGGER */
    window.deleteStudent = function (index) {
        deleteIndex = index;
        document.getElementById("deleteTargetName").innerText = `"${students[index].name}"`;
        document.getElementById("deleteModal").style.display = "flex";
    };

    window.closeDeleteModal = function () {
        document.getElementById("deleteModal").style.display = "none";
        deleteIndex = null;
    };

    window.confirmDeleteAction = function () {
        if (deleteIndex !== null) {
            students.splice(deleteIndex, 1);
            renderStudents();
            closeDeleteModal();
        }
    };

    /* SHOW DETAIL MODAL */
    window.showStudentDetail = function (index) {
        const student = students[index];
        
        document.getElementById("detailImage").src = student.image;
        document.getElementById("detailName").innerText = student.name;
        document.getElementById("detailNisn").innerText = student.nisn;
        document.getElementById("detailKelasJurusan").innerText = `${student.kelas.toUpperCase()} - ${student.jurusan}`;
        
        const dateObj = new Date(student.ttl);
        const formattedDate = !isNaN(dateObj) ? dateObj.toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' }) : student.ttl;
        
        document.getElementById("detailTtl").innerText = formattedDate;
        document.getElementById("detailGender").innerText = student.gender;

        const statusBadge = document.getElementById("detailStatus");
        statusBadge.innerText = student.status;
        if (student.status === "Aktif") {
            statusBadge.style.background = "#e8fff1";
            statusBadge.style.color = "#10b981";
        } else {
            statusBadge.style.background = "#ffe9ec";
            statusBadge.style.color = "#ff5b66";
        }

        document.getElementById("detailModal").style.display = "flex";
    };

    window.closeDetailModal = function () {
        document.getElementById("detailModal").style.display = "none";
    };

    /* RENDERING STATISTIK */
    function renderStatistics() {
        document.getElementById("totalStudent").innerHTML = students.length;

        const male = students.filter(s => s.gender === "Laki-laki").length;
        document.getElementById("maleStudent").innerHTML = male;

        const female = students.filter(s => s.gender === "Perempuan").length;
        document.getElementById("femaleStudent").innerHTML = female;

        const activeCount = students.filter(s => s.status === "Aktif").length;
        document.getElementById("activeStudent").innerHTML = activeCount;

        const nonactiveCount = students.filter(s => s.status === "Nonaktif").length;
        document.getElementById("nonactiveStudent").innerHTML = nonactiveCount;

        const jurusanList = ["PPLG", "TJKT", "BC", "ULP", "TKIN", "ELKA", "OTO", "TGP"];
        let html = "";

        jurusanList.forEach((jurusan) => {
            const total = students.filter(s => s.jurusan === jurusan).length;
            html += `
                <div class="jurusan-item">
                    <span>${jurusan}</span>
                    <b>${total} siswa</b>
                </div>
            `;
        });
        document.getElementById("jurusanData").innerHTML = html;
    }

    /* NAVIGASI HALAMAN */
    window.openStats = function () {
        document.getElementById("homePage").style.display = "none";
        document.querySelector(".add-card").style.display = "none";
        document.querySelector(".search-box").style.display = "none";
        document.querySelector(".fab").style.display = "none";
        document.getElementById("statsPage").style.display = "block";

        document.getElementById("navHome").classList.remove("active");
        document.getElementById("navStats").classList.add("active");
    };

    window.openHome = function () {
        document.getElementById("homePage").style.display = "block";
        document.querySelector(".add-card").style.display = "flex";
        document.querySelector(".search-box").style.display = "flex";
        document.querySelector(".fab").style.display = "flex";
        document.getElementById("statsPage").style.display = "none";

        document.getElementById("navStats").classList.remove("active");
        document.getElementById("navHome").classList.add("active");
    };

    renderStudents();
});