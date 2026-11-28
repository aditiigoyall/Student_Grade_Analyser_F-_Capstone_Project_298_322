const tableBody = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const modal = document.getElementById("studentModal");
const form = document.getElementById("studentForm");
let allStudents = [];
let gradeChart = null;

async function loadDashboard() {
    try {
        const [studentsResponse, statsResponse] = await Promise.all([
            fetch("/api/students"),
            fetch("/api/stats")
        ]);
        if (!studentsResponse.ok || !statsResponse.ok) throw new Error("Could not load dashboard data.");
        allStudents = await studentsResponse.json();
        const stats = await statsResponse.json();
        renderStats(stats);
        renderTable();
        renderChart();
    } catch (error) {
        alert("Could not connect to the application. Please refresh the page.");
        console.error(error);
    }
}

function renderStats(stats) {
    document.getElementById("totalRecords").textContent = stats.totalRecords;
    document.getElementById("average").textContent = `${stats.averagePercentage}%`;
    document.getElementById("passCount").textContent = stats.passCount;
    document.getElementById("failCount").textContent = stats.failCount;
    const passRate = stats.totalRecords === 0 ? 0 : Math.round(stats.passCount / stats.totalRecords * 100);
    document.getElementById("passRate").textContent = `${passRate}%`;
}

function percentage(student) {
    return student.totalMarks === 0 ? 0 : student.marks / student.totalMarks * 100;
}

function renderTable() {
    const searchTerm = searchInput.value.toLowerCase();
    const visibleStudents = allStudents.filter(student =>
        student.name.toLowerCase().includes(searchTerm) ||
        student.subject.toLowerCase().includes(searchTerm)
    );

    tableBody.innerHTML = "";
    document.getElementById("emptyMessage").hidden = visibleStudents.length !== 0;

    visibleStudents.forEach(student => {
        const row = document.createElement("tr");
        const percent = percentage(student).toFixed(1);
        const gradeClass = student.grade === "F" ? "grade-pill fail" : "grade-pill";
        row.innerHTML = `
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.subject)}</td>
            <td>${student.marks} / ${student.totalMarks}</td>
            <td>${percent}%</td>
            <td><span class="${gradeClass}">${student.grade}</span></td>
            <td><button class="delete-button" data-id="${student.id}">Delete</button></td>`;
        tableBody.appendChild(row);
    });
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

function renderChart() {
    const grades = ["A+", "A", "B", "C", "D", "F"];
    const counts = grades.map(grade => allStudents.filter(student => student.grade === grade).length);
    const context = document.getElementById("gradeChart");
    if (gradeChart) gradeChart.destroy();
    if (typeof Chart === "undefined") return;
    gradeChart = new Chart(context, {
        type: "bar",
        data: {
            labels: grades,
            datasets: [{
                label: "Student records",
                data: counts,
                backgroundColor: ["#6658d3", "#8277df", "#9c94e9", "#b7b1ef", "#d0ccf5", "#e9a09a"],
                borderRadius: 6,
                maxBarThickness: 38
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#f0f1f6" } },
                x: { grid: { display: false } }
            }
        }
    });
}

function openModal() {
    modal.hidden = false;
    document.getElementById("studentName").focus();
}
function closeModal() {
    modal.hidden = true;
    form.reset();
    document.getElementById("formError").textContent = "";
}

document.getElementById("openFormButton").addEventListener("click", openModal);
document.getElementById("closeFormButton").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
searchInput.addEventListener("input", renderTable);

form.addEventListener("submit", async event => {
    event.preventDefault();
    const record = {
        name: document.getElementById("studentName").value.trim(),
        subject: document.getElementById("subjectName").value.trim(),
        marks: Number(document.getElementById("marks").value),
        totalMarks: Number(document.getElementById("totalMarks").value)
    };

    const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record)
    });

    if (!response.ok) {
        document.getElementById("formError").textContent = await response.text();
        return;
    }
    closeModal();
    await loadDashboard();
});

tableBody.addEventListener("click", async event => {
    const button = event.target.closest(".delete-button");
    if (!button) return;
    if (!confirm("Delete this student record?")) return;
    const response = await fetch(`/api/students/${button.dataset.id}`, { method: "DELETE" });
    if (response.ok) await loadDashboard();
    else alert("The record could not be deleted.");
});

loadDashboard();
