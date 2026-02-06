// ============================================
// Admin Dashboard Management
// Real-time data from database
// ============================================

// Check admin access
if(sessionStorage.getItem('isAdmin') !== 'true') {
    alert('غير مصرح لك بالدخول إلى هذه الصفحة!');
    window.location.href = 'login.html';
}

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    setupEventListeners();
    setInterval(updateStats, 30000); // Update stats every 30 seconds
});

// Load all dashboard data
function loadDashboardData() {
    updateStats();
    loadUsers();
    loadMessages();
    loadProjects();
    loadCourses();
    updateAdminInfo();
}

// Update dashboard statistics
function updateStats() {
    const stats = db.getStats();
    
    // Update stat cards
    document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
    document.getElementById('totalMessages').textContent = stats.totalMessages || 0;
    document.getElementById('unreadMessages').textContent = stats.unreadMessages || 0;
    document.getElementById('activeUsers').textContent = stats.activeUsers || 0;
    
    // Update last update time
    const lastUpdate = new Date(stats.lastUpdate);
    const timeStr = lastUpdate.toLocaleTimeString('ar-EG', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    const updateElement = document.getElementById('lastUpdate');
    if (updateElement) {
        updateElement.textContent = `آخر تحديث: ${timeStr}`;
    }
}

// Load users table
function loadUsers() {
    const users = db.getUsers();
    const tbody = document.querySelector('#usersTable tbody');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (users.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 30px; color: #94a3b8;">
                    <i class="fas fa-users" style="font-size: 3rem; margin-bottom: 15px; display: block;"></i>
                    لا يوجد مستخدمين مسجلين حتى الآن
                </td>
            </tr>
        `;
        return;
    }
    
    users.forEach((user, index) => {
        const registeredDate = new Date(user.registeredAt);
        const dateStr = registeredDate.toLocaleDateString('ar-EG');
        const timeStr = registeredDate.toLocaleTimeString('ar-EG', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${user.fullname}</td>
            <td dir="ltr" style="text-align: right;">${user.email}</td>
            <td dir="ltr" style="text-align: right;">${user.phone}</td>
            <td>${getSpecialtyName(user.specialty)}</td>
            <td>${dateStr} ${timeStr}</td>
            <td>
                <button class="btn-action btn-view" onclick="viewUser('${user.id}')" title="عرض التفاصيل">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn-action btn-delete" onclick="deleteUser('${user.id}')" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load messages table
function loadMessages() {
  fetch("/api/messages")
    .then(res => res.json())
    .then(messages => {
      const tbody = document.querySelector('#messagesTable tbody');
      if (!tbody) return;

      tbody.innerHTML = '';

      if (messages.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" style="text-align:center">
              لا توجد رسائل حتى الآن
            </td>
          </tr>
        `;
        return;
      }

      messages.forEach((message, index) => {
        const date = new Date(message.createdAt).toLocaleString('ar-EG');
        tbody.innerHTML += `
          <tr>
            <td>${index + 1}</td>
            <td>${message.name || ''}</td>
            <td>${message.phone || ''}</td>
            <td>${message.message || ''}</td>
            <td>${date}</td>
          </tr>
        `;
      });
    })
    .catch(() => {
      alert("حصل خطأ في تحميل الرسائل");
    });
}


// Load projects (placeholder for future implementation)
function loadProjects() {
    const projects = db.getProjects();
    const container = document.getElementById('projectsContainer');
    
    if (!container) return;
    
    if (projects.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 50px; color: #94a3b8;">
                <i class="fas fa-project-diagram" style="font-size: 4rem; margin-bottom: 20px; display: block;"></i>
                <p>لا توجد مشاريع حتى الآن</p>
            </div>
        `;
    }
}

// Load courses (placeholder for future implementation)
function loadCourses() {
    const courses = db.getCourses();
    const container = document.getElementById('coursesContainer');
    
    if (!container) return;
    
    if (courses.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 50px; color: #94a3b8;">
                <i class="fas fa-graduation-cap" style="font-size: 4rem; margin-bottom: 20px; display: block;"></i>
                <p>لا توجد كورسات حتى الآن</p>
            </div>
        `;
    }
}

