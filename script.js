let currentSection = 'dashboard';
let editingId = null;

const STORAGE_KEYS = {
    STUDENTS: 'hostel_students',
    STAFF: 'hostel_staff',
    ROOMS: 'hostel_rooms',
    FEES: 'hostel_fees',
    ATTENDANCE: 'hostel_attendance',
    CHAT_MESSAGES: 'hostel_chat_messages',
    THEME: 'hostel_theme',
    CURRENT_USER: 'hostel_current_user',
    USER_PASSWORDS: 'hostel_user_passwords'
};

// Global variables for authentication
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    initializeData();
    document.getElementById('attendance-date').value = new Date().toISOString().split('T')[0];
    
    // Check if user is already logged in
    checkLoginStatus();
}

function setupEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });
    
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('search-input').addEventListener('input', handleSearch);
    document.getElementById('student-form').addEventListener('submit', handleStudentSubmit);
    document.getElementById('staff-form').addEventListener('submit', handleStaffSubmit);
    document.getElementById('room-form').addEventListener('submit', handleRoomSubmit);
    document.getElementById('fee-form').addEventListener('submit', handleFeeSubmit);
    document.getElementById('room-occupancy-form').addEventListener('submit', handleRoomOccupancySubmit);
    
    // Photo upload event listeners
    setupPhotoUpload('student-photo', 'student-photo-preview');
    setupPhotoUpload('staff-photo', 'staff-photo-preview');
    
    // Attendance date change listener
    document.getElementById('attendance-date').addEventListener('change', function() {
        if (currentSection === 'attendance') {
            loadAttendance();
        }
    });
    
    // Login form event listener
    document.getElementById('login-form').addEventListener('submit', handleLogin);

    // Password visibility toggle
    document.getElementById('toggle-password').addEventListener('click', function() {
        const passwordInput = document.getElementById('login-password');
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        this.classList.toggle('fa-eye-slash');
    });
    
    // Chat event listeners
    document.getElementById('send-message-btn').addEventListener('click', sendMessage);
    document.getElementById('chat-message-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    document.getElementById('chat-image-upload').addEventListener('change', handleImageUpload);
    document.getElementById('chat-video-upload').addEventListener('change', handleVideoUpload);
    document.getElementById('clear-chat-btn').addEventListener('click', clearChatHistory);
}

function setupPhotoUpload(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    
    input.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.innerHTML = `<img src="${e.target.result}" alt="Photo preview">`;
            };
            reader.readAsDataURL(file);
        }
    });
}

function initializeData() {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const staff = getData(STORAGE_KEYS.STAFF);
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const fees = getData(STORAGE_KEYS.FEES);
    
    if (students.length === 0) {
        const sampleStudents = [
            { id: 1, name: 'John Doe', rollNo: 'CS001', department: 'Computer Science', year: '2', roomNo: '101', contact: '1234567890', feesStatus: 'Paid', photo: null },
            { id: 2, name: 'Jane Smith', rollNo: 'CS002', department: 'Computer Science', year: '3', roomNo: '102', contact: '9876543210', feesStatus: 'Unpaid', photo: null }
        ];
        saveData(STORAGE_KEYS.STUDENTS, sampleStudents);
    }
    
    if (staff.length === 0) {
        const sampleStaff = [
            { id: 1, name: 'Robert Wilson', role: 'Warden', contact: '1111111111', salary: 50000, photo: null },
            { id: 2, name: 'Sarah Brown', role: 'Cook', contact: '2222222222', salary: 30000, photo: null }
        ];
        saveData(STORAGE_KEYS.STAFF, sampleStaff);
    }
    
    if (rooms.length === 0) {
        const sampleRooms = [
            { roomNo: '101', type: 'Single', capacity: 1, occupied: 1, status: 'Full' },
            { roomNo: '102', type: 'Double', capacity: 2, occupied: 1, status: 'Available' },
            { roomNo: '103', type: 'Triple', capacity: 3, occupied: 0, status: 'Available' }
        ];
        saveData(STORAGE_KEYS.ROOMS, sampleRooms);
    }
    
    if (fees.length === 0) {
        const sampleFees = [
            { id: 1, studentId: 1, amount: 50000, dueDate: '2024-01-15', status: 'Paid' },
            { id: 2, studentId: 2, amount: 50000, dueDate: '2024-01-15', status: 'Unpaid' }
        ];
        saveData(STORAGE_KEYS.FEES, sampleFees);
    }
}

function getData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function generateId(data) {
    return data.length > 0 ? Math.max(...data.map(item => item.id)) + 1 : 1;
}

function showSection(section) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    
    document.querySelectorAll('.content-section').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(section).classList.add('active');
    
    const titles = {
        dashboard: 'Dashboard',
        students: 'Student Management',
        staff: 'Staff Management',
        rooms: 'Room Management',
        fees: 'Fee Management',
        attendance: 'Attendance Management'
    };
    document.getElementById('page-title').textContent = titles[section];
    
    currentSection = section;
    
    switch(section) {
        case 'dashboard': loadDashboard(); break;
        case 'students': loadStudents(); break;
        case 'staff': loadStaff(); break;
        case 'rooms': loadRooms(); break;
        case 'fees': loadFees(); break;
        case 'attendance': loadAttendance(); break;
        case 'chat': loadChat(); break;
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-toggle i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

function loadDashboard() {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const staff = getData(STORAGE_KEYS.STAFF);
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const fees = getData(STORAGE_KEYS.FEES);
    
    document.getElementById('student-count').textContent = students.length;
    document.getElementById('staff-count').textContent = staff.length;
    document.getElementById('available-rooms').textContent = rooms.filter(room => room.status === 'Available').length;
    document.getElementById('pending-fees').textContent = fees.filter(fee => fee.status === 'Unpaid').length;
    
    // Apply role-specific restrictions after loading data
    applyRoleSpecificRestrictions();
}

function loadStudents() {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const tbody = document.getElementById('students-tbody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const photoCell = student.photo 
            ? `<div class="photo-cell"><img src="${student.photo}" alt="${student.name}"></div>`
            : `<div class="photo-cell"><i class="fas fa-user"></i></div>`;
            
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && (currentUser.role === 'staff' || currentUser.role === 'admin')) {
            // Staff and Admin can edit and delete students
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editStudent(${student.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStudent(${student.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        } else {
            // Students and others cannot edit or delete
            actionsColumn = '<td><span class="text-muted">No Access</span></td>';
        }
            
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${photoCell}</td>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.rollNo}</td>
            <td>${student.department}</td>
            <td>${student.year}${getOrdinalSuffix(student.year)} Year</td>
            <td>${student.roomNo}</td>
            <td>${student.contact}</td>
            <td><span class="status-badge ${student.feesStatus === 'Paid' ? 'status-paid' : 'status-unpaid'}">${student.feesStatus}</span></td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
    
    // Hide "Add Student" button for non-staff/admin users
    const addStudentBtn = document.querySelector('#students .section-header .btn-primary');
    if (addStudentBtn && currentUser && (currentUser.role === 'staff' || currentUser.role === 'admin')) {
        addStudentBtn.style.display = 'inline-flex';
    } else if (addStudentBtn) {
        addStudentBtn.style.display = 'none';
    }
    
    updateRoomDropdown();
}

async function handleStudentSubmit(e) {
    e.preventDefault();
    
    const photoInput = document.getElementById('student-photo');
    const photoPreview = document.getElementById('student-photo-preview');
    const photo = photoInput.files[0] ? await getPhotoDataUrl(photoInput.files[0]) : null;
    
    const formData = {
        name: document.getElementById('student-name').value,
        rollNo: document.getElementById('student-roll').value,
        department: document.getElementById('student-dept').value,
        year: document.getElementById('student-year').value,
        roomNo: document.getElementById('student-room').value,
        contact: document.getElementById('student-contact').value,
        feesStatus: 'Unpaid',
        photo: photo
    };
    
    const students = getData(STORAGE_KEYS.STUDENTS);
    
    if (editingId) {
        const index = students.findIndex(s => s.id === editingId);
        if (index !== -1) {
            students[index] = { ...students[index], ...formData };
        }
    } else {
        formData.id = generateId(students);
        students.push(formData);
        updateRoomOccupancy(formData.roomNo, 1);
    }
    
    saveData(STORAGE_KEYS.STUDENTS, students);
    closeModal('student');
    loadStudents();
    loadDashboard();
}

async function getPhotoDataUrl(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            resolve(e.target.result);
        };
        reader.readAsDataURL(file);
    });
}

function editStudent(id) {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const student = students.find(s => s.id === id);
    
    if (student) {
        editingId = id;
        document.getElementById('student-modal-title').textContent = 'Edit Student';
        document.getElementById('student-name').value = student.name;
        document.getElementById('student-roll').value = student.rollNo;
        document.getElementById('student-dept').value = student.department;
        document.getElementById('student-year').value = student.year;
        document.getElementById('student-room').value = student.roomNo;
        document.getElementById('student-contact').value = student.contact;
        
        // Set photo preview
        const photoPreview = document.getElementById('student-photo-preview');
        if (student.photo) {
            photoPreview.innerHTML = `<img src="${student.photo}" alt="Student photo">`;
        } else {
            photoPreview.innerHTML = '<i class="fas fa-user"></i><span>No photo selected</span>';
        }
        
        openModal('student');
    }
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        const students = getData(STORAGE_KEYS.STUDENTS);
        const student = students.find(s => s.id === id);
        
        if (student) {
            updateRoomOccupancy(student.roomNo, -1);
            const updatedStudents = students.filter(s => s.id !== id);
            saveData(STORAGE_KEYS.STUDENTS, updatedStudents);
            loadStudents();
            loadDashboard();
        }
    }
}

