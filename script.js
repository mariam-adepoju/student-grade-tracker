// Initial Data Load from Local Storage or Start with Empty Array
let students = JSON.parse(localStorage.getItem('students')) || [];
// DOM Elements Selection
const gradeForm = document.getElementById('grade-form');
const studentNameInput = document.getElementById('student-name');
const studentGradeInput = document.getElementById('student-grade');
const studentListContainer = document.getElementById('student-list');
const averageGradeDisplay = document.getElementById('average-grade');
const nameError = document.getElementById('name-error');
const gradeError = document.getElementById('grade-error');

// Calculate Average Grade
function calculateAverage() {
    if (students.length === 0) return 0;
    const totalSum = students.reduce((sum, student) => sum + student.grade, 0);
    return totalSum / students.length;
}

// DOM Update Logic
function updateUI() {
    studentListContainer.innerHTML = '';
    const average = calculateAverage();
    averageGradeDisplay.textContent = average.toFixed(2);
    // Empty state
    if (students.length === 0) {
        studentListContainer.innerHTML = `
            <tr>
                <td colspan="3">No student records yet.</td>
            </tr>
        `;
        localStorage.setItem('students', JSON.stringify(students));
        return;
    }
    students.forEach(student => {
        const row = document.createElement('tr');
        if (students.length > 1 && student.grade > average) {
            row.classList.add('above-average');
        }
        row.innerHTML = `
            <td>${escapeHTML(student.name)}</td>
            <td>${student.grade}</td>
            <td>
                <button class="delete-btn" data-id="${student.id}">
                    Delete
                </button>
            </td>
        `;
        studentListContainer.appendChild(row);
    });
    // Save changes to local storage
    localStorage.setItem('students', JSON.stringify(students));
}

// Helper to escape special characters and prevent XSS injections via name strings
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Event Handling: Form Submission
gradeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    nameError.textContent = '';
    gradeError.textContent = '';
    let isFormValid = true;
    const name = studentNameInput.value.trim();
    const grade = parseFloat(studentGradeInput.value);

    // Input Validation Rules
    if (name === '') {
        nameError.textContent = 'Student name cannot be empty.';
        isFormValid = false;
    }
    if (isNaN(grade) || grade < 0 || grade > 100) {
        gradeError.textContent = 'Grade must be a numerical value between 0 and 100.';
        isFormValid = false;
    }
    if (!isFormValid) {
        return;
    }
    // Create new student object with unique ID
    const newStudent = {
        id: Date.now(),
        name: name,
        grade: grade
    };
    // Update Array State
    students.push(newStudent);
    // Reset Form Input Fields
    gradeForm.reset();
    studentNameInput.focus();
    // Re-render UI
    updateUI();
});

// Event Handling: Deletion
studentListContainer.addEventListener('click', (event) => {
    // Check if clicked element is a delete button
    if (event.target.classList.contains('delete-btn')) {
        const studentId = parseInt(event.target.getAttribute('data-id'));
        // Remove object from array matching targeted ID
        students = students.filter(student => student.id !== studentId);
        // Re-render UI
        updateUI();
    }
});

updateUI();