// View user details
function viewUser(userId) {
    const users = db.getUsers();
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        alert('المستخدم غير موجود!');
        return;
    }
    
    const registeredDate = new Date(user.registeredAt);
    const dateStr = registeredDate.toLocaleDateString('ar-EG', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    const timeStr = registeredDate.toLocaleTimeString('ar-EG');
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h3><i class="fas fa-user-circle"></i> تفاصيل المستخدم</h3>
                <button onclick="this.closest('.modal-overlay').remove()" class="modal-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="user-details">
                    <div class="detail-row">
                        <span class="detail-label">الاسم الكامل:</span>
                        <span class="detail-value">${user.fullname}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">البريد الإلكتروني:</span>
                        <span class="detail-value" dir="ltr">${user.email}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">رقم الهاتف:</span>
                        <span class="detail-value" dir="ltr">${user.phone}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">التخصص:</span>
                        <span class="detail-value">${getSpecialtyName(user.specialty)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">تاريخ التسجيل:</span>
                        <span class="detail-value">${dateStr} - ${timeStr}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">الحالة:</span>
                        <span class="detail-value">
                            <span class="badge ${user.isActive ? 'badge-success' : 'badge-danger'}">
                                ${user.isActive ? 'نشط' : 'غير نشط'}
                            </span>
                        </span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button onclick="this.closest('.modal-overlay').remove()" class="btn-secondary">
                    إغلاق
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// View message details
function viewMessage(messageId) {
    const messages = db.getMessages();
    const message = messages.find(m => m.id === messageId);
    
    if (!message) {
        alert('الرسالة غير موجودة!');
        return;
    }
    
    // Mark as read
    db.markMessageAsRead(messageId);
    
    const sentDate = new Date(message.sentAt);
    const dateStr = sentDate.toLocaleDateString('ar-EG', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    const timeStr = sentDate.toLocaleTimeString('ar-EG');
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 700px;">
            <div class="modal-header">
                <h3><i class="fas fa-envelope-open"></i> تفاصيل الرسالة</h3>
                <button onclick="closeMessageModal()" class="modal-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="message-details">
                    <div class="message-header-info">
                        <div class="detail-row">
                            <span class="detail-label">من:</span>
                            <span class="detail-value">${message.name}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">البريد الإلكتروني:</span>
                            <span class="detail-value" dir="ltr">${message.email}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">رقم الهاتف:</span>
                            <span class="detail-value" dir="ltr">${message.phone}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">الموضوع:</span>
                            <span class="detail-value"><strong>${message.subject}</strong></span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">التاريخ:</span>
                            <span class="detail-value">${dateStr} - ${timeStr}</span>
                        </div>
                    </div>
                    <div class="message-body-content">
                        <h4>محتوى الرسالة:</h4>
                        <div class="message-text">
                            ${message.message}
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <a href="mailto:${message.email}" class="btn-primary">
                    <i class="fas fa-reply"></i> الرد عبر البريد
                </a>
                <a href="tel:${message.phone}" class="btn-secondary">
                    <i class="fas fa-phone"></i> الاتصال
                </a>
                <button onclick="closeMessageModal()" class="btn-secondary">
                    إغلاق
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Reload messages to update read status
    loadMessages();
    updateStats();
}

// Close message modal
function closeMessageModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}

// Delete user
function deleteUser(userId) {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
        db.deleteUser(userId);
        loadUsers();
        updateStats();
        showNotification('تم حذف المستخدم بنجاح', 'success');
    }
}

// Delete message
function deleteMessage(messageId) {
    if (confirm('هل أنت متأكد من حذف هذه الرسالة؟')) {
        db.deleteMessage(messageId);
        loadMessages();
        updateStats();
        showNotification('تم حذف الرسالة بنجاح', 'success');
    }
}

// Get specialty name in Arabic
function getSpecialtyName(specialty) {
    const specialties = {
        'civil': 'هندسة مدنية',
        'surveying': 'مساحة',
        'architecture': 'عمارة',
        'gis': 'نظم معلومات جغرافية',
        'other': 'أخرى'
    };
    return specialties[specialty] || specialty;
}

// Update admin info
function updateAdminInfo() {
    const adminEmail = sessionStorage.getItem('adminEmail') || 'admin@ecs.com';
    const emailElement = document.getElementById('adminEmail');
    if (emailElement) {
        emailElement.textContent = adminEmail;
    }
}

// Logout function
function logout() {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
}

// Show section
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.section-content');
    sections.forEach(section => {
        section.style.display = 'none';
    });
    
    // Remove active class from all menu items
    const menuItems = document.querySelectorAll('.sidebar-menu a');
    menuItems.forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected section
    const selectedSection = document.getElementById(`${sectionName}-section`);
    if (selectedSection) {
        selectedSection.style.display = 'block';
    }
    
    // Add active class to selected menu item
    event.target.closest('a').classList.add('active');
    
    // Load section data
    switch(sectionName) {
        case 'users':
            loadUsers();
            break;
        case 'messages':
            loadMessages();
            break;
        case 'projects':
            loadProjects();
            break;
        case 'courses':
            loadCourses();
            break;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Export data button
    const exportBtn = document.getElementById('exportDataBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            const data = db.exportData();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ecs-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            showNotification('تم تصدير البيانات بنجاح', 'success');
        });
    }
    
    // Refresh stats button
    const refreshBtn = document.getElementById('refreshStatsBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            loadDashboardData();
            showNotification('تم تحديث البيانات', 'success');
        });
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