function loadStaff() {
    const staff = getData(STORAGE_KEYS.STAFF);
    const tbody = document.getElementById('staff-tbody');
    tbody.innerHTML = '';
    
    staff.forEach(member => {
        const photoCell = member.photo 
            ? `<div class="photo-cell"><img src="${member.photo}" alt="${member.name}"></div>`
            : `<div class="photo-cell"><i class="fas fa-user"></i></div>`;
            
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && currentUser.role === 'student') {
            // Students cannot edit or delete staff
            actionsColumn = '<td><span class="text-muted">Read Only</span></td>';
        } else {
            // Staff and Admin can edit and delete staff
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editStaff(${member.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStaff(${member.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        }
            
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${photoCell}</td>
            <td>${member.id}</td>
            <td>${member.name}</td>
            <td>${member.role}</td>
            <td>${member.contact}</td>
            <td>₹${member.salary.toLocaleString()}</td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
}

function searchStaff(term) {
    const staff = getData(STORAGE_KEYS.STAFF);
    const tbody = document.getElementById('staff-tbody');
    tbody.innerHTML = '';
    
    const filtered = staff.filter(member => 
        member.name.toLowerCase().includes(term) ||
        member.role.toLowerCase().includes(term) ||
        member.id.toString().includes(term)
    );
    
    filtered.forEach(member => {
        const photoCell = member.photo 
            ? `<div class="photo-cell"><img src="${member.photo}" alt="${member.name}"></div>`
            : `<div class="photo-cell"><i class="fas fa-user"></i></div>`;
            
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && currentUser.role === 'student') {
            // Students cannot edit or delete staff
            actionsColumn = '<td><span class="text-muted">Read Only</span></td>';
        } else {
            // Staff and Admin can edit and delete staff
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editStaff(${member.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStaff(${member.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        }
            
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${photoCell}</td>
            <td>${member.id}</td>
            <td>${member.name}</td>
            <td>${member.role}</td>
            <td>${member.contact}</td>
            <td>₹${member.salary.toLocaleString()}</td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
}

async function handleStaffSubmit(e) {
    e.preventDefault();
    
    const photoInput = document.getElementById('staff-photo');
    const photo = photoInput.files[0] ? await getPhotoDataUrl(photoInput.files[0]) : null;
    
    const formData = {
        name: document.getElementById('staff-name').value,
        role: document.getElementById('staff-role').value,
        contact: document.getElementById('staff-contact').value,
        salary: parseInt(document.getElementById('staff-salary').value),
        photo: photo
    };
    
    const staff = getData(STORAGE_KEYS.STAFF);
    
    if (editingId) {
        const index = staff.findIndex(s => s.id === editingId);
        if (index !== -1) {
            staff[index] = { ...staff[index], ...formData };
        }
    } else {
        formData.id = generateId(staff);
        staff.push(formData);
    }
    
    saveData(STORAGE_KEYS.STAFF, staff);
    closeModal('staff');
    loadStaff();
    loadDashboard();
}

function editStaff(id) {
    const staff = getData(STORAGE_KEYS.STAFF);
    const member = staff.find(s => s.id === id);
    
    if (member) {
        editingId = id;
        document.getElementById('staff-modal-title').textContent = 'Edit Staff';
        document.getElementById('staff-name').value = member.name;
        document.getElementById('staff-role').value = member.role;
        document.getElementById('staff-contact').value = member.contact;
        document.getElementById('staff-salary').value = member.salary;
        
        // Set photo preview
        const photoPreview = document.getElementById('staff-photo-preview');
        if (member.photo) {
            photoPreview.innerHTML = `<img src="${member.photo}" alt="Staff photo">`;
        } else {
            photoPreview.innerHTML = '<i class="fas fa-user"></i><span>No photo selected</span>';
        }
        
        openModal('staff');
    }
}

function deleteStaff(id) {
    if (confirm('Are you sure you want to delete this staff member?')) {
        const staff = getData(STORAGE_KEYS.STAFF);
        const updatedStaff = staff.filter(s => s.id !== id);
        saveData(STORAGE_KEYS.STAFF, updatedStaff);
        loadStaff();
        loadDashboard();
    }
}

function loadRooms() {
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const tbody = document.getElementById('rooms-tbody');
    tbody.innerHTML = '';
    
    rooms.forEach(room => {
        const row = document.createElement('tr');
        
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && currentUser.role === 'student') {
            // Students cannot edit or delete rooms
            actionsColumn = '<td><span class="text-muted">Read Only</span></td>';
        } else {
            // Staff and Admin can edit, update occupancy, and delete rooms
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editRoom('${room.roomNo}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-info" onclick="updateRoomOccupancyModal('${room.roomNo}')">
                        <i class="fas fa-users"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteRoom('${room.roomNo}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        }
        
        row.innerHTML = `
            <td>${room.roomNo}</td>
            <td>${room.type}</td>
            <td>${room.capacity}</td>
            <td>${room.occupied}/${room.capacity}</td>
            <td><span class="status-badge ${room.status === 'Available' ? 'status-available' : 'status-full'}">${room.status}</span></td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
    
    // Hide "Add Room" button for students
    const addRoomBtn = document.querySelector('#rooms .section-header .btn-primary');
    if (addRoomBtn && currentUser && currentUser.role === 'student') {
        addRoomBtn.style.display = 'none';
    } else if (addRoomBtn) {
        addRoomBtn.style.display = 'inline-flex';
    }
}

function handleRoomSubmit(e) {
    e.preventDefault();
    
    const formData = {
        roomNo: document.getElementById('room-number').value,
        type: document.getElementById('room-type').value,
        capacity: parseInt(document.getElementById('room-capacity').value),
        occupied: 0,
        status: 'Available'
    };
    
    // Ensure capacity is at least 1
    if (formData.capacity < 1) {
        showMessage('Capacity must be at least 1', 'error');
        return;
    }
    
    const rooms = getData(STORAGE_KEYS.ROOMS);
    
    if (editingId) {
        const index = rooms.findIndex(r => r.roomNo === editingId);
        if (index !== -1) {
            // When editing, preserve the occupied count and update status accordingly
            const oldRoom = rooms[index];
            formData.occupied = oldRoom.occupied;
            formData.status = formData.occupied >= formData.capacity ? 'Full' : 'Available';
            rooms[index] = { ...rooms[index], ...formData };
        }
    } else {
        rooms.push(formData);
    }
    
    saveData(STORAGE_KEYS.ROOMS, rooms);
    closeModal('room');
    loadRooms();
    loadDashboard();
    updateRoomDropdown();
}

function editRoom(roomNo) {
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const room = rooms.find(r => r.roomNo === roomNo);
    
    if (room) {
        editingId = roomNo;
        document.getElementById('room-modal-title').textContent = 'Edit Room';
        document.getElementById('room-number').value = room.roomNo;
        document.getElementById('room-type').value = room.type;
        document.getElementById('room-capacity').value = room.capacity;
        
        openModal('room');
    }
}

function deleteRoom(roomNo) {
    if (confirm('Are you sure you want to delete this room?')) {
        const rooms = getData(STORAGE_KEYS.ROOMS);
        const room = rooms.find(r => r.roomNo === roomNo);
        
        if (room && room.occupied === 0) {
            const updatedRooms = rooms.filter(r => r.roomNo !== roomNo);
            saveData(STORAGE_KEYS.ROOMS, updatedRooms);
            loadRooms();
            loadDashboard();
        } else if (room.occupied > 0) {
            alert('Cannot delete room with occupied students');
        }
    }
}

function updateRoomOccupancy(roomNo, change) {
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const room = rooms.find(r => r.roomNo === roomNo);
    
    if (room) {
        room.occupied = Math.max(0, room.occupied + change);
        room.status = room.occupied >= room.capacity ? 'Full' : 'Available';
        saveData(STORAGE_KEYS.ROOMS, rooms);
    }
}

function updateRoomDropdown() {
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const dropdown = document.getElementById('student-room');
    const currentValue = dropdown.value;
    
    dropdown.innerHTML = '<option value="">Select Room</option>';
    
    rooms.filter(room => room.status === 'Available').forEach(room => {
        const option = document.createElement('option');
        option.value = room.roomNo;
        option.textContent = `Room ${room.roomNo} (${room.type})`;
        dropdown.appendChild(option);
    });
    
    dropdown.value = currentValue;
}

function loadFees() {
    const fees = getData(STORAGE_KEYS.FEES);
    const students = getData(STORAGE_KEYS.STUDENTS);
    const tbody = document.getElementById('fees-tbody');
    tbody.innerHTML = '';
    
    // Filter fees based on user role
    let filteredFees = fees;
    if (currentUser && currentUser.role === 'student') {
        // Students can only see their own fees
        filteredFees = fees.filter(fee => fee.studentId === currentUser.id);
    }
    
    filteredFees.forEach(fee => {
        const student = students.find(s => s.id === fee.studentId);
        const row = document.createElement('tr');
        
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && currentUser.role === 'student') {
            // Students cannot edit or delete fees
            actionsColumn = '<td><span class="text-muted">Read Only</span></td>';
        } else {
            // Staff and Admin can edit and delete fees
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editFee(${fee.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteFee(${fee.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        }
        
        row.innerHTML = `
            <td>${fee.studentId}</td>
            <td>${student ? student.name : 'Unknown'}</td>
            <td>₹${fee.amount.toLocaleString()}</td>
            <td>${formatDate(fee.dueDate)}</td>
            <td><span class="status-badge ${fee.status === 'Paid' ? 'status-paid' : 'status-unpaid'}">${fee.status}</span></td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
    
    // Hide "Add Fee Record" button for students
    const addFeeBtn = document.querySelector('#fees .section-header .btn-primary');
    if (addFeeBtn && currentUser && currentUser.role === 'student') {
        addFeeBtn.style.display = 'none';
    } else if (addFeeBtn) {
        addFeeBtn.style.display = 'inline-flex';
    }
    
    updateStudentDropdown();
}

function handleFeeSubmit(e) {
    e.preventDefault();
    
    const formData = {
        studentId: parseInt(document.getElementById('fee-student').value),
        amount: parseInt(document.getElementById('fee-amount').value),
        dueDate: document.getElementById('fee-due-date').value,
        status: document.getElementById('fee-status').value
    };
    
    const fees = getData(STORAGE_KEYS.FEES);
    const students = getData(STORAGE_KEYS.STUDENTS);
    
    if (editingId) {
        const index = fees.findIndex(f => f.id === editingId);
        if (index !== -1) {
            fees[index] = { ...fees[index], ...formData };
        }
    } else {
        formData.id = generateId(fees);
        fees.push(formData);
    }
    
    const updatedStudents = students.map(s => {
        if (s.id === formData.studentId) {
            return { ...s, feesStatus: formData.status };
        }
        return s;
    });
    saveData(STORAGE_KEYS.STUDENTS, updatedStudents);
    
    saveData(STORAGE_KEYS.FEES, fees);
    closeModal('fee');
    loadFees();
    loadStudents();
    loadDashboard();
}

function editFee(id) {
    const fees = getData(STORAGE_KEYS.FEES);
    const fee = fees.find(f => f.id === id);
    
    if (fee) {
        editingId = id;
        document.getElementById('fee-modal-title').textContent = 'Edit Fee Record';
        document.getElementById('fee-student').value = fee.studentId;
        document.getElementById('fee-amount').value = fee.amount;
        document.getElementById('fee-due-date').value = fee.dueDate;
        document.getElementById('fee-status').value = fee.status;
        
        openModal('fee');
    }
}

function deleteFee(id) {
    if (confirm('Are you sure you want to delete this fee record?')) {
        const fees = getData(STORAGE_KEYS.FEES);
        const updatedFees = fees.filter(f => f.id !== id);
        saveData(STORAGE_KEYS.FEES, updatedFees);
        loadFees();
        loadDashboard();
    }
}

function updateStudentDropdown() {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const dropdown = document.getElementById('fee-student');
    const currentValue = dropdown.value;
    
    dropdown.innerHTML = '<option value="">Select Student</option>';
    
    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (${student.rollNo})`;
        dropdown.appendChild(option);
    });
    
    dropdown.value = currentValue;
}

function loadAttendance() {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const attendance = getData(STORAGE_KEYS.ATTENDANCE);
    const currentDate = document.getElementById('attendance-date').value;
    const tbody = document.getElementById('attendance-tbody');
    tbody.innerHTML = '';
    
    // Filter students based on user role
    let filteredStudents = students;
    if (currentUser && currentUser.role === 'student') {
        // Students can only see their own attendance
        filteredStudents = students.filter(student => student.id === currentUser.id);
    }
    
    let presentCount = 0;
    let absentCount = 0;
    
    filteredStudents.forEach(student => {
        const existingAttendance = attendance.find(a => a.studentId === student.id && a.date === currentDate);
        const status = existingAttendance ? existingAttendance.status : 'Not Marked';
        
        if (status === 'Present') presentCount++;
        if (status === 'Absent') absentCount++;
        
        const photoCell = student.photo 
            ? `<div class="photo-cell"><img src="${student.photo}" alt="${student.name}"></div>`
            : `<div class="photo-cell"><i class="fas fa-user"></i></div>`;
            
        const statusBadge = status === 'Present' ? 'status-present' : 
                           status === 'Absent' ? 'status-absent' : 'status-absent';
        const statusText = status === 'Not Marked' ? 'Not Marked' : status;
        
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && currentUser.role === 'student') {
            // Students cannot mark attendance
            actionsColumn = '<td><span class="text-muted">Read Only</span></td>';
        } else {
            // Staff and Admin can mark attendance
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-success" onclick="markStudentAttendance(${student.id}, 'Present')">
                        <i class="fas fa-check"></i> Present
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="markStudentAttendance(${student.id}, 'Absent')">
                        <i class="fas fa-times"></i> Absent
                    </button>
                </td>
            `;
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${photoCell}</td>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${formatDate(currentDate)}</td>
            <td><span class="status-badge ${statusBadge}">${statusText}</span></td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
    
    // Update summary
    updateAttendanceSummary(presentCount, absentCount, filteredStudents.length);
    
    // Hide bulk actions for students
    const bulkActions = document.querySelector('.bulk-actions');
    if (bulkActions && currentUser && currentUser.role === 'student') {
        bulkActions.style.display = 'none';
    } else if (bulkActions) {
        bulkActions.style.display = 'flex';
    }
}

function updateAttendanceSummary(present, absent, total) {
    document.getElementById('present-count').textContent = present;
    document.getElementById('absent-count').textContent = absent;
    document.getElementById('total-students').textContent = total;
    
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    document.getElementById('attendance-percentage').textContent = percentage + '%';
}

function markStudentAttendance(studentId, status) {
    const date = document.getElementById('attendance-date').value;
    const attendance = getData(STORAGE_KEYS.ATTENDANCE);
    
    const existingIndex = attendance.findIndex(a => a.studentId === studentId && a.date === date);
    
    if (existingIndex !== -1) {
        attendance[existingIndex].status = status;
    } else {
        const newRecord = {
            id: generateId(attendance),
            studentId: studentId,
            date: date,
            status: status
        };
        attendance.push(newRecord);
    }
    
    saveData(STORAGE_KEYS.ATTENDANCE, attendance);
    loadAttendance();
}

// Bulk Attendance Functions
function markAllPresent() {
    if (confirm('Mark all students as present for today?')) {
        const students = getData(STORAGE_KEYS.STUDENTS);
        const date = document.getElementById('attendance-date').value;
        const attendance = getData(STORAGE_KEYS.ATTENDANCE);
        
        students.forEach(student => {
            const existingIndex = attendance.findIndex(a => a.studentId === student.id && a.date === date);
            
            if (existingIndex !== -1) {
                attendance[existingIndex].status = 'Present';
            } else {
                const newRecord = {
                    id: generateId(attendance),
                    studentId: student.id,
                    date: date,
                    status: 'Present'
                };
                attendance.push(newRecord);
            }
        });
        
        saveData(STORAGE_KEYS.ATTENDANCE, attendance);
        loadAttendance();
    }
}

function markAllAbsent() {
    if (confirm('Mark all students as absent for today?')) {
        const students = getData(STORAGE_KEYS.STUDENTS);
        const date = document.getElementById('attendance-date').value;
        const attendance = getData(STORAGE_KEYS.ATTENDANCE);
        
        students.forEach(student => {
            const existingIndex = attendance.findIndex(a => a.studentId === student.id && a.date === date);
            
            if (existingIndex !== -1) {
                attendance[existingIndex].status = 'Absent';
            } else {
                const newRecord = {
                    id: generateId(attendance),
                    studentId: student.id,
                    date: date,
                    status: 'Absent'
                };
                attendance.push(newRecord);
            }
        });
        
        saveData(STORAGE_KEYS.ATTENDANCE, attendance);
        loadAttendance();
    }
}

function clearAttendance() {
    if (confirm('Clear all attendance records for today?')) {
        const date = document.getElementById('attendance-date').value;
        const attendance = getData(STORAGE_KEYS.ATTENDANCE);
        
        const filteredAttendance = attendance.filter(a => a.date !== date);
        saveData(STORAGE_KEYS.ATTENDANCE, filteredAttendance);
        loadAttendance();
    }
}

// Attendance History Functions
function showAttendanceHistory() {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const dropdown = document.getElementById('history-student');
    
    // Populate student dropdown
    dropdown.innerHTML = '<option value="">All Students</option>';
    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (${student.rollNo})`;
        dropdown.appendChild(option);
    });
    
    // Set default date range (last 30 days)
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - (30 * 24 * 60 * 60 * 1000));
    
    document.getElementById('history-date-from').value = thirtyDaysAgo.toISOString().split('T')[0];
    document.getElementById('history-date-to').value = today.toISOString().split('T')[0];
    
    openModal('attendance-history');
    loadStudentAttendanceHistory();
}

function loadStudentAttendanceHistory() {
    const attendance = getData(STORAGE_KEYS.ATTENDANCE);
    const students = getData(STORAGE_KEYS.STUDENTS);
    const selectedStudent = document.getElementById('history-student').value;
    const fromDate = document.getElementById('history-date-from').value;
    const toDate = document.getElementById('history-date-to').value;
    
    let filteredAttendance = attendance.filter(a => {
        const dateInRange = (!fromDate || a.date >= fromDate) && (!toDate || a.date <= toDate);
        const studentMatch = !selectedStudent || a.studentId == selectedStudent;
        return dateInRange && studentMatch;
    });
    
    // Sort by date (newest first)
    filteredAttendance.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const tbody = document.getElementById('attendance-history-tbody');
    tbody.innerHTML = '';
    
    filteredAttendance.forEach(record => {
        const student = students.find(s => s.id === record.studentId);
        if (student) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatDate(record.date)}</td>
                <td>${student.name} (${student.rollNo})</td>
                <td><span class="status-badge ${record.status === 'Present' ? 'status-present' : 'status-absent'}">${record.status}</span></td>
            `;
            tbody.appendChild(row);
        }
    });
}

function generateAttendanceReport() {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const attendance = getData(STORAGE_KEYS.ATTENDANCE);
    const currentDate = document.getElementById('attendance-date').value;
    
    let report = 'ATTENDANCE REPORT\n';
    report += '==================\n';
    report += `Date: ${formatDate(currentDate)}\n`;
    report += `Generated: ${new Date().toLocaleString()}\n\n`;
    
    let presentCount = 0;
    let absentCount = 0;
    let notMarkedCount = 0;
    
    students.forEach(student => {
        const existingAttendance = attendance.find(a => a.studentId === student.id && a.date === currentDate);
        const status = existingAttendance ? existingAttendance.status : 'Not Marked';
        
        if (status === 'Present') presentCount++;
        else if (status === 'Absent') absentCount++;
        else notMarkedCount++;
        
        report += `${student.name} (${student.rollNo}): ${status}\n`;
    });
    
    report += '\nSUMMARY:\n';
    report += `Total Students: ${students.length}\n`;
    report += `Present: ${presentCount}\n`;
    report += `Absent: ${absentCount}\n`;
    report += `Not Marked: ${notMarkedCount}\n`;
    report += `Attendance Rate: ${students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0}%\n`;
    
    // Create and download the report
    const blob = new Blob([report], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${currentDate}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    alert('Attendance report generated and downloaded!');
}

function openModal(type) {
    const modal = document.getElementById(`${type}-modal`);
    modal.classList.add('active');
    
    if (!editingId) {
        document.getElementById(`${type}-form`).reset();
        // Reset photo previews
        if (type === 'student' || type === 'staff') {
            const photoPreview = document.getElementById(`${type}-photo-preview`);
            photoPreview.innerHTML = '<i class="fas fa-user"></i><span>No photo selected</span>';
        }
    }
}

function closeModal(type) {
    const modal = document.getElementById(`${type}-modal`);
    modal.classList.remove('active');
    editingId = null;
    
    const titleElement = document.getElementById(`${type}-modal-title`);
    if (titleElement) {
        titleElement.textContent = `Add ${type.charAt(0).toUpperCase() + type.slice(1)}`;
    }
}

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const currentSection = document.querySelector('.content-section.active').id;
    
    switch(currentSection) {
        case 'students': searchStudents(searchTerm); break;
        case 'staff': searchStaff(searchTerm); break;
        case 'rooms': searchRooms(searchTerm); break;
        case 'fees': searchFees(searchTerm); break;
    }
}

function searchStudents(term) {
    const students = getData(STORAGE_KEYS.STUDENTS);
    const tbody = document.getElementById('students-tbody');
    tbody.innerHTML = '';
    
    const filtered = students.filter(student => 
        student.name.toLowerCase().includes(term) ||
        student.rollNo.toLowerCase().includes(term) ||
        student.department.toLowerCase().includes(term) ||
        student.id.toString().includes(term)
    );
    
    filtered.forEach(student => {
        const photoCell = student.photo 
            ? `<div class="photo-cell"><img src="${student.photo}" alt="${student.name}"></div>`
            : `<div class="photo-cell"><i class="fas fa-user"></i></div>`;
            
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && (currentUser.role === 'staff' || currentUser.role === 'admin')) {
            // Staff and Admin can edit and delete students
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editStudent(${student.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStudent(${student.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        } else {
            // Students and others cannot edit or delete
            actionsColumn = '<td><span class="text-muted">No Access</span></td>';
        }
            
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${photoCell}</td>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.rollNo}</td>
            <td>${student.department}</td>
            <td>${student.year}${getOrdinalSuffix(student.year)} Year</td>
            <td>${student.roomNo}</td>
            <td>${student.contact}</td>
            <td><span class="status-badge ${student.feesStatus === 'Paid' ? 'status-paid' : 'status-unpaid'}">${student.feesStatus}</span></td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
}

function searchRooms(term) {
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const tbody = document.getElementById('rooms-tbody');
    tbody.innerHTML = '';
    
    const filtered = rooms.filter(room => 
        room.roomNo.toLowerCase().includes(term) ||
        room.type.toLowerCase().includes(term) ||
        room.status.toLowerCase().includes(term)
    );
    
    filtered.forEach(room => {
        const row = document.createElement('tr');
        
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && currentUser.role === 'student') {
            // Students cannot edit or delete rooms
            actionsColumn = '<td><span class="text-muted">Read Only</span></td>';
        } else {
            // Staff and Admin can edit, update occupancy, and delete rooms
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editRoom('${room.roomNo}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-info" onclick="updateRoomOccupancyModal('${room.roomNo}')">
                        <i class="fas fa-users"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteRoom('${room.roomNo}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        }
        
        row.innerHTML = `
            <td>${room.roomNo}</td>
            <td>${room.type}</td>
            <td>${room.capacity}</td>
            <td>${room.occupied}/${room.capacity}</td>
            <td><span class="status-badge ${room.status === 'Available' ? 'status-available' : 'status-full'}">${room.status}</span></td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
}

function searchFees(term) {
    const fees = getData(STORAGE_KEYS.FEES);
    const students = getData(STORAGE_KEYS.STUDENTS);
    const tbody = document.getElementById('fees-tbody');
    tbody.innerHTML = '';
    
    const filtered = fees.filter(fee => {
        const student = students.find(s => s.id === fee.studentId);
        return student && (
            student.name.toLowerCase().includes(term) ||
            student.rollNo.toLowerCase().includes(term) ||
            fee.status.toLowerCase().includes(term) ||
            fee.studentId.toString().includes(term)
        );
    });
    
    filtered.forEach(fee => {
        const student = students.find(s => s.id === fee.studentId);
        const row = document.createElement('tr');
        
        // Apply role-based restrictions for actions column
        let actionsColumn = '';
        if (currentUser && currentUser.role === 'student') {
            // Students cannot edit or delete fees
            actionsColumn = '<td><span class="text-muted">Read Only</span></td>';
        } else {
            // Staff and Admin can edit and delete fees
            actionsColumn = `
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editFee(${fee.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteFee(${fee.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        }
        
        row.innerHTML = `
            <td>${fee.studentId}</td>
            <td>${student ? student.name : 'Unknown'}</td>
            <td>₹${fee.amount.toLocaleString()}</td>
            <td>${formatDate(fee.dueDate)}</td>
            <td><span class="status-badge ${fee.status === 'Paid' ? 'status-paid' : 'status-unpaid'}">${fee.status}</span></td>
            ${actionsColumn}
        `;
        tbody.appendChild(row);
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function getOrdinalSuffix(num) {
    const j = num % 10;
    const k = num % 100;
    if (j === 1 && k !== 11) return "st";
    if (j === 2 && k !== 12) return "nd";
    if (j === 3 && k !== 13) return "rd";
    return "th";
}

// ==================== AUTHENTICATION SYSTEM ====================

function updateLoginFields() {
    const role = document.getElementById('login-role').value;
    const usernameField = document.getElementById('login-username');
    
    switch(role) {
        case 'admin':
            usernameField.placeholder = 'Enter admin username';
            break;
        case 'staff':
            usernameField.placeholder = 'Enter Staff ID';
            break;
        case 'student':
            usernameField.placeholder = 'Enter Roll Number';
            break;
        default:
            usernameField.placeholder = 'Enter your username or ID';
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const role = document.getElementById('login-role').value;
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    if (!role || !username || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    let user = null;
    
    switch(role) {
        case 'admin':
            user = authenticateAdmin(username, password);
            break;
        case 'staff':
            user = authenticateStaff(username, password);
            break;
        case 'student':
            user = authenticateStudent(username, password);
            break;
    }
    
    if (user) {
        currentUser = user;
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
        updateUIAfterLogin();
        showMessage(`Welcome, ${user.name}!`, 'success');
    } else {
        showMessage('Invalid credentials. Please try again.', 'error');
    }
}

function authenticateAdmin(username, password) {
    // Check for custom password first
    const customPassword = getCustomPassword('admin');
    const correctPassword = customPassword || 'admin123';
    
    if (username === 'admin' && password === correctPassword) {
        return {
            id: 'admin',
            name: 'Administrator',
            role: 'admin',
            username: username
        };
    }
    return null;
}

function authenticateStaff(username, password) {
    // Check for custom password first
    const customPassword = getCustomPassword(username.toLowerCase());
    const correctPassword = customPassword || 'staff123';
    
    if (password !== correctPassword) return null;
    
    const staff = getData(STORAGE_KEYS.STAFF);
    const staffMember = staff.find(s => s.id.toString().toLowerCase() === username.toLowerCase());
    
    if (staffMember) {
        return {
            id: staffMember.id,
            name: staffMember.name,
            role: 'staff',
            username: username,
            contact: staffMember.contact,
            salary: staffMember.salary,
            photo: staffMember.photo
        };
    }
    return null;
}

function authenticateStudent(username, password) {
    // Check for custom password first
    const customPassword = getCustomPassword(username.toLowerCase());
    const correctPassword = customPassword || 'student123';
    
    if (password !== correctPassword) return null;
    
    const students = getData(STORAGE_KEYS.STUDENTS);
    const student = students.find(s => s.rollNo.toLowerCase() === username.toLowerCase());
    
    if (student) {
        return {
            id: student.id,
            name: student.name,
            role: 'student',
            username: username,
            rollNo: student.rollNo,
            department: student.department,
            year: student.year,
            roomNo: student.roomNo,
            contact: student.contact,
            feesStatus: student.feesStatus,
            photo: student.photo
        };
    }
    return null;
}

// ==================== PASSWORD MANAGEMENT ====================

function getCustomPassword(username) {
    const passwords = getData(STORAGE_KEYS.USER_PASSWORDS);
    const userPassword = passwords.find(p => p.username.toLowerCase() === username.toLowerCase());
    return userPassword ? userPassword.password : null;
}

function setCustomPassword(username, newPassword) {
    const passwords = getData(STORAGE_KEYS.USER_PASSWORDS);
    const existingIndex = passwords.findIndex(p => p.username.toLowerCase() === username.toLowerCase());
    
    if (existingIndex !== -1) {
        passwords[existingIndex].password = newPassword;
    } else {
        passwords.push({ username: username.toLowerCase(), password: newPassword });
    }
    
    saveData(STORAGE_KEYS.USER_PASSWORDS, passwords);
}

function getCurrentPassword(username) {
    const customPassword = getCustomPassword(username);
    
    if (customPassword) {
        return customPassword;
    }
    
    // Return default password based on user role
    if (username === 'admin') {
        return 'admin123';
    } else if (currentUser && currentUser.role === 'staff') {
        return 'staff123';
    } else if (currentUser && currentUser.role === 'student') {
        return 'student123';
    }
    
    return null;
}

function validateCurrentPassword(username, inputPassword) {
    const currentPassword = getCurrentPassword(username);
    return currentPassword === inputPassword;
}

function handleChangePassword(currentPassword, newPassword, confirmPassword) {
    if (!currentUser) {
        showMessage('Please login first', 'error');
        return false;
    }
    
    // Validate inputs
    if (!currentPassword || !newPassword || !confirmPassword) {
        showMessage('Please fill in all password fields', 'error');
        return false;
    }
    
    if (newPassword !== confirmPassword) {
        showMessage('New password and confirm password do not match', 'error');
        return false;
    }
    
    if (newPassword.length < 6) {
        showMessage('New password must be at least 6 characters long', 'error');
        return false;
    }
    
    // Validate current password
    if (!validateCurrentPassword(currentUser.username, currentPassword)) {
        showMessage('Current password is incorrect', 'error');
        return false;
    }
    
    // Set new password
    setCustomPassword(currentUser.username, newPassword);
    showMessage('Password updated successfully!', 'success');
    
    // Clear password fields
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-password').value = '';
    
    // Hide password change form
    togglePasswordChangeForm(false);
    
    return true;
}

function togglePasswordChangeForm(show = null) {
    const passwordSection = document.getElementById('password-change-section');
    const toggleButton = document.getElementById('change-password-btn');
    
    if (show === null) {
        show = passwordSection.style.display === 'none' || !passwordSection.style.display;
    }
    
    if (show) {
        passwordSection.style.display = 'block';
        toggleButton.textContent = 'Cancel';
        toggleButton.classList.remove('btn-primary');
        toggleButton.classList.add('btn-secondary');
    } else {
        passwordSection.style.display = 'none';
        toggleButton.textContent = 'Change Password';
        toggleButton.classList.remove('btn-secondary');
        toggleButton.classList.add('btn-primary');
        
        // Clear form fields
        const currentPasswordField = document.getElementById('current-password');
        const newPasswordField = document.getElementById('new-password');
        const confirmPasswordField = document.getElementById('confirm-password');
        
        if (currentPasswordField) currentPasswordField.value = '';
        if (newPasswordField) newPasswordField.value = '';
        if (confirmPasswordField) confirmPasswordField.value = '';
    }
}

function checkLoginStatus() {
    const savedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUIAfterLogin();
    } else {
        document.getElementById('login-page').style.display = 'flex';
        document.getElementById('app-wrapper').style.display = 'none';
    }
}

function updateUIAfterLogin() {
    const userInfo = document.getElementById('user-info');
    const userName = document.getElementById('user-name');
    const userRole = document.getElementById('user-role');
    
    if (currentUser) {
        // Show app and hide login page
        document.getElementById('login-page').style.display = 'none';
        document.getElementById('app-wrapper').style.display = 'block';

        // Update user info in sidebar
        userInfo.style.display = 'flex';
        userName.textContent = currentUser.name;
        userRole.textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
        
        // Update user avatar in sidebar
        const userAvatar = document.querySelector('.user-avatar');
        if (currentUser.photo) {
            userAvatar.innerHTML = `<img src="${currentUser.photo}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
        } else {
            userAvatar.innerHTML = '<i class="fas fa-user"></i>';
        }
        
        // Update navigation based on user role
        updateNavigationForRole();
        loadDashboard(); // Load initial data
        showSection('dashboard'); // Ensure dashboard is the default view
    } else {
        // Show login page and hide app
        document.getElementById('login-page').style.display = 'flex';
        document.getElementById('app-wrapper').style.display = 'none';
        userInfo.style.display = 'none';
    }
}

function updateNavigationForRole() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        const section = item.getAttribute('data-section');
        let hasAccess = true;
        
        switch(currentUser.role) {
            case 'student':
                // Students can access dashboard, rooms, fees, attendance, and chat
                hasAccess = ['dashboard', 'rooms', 'fees', 'attendance', 'chat'].includes(section);
                break;
            case 'staff':
                // Staff can access most sections but not staff management
                hasAccess = ['dashboard', 'students', 'rooms', 'fees', 'attendance', 'chat'].includes(section);
                break;
            case 'admin':
                // Admin has access to everything
                hasAccess = true;
                break;
        }
        
        if (hasAccess) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
    
    // Apply role-specific restrictions to dashboard and pages
    applyRoleSpecificRestrictions();
}

function applyRoleSpecificRestrictions() {
    if (!currentUser) return;
    
    switch(currentUser.role) {
        case 'student':
            applyStudentRestrictions();
            break;
        case 'staff':
            applyStaffPermissions();
            break;
        case 'admin':
            // Admin has no restrictions
            removeAllRestrictions();
            break;
    }
}

function applyStudentRestrictions() {
    // Hide dashboard stats except Total Students
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
        if (index !== 0) { // Keep only the first card (Total Students)
            card.style.display = 'none';
        }
    });
    
    // Hide quick actions that students shouldn't access
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');
    quickActionBtns.forEach(btn => {
        const text = btn.textContent.toLowerCase();
        if (text.includes('add student') || text.includes('add staff') || text.includes('add room')) {
            btn.style.display = 'none';
        }
    });
}

function applyStaffPermissions() {
    // Staff can see all dashboard elements
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.style.display = 'flex';
    });
    
    // Staff can access student and room management quick actions
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');
    quickActionBtns.forEach(btn => {
        const text = btn.textContent.toLowerCase();
        if (text.includes('add student') || text.includes('add room')) {
            btn.style.display = 'flex';
        } else if (text.includes('add staff')) {
            btn.style.display = 'none'; // Staff cannot add other staff
        }
    });
}

function removeAllRestrictions() {
    // Show all dashboard elements
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.style.display = 'flex';
    });
    
    // Show all quick actions
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');
    quickActionBtns.forEach(btn => {
        btn.style.display = 'flex';
    });
}

function showUserProfile() {
    if (!currentUser) {
        showMessage('Please login first', 'error');
        return;
    }
    
    const profileContent = document.getElementById('user-profile-content');
    
    let profileHTML = `
        <div class="user-profile-card">
            <div class="user-profile-header">
                <div class="user-profile-avatar" id="profile-avatar-container">
                    ${currentUser.photo ? `<img src="${currentUser.photo}" alt="Profile" class="profile-image">` : '<i class="fas fa-user"></i>'}
                </div>
                <div class="user-profile-info">
                    <h3>${currentUser.name}</h3>
                    <p>${currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}</p>
                </div>
            </div>
            <div class="profile-picture-upload">
                <label for="profile-picture-upload" class="btn btn-primary">
                    <i class="fas fa-camera"></i> ${currentUser.photo ? 'Change' : 'Upload'} Profile Picture
                </label>
                <input type="file" id="profile-picture-upload" accept="image/*" style="display: none;">
                ${currentUser.photo ? '<button id="remove-profile-picture" class="btn btn-danger"><i class="fas fa-trash"></i> Remove</button>' : ''}
            </div>
            <div class="user-profile-details">
    `;
    
    // Add role-specific details
    switch(currentUser.role) {
        case 'admin':
            profileHTML += `
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Username</div>
                    <div class="profile-detail-value">${currentUser.username}</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Role</div>
                    <div class="profile-detail-value">System Administrator</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Access Level</div>
                    <div class="profile-detail-value">Full Access</div>
                </div>
            `;
            break;
            
        case 'staff':
            profileHTML += `
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Staff ID</div>
                    <div class="profile-detail-value">${currentUser.id}</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Contact</div>
                    <div class="profile-detail-value">${currentUser.contact}</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Salary</div>
                    <div class="profile-detail-value">₹${currentUser.salary.toLocaleString()}</div>
                </div>
            `;
            break;
            
        case 'student':
            profileHTML += `
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Roll Number</div>
                    <div class="profile-detail-value">${currentUser.rollNo}</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Department</div>
                    <div class="profile-detail-value">${currentUser.department}</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Year</div>
                    <div class="profile-detail-value">${currentUser.year}${getOrdinalSuffix(currentUser.year)} Year</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Room Number</div>
                    <div class="profile-detail-value">${currentUser.roomNo}</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Contact</div>
                    <div class="profile-detail-value">${currentUser.contact}</div>
                </div>
                <div class="profile-detail-item">
                    <div class="profile-detail-label">Fees Status</div>
                    <div class="profile-detail-value">
                        <span class="status-badge ${currentUser.feesStatus === 'Paid' ? 'status-paid' : 'status-unpaid'}">
                            ${currentUser.feesStatus}
                        </span>
                    </div>
                </div>
            `;
            break;
    }
    
    profileHTML += `
            </div>
        </div>
        
        <!-- Change Password Section -->
        <div class="user-profile-actions">
            <button id="change-password-btn" class="btn btn-primary" onclick="togglePasswordChangeForm()">
                <i class="fas fa-key"></i> Change Password
            </button>
        </div>
        
        <div id="password-change-section" class="password-change-form" style="display: none;">
            <h4><i class="fas fa-lock"></i> Change Password</h4>
            <div class="form-group">
                <label for="current-password">Current Password</label>
                <input type="password" id="current-password" class="form-control" placeholder="Enter current password" required>
            </div>
            <div class="form-group">
                <label for="new-password">New Password</label>
                <input type="password" id="new-password" class="form-control" placeholder="Enter new password" required>
            </div>
            <div class="form-group">
                <label for="confirm-password">Confirm New Password</label>
                <input type="password" id="confirm-password" class="form-control" placeholder="Confirm new password" required>
            </div>
            <div class="password-change-actions">
                <button type="button" class="btn btn-success" onclick="handlePasswordChange()">
                    <i class="fas fa-save"></i> Save Password
                </button>
                <button type="button" class="btn btn-secondary" onclick="togglePasswordChangeForm(false)">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
    `;
    
    profileContent.innerHTML = profileHTML;
    
    // Add event listeners for profile picture functionality
    setTimeout(() => {
        const profilePictureUpload = document.getElementById('profile-picture-upload');
        if (profilePictureUpload) {
            profilePictureUpload.addEventListener('change', handleProfilePictureUpload);
        }
        
        const removeProfilePictureBtn = document.getElementById('remove-profile-picture');
        if (removeProfilePictureBtn) {
            removeProfilePictureBtn.addEventListener('click', removeProfilePicture);
        }
    }, 100);
    
    openModal('user-profile');
}

function handlePasswordChange() {
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    handleChangePassword(currentPassword, newPassword, confirmPassword);
}

function logout() {
    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    updateUIAfterLogin();
    closeModal('user-profile');
    showMessage('Logged out successfully', 'success');
    
    // Reset navigation to show all items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.style.display = 'flex';
    });
}

function showMessage(message, type = 'info') {
    // Create a simple message display
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
        box-shadow: var(--shadow-lg);
    `;
    
    if (type === 'success') {
        messageDiv.style.backgroundColor = '#10b981';
    } else if (type === 'error') {
        messageDiv.style.backgroundColor = '#ef4444';
    } else {
        messageDiv.style.backgroundColor = '#3b82f6';
    }
    
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Add CSS animation for message
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// Add this new function after the existing functions
function updateRoomOccupancyModal(roomNo) {
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const room = rooms.find(r => r.roomNo === roomNo);
    
    if (room) {
        // Populate the modal with room data
        document.getElementById('occupancy-room-number').value = room.roomNo;
        document.getElementById('room-number-display').value = room.roomNo;
        document.getElementById('room-capacity-display').value = `${room.capacity} seats`;
        document.getElementById('room-occupied').value = room.occupied;
        document.getElementById('room-occupied').max = room.capacity;
        document.getElementById('room-occupied').min = 0;
        
        // Open the modal
        openModal('room-occupancy');
    }
}

// Add this new function to handle room occupancy form submission
function handleRoomOccupancySubmit(e) {
    e.preventDefault();
    
    const roomNo = document.getElementById('occupancy-room-number').value;
    const occupiedValue = parseInt(document.getElementById('room-occupied').value);
    
    const rooms = getData(STORAGE_KEYS.ROOMS);
    const room = rooms.find(r => r.roomNo === roomNo);
    
    if (room) {
        // Validate input
        if (isNaN(occupiedValue) || occupiedValue < 0 || occupiedValue > room.capacity) {
            showMessage(`Please enter a valid number between 0 and ${room.capacity}`, 'error');
            return;
        }
        
        // Update room occupancy
        room.occupied = occupiedValue;
        room.status = room.occupied >= room.capacity ? 'Full' : 'Available';
        
        saveData(STORAGE_KEYS.ROOMS, rooms);
        closeModal('room-occupancy');
        loadRooms();
        loadDashboard();
        showMessage(`Room ${room.roomNo} occupancy updated to ${occupiedValue}/${room.capacity}`, 'success');
    }
}

// ==================== CHAT SYSTEM ====================

function loadChat() {
    const messages = getData(STORAGE_KEYS.CHAT_MESSAGES);
    const messagesContainer = document.getElementById('chat-messages');
    messagesContainer.innerHTML = '';
    
    if (messages.length === 0) {
        messagesContainer.innerHTML = '<div class="no-messages">No messages yet. Start a conversation!</div>';
        return;
    }
    
    messages.forEach(message => {
        const messageElement = createMessageElement(message);
        messagesContainer.appendChild(messageElement);
    });
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Add event listeners for delete buttons
    setTimeout(() => {
        document.querySelectorAll('.chat-message-delete').forEach(button => {
            button.addEventListener('click', function() {
                const messageId = parseInt(this.getAttribute('data-message-id'));
                deleteChatMessage(messageId);
            });
        });
    }, 100);
}

function createMessageElement(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${message.senderId === currentUser.id ? 'own' : 'other'}`;
    
    const isOwnMessage = message.senderId === currentUser.id;
    const senderName = isOwnMessage ? 'You' : message.senderName;
    
    let mediaContent = '';
    if (message.media) {
        if (message.media.type === 'image') {
            mediaContent = `<div class="chat-message-media"><img src="${message.media.data}" alt="Uploaded image"></div>`;
        } else if (message.media.type === 'video') {
            mediaContent = `<div class="chat-message-media"><video controls><source src="${message.media.data}" type="video/mp4">Your browser does not support the video tag.</video></div>`;
        }
    }
    
    messageDiv.innerHTML = `
        <div class="chat-message-header">
            <div class="chat-message-sender">${senderName}</div>
            <div class="chat-message-time">${formatTime(message.timestamp)}</div>
            ${isOwnMessage ? '<button class="chat-message-delete btn btn-sm btn-danger" data-message-id="' + message.id + '"><i class="fas fa-trash"></i></button>' : ''}
        </div>
        <div class="chat-message-content">${message.content || ''}</div>
        ${mediaContent}
    `;
    
    return messageDiv;
}

let pendingMedia = null;

function sendMessage() {
    const messageInput = document.getElementById('chat-message-input');
    const content = messageInput.value.trim();
    
    if (!content && !pendingMedia) {
        return;
    }
    
    const message = {
        id: Date.now(),
        senderId: currentUser.id,
        senderName: currentUser.name,
        content: content,
        media: pendingMedia,
        timestamp: new Date().toISOString()
    };
    
    const messages = getData(STORAGE_KEYS.CHAT_MESSAGES);
    messages.push(message);
    saveData(STORAGE_KEYS.CHAT_MESSAGES, messages);
    
    // Clear input and pending media
    messageInput.value = '';
    pendingMedia = null;
    
    // Reload chat to show new message
    loadChat();
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        pendingMedia = {
            type: 'image',
            data: e.target.result
        };
        
        // Show preview or send immediately
        sendMessage();
    };
    reader.readAsDataURL(file);
    
    // Reset input
    event.target.value = '';
}

function handleVideoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check file size (limit to 5MB for demo purposes)
    if (file.size > 5 * 1024 * 1024) {
        showMessage('Video file is too large. Please select a file smaller than 5MB.', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        pendingMedia = {
            type: 'video',
            data: e.target.result
        };
        
        // Show preview or send immediately
        sendMessage();
    };
    reader.readAsDataURL(file);
    
    // Reset input
    event.target.value = '';
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ==================== CHAT MESSAGE MANAGEMENT ====================

function deleteChatMessage(messageId) {
    if (confirm('Are you sure you want to delete this message?')) {
        const messages = getData(STORAGE_KEYS.CHAT_MESSAGES);
        const updatedMessages = messages.filter(message => message.id !== messageId);
        saveData(STORAGE_KEYS.CHAT_MESSAGES, updatedMessages);
        loadChat();
        showMessage('Message deleted successfully!', 'success');
    }
}

function clearChatHistory() {
    if (confirm('Are you sure you want to clear all chat history? This cannot be undone.')) {
        saveData(STORAGE_KEYS.CHAT_MESSAGES, []);
        loadChat();
        showMessage('Chat history cleared!', 'success');
    }
}

// ==================== PROFILE PICTURE MANAGEMENT ====================

function handleProfilePictureUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check if file is an image
    if (!file.type.match('image.*')) {
        showMessage('Please select an image file (JPEG, PNG, GIF, etc.)', 'error');
        return;
    }
    
    // Check file size (limit to 2MB)
    if (file.size > 2 * 1024 * 1024) {
        showMessage('Image file is too large. Please select a file smaller than 2MB.', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        // Update user profile picture
        updateProfilePicture(e.target.result);
    };
    reader.readAsDataURL(file);
    
    // Reset input
    event.target.value = '';
}

function updateProfilePicture(photoDataUrl) {
    // Update current user object
    currentUser.photo = photoDataUrl;
    
    // Update user data based on role
    if (currentUser.role === 'student') {
        const students = getData(STORAGE_KEYS.STUDENTS);
        const studentIndex = students.findIndex(s => s.id === currentUser.id);
        if (studentIndex !== -1) {
            students[studentIndex].photo = photoDataUrl;
            saveData(STORAGE_KEYS.STUDENTS, students);
        }
    } else if (currentUser.role === 'staff') {
        const staff = getData(STORAGE_KEYS.STAFF);
        const staffIndex = staff.findIndex(s => s.id === currentUser.id);
        if (staffIndex !== -1) {
            staff[staffIndex].photo = photoDataUrl;
            saveData(STORAGE_KEYS.STAFF, staff);
        }
    }
    
    // Save updated user to localStorage
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    
    // Refresh UI
    updateUIAfterLogin();
    showUserProfile();
    
    showMessage('Profile picture updated successfully!', 'success');
}

function removeProfilePicture() {
    if (confirm('Are you sure you want to remove your profile picture?')) {
        // Remove profile picture from current user
        currentUser.photo = null;
        
        // Update user data based on role
        if (currentUser.role === 'student') {
            const students = getData(STORAGE_KEYS.STUDENTS);
            const studentIndex = students.findIndex(s => s.id === currentUser.id);
            if (studentIndex !== -1) {
                students[studentIndex].photo = null;
                saveData(STORAGE_KEYS.STUDENTS, students);
            }
        } else if (currentUser.role === 'staff') {
            const staff = getData(STORAGE_KEYS.STAFF);
            const staffIndex = staff.findIndex(s => s.id === currentUser.id);
            if (staffIndex !== -1) {
                staff[staffIndex].photo = null;
                saveData(STORAGE_KEYS.STAFF, staff);
            }
        }
        
        // Save updated user to localStorage
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
        
        // Refresh UI
        updateUIAfterLogin();
        showUserProfile();
        
        showMessage('Profile picture removed successfully!', 'success');
    }
}
