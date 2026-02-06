// ============================================
// ECS Database Management System
// Local Storage Database for Admin Panel
// ============================================

class ECSDatabase {
    constructor() {
        this.init();
    }

    init() {
        // Initialize database structure if not exists
        if (!localStorage.getItem('ecs_users')) {
            localStorage.setItem('ecs_users', JSON.stringify([]));
        }
        if (!localStorage.getItem('ecs_messages')) {
            localStorage.setItem('ecs_messages', JSON.stringify([]));
        }
        if (!localStorage.getItem('ecs_projects')) {
            localStorage.setItem('ecs_projects', JSON.stringify([]));
        }
        if (!localStorage.getItem('ecs_courses')) {
            localStorage.setItem('ecs_courses', JSON.stringify([]));
        }
        if (!localStorage.getItem('ecs_stats')) {
            const stats = {
                totalUsers: 0,
                totalMessages: 0,
                totalProjects: 0,
                totalCourses: 0,
                lastUpdate: new Date().toISOString()
            };
            localStorage.setItem('ecs_stats', JSON.stringify(stats));
        }
    }

    // ===== USER MANAGEMENT =====
    
    addUser(userData) {
        const users = this.getUsers();
        const newUser = {
            id: this.generateId(),
            fullname: userData.fullname,
            email: userData.email,
            phone: userData.phone,
            specialty: userData.specialty,
            password: userData.password, // In production, use hashing!
            registeredAt: new Date().toISOString(),
            isActive: true
        };
        
        users.push(newUser);
        localStorage.setItem('ecs_users', JSON.stringify(users));
        this.updateStats();
        return newUser;
    }

    getUsers() {
        return JSON.parse(localStorage.getItem('ecs_users') || '[]');
    }

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(user => user.email === email);
    }

    authenticateUser(email, password) {
        const user = this.getUserByEmail(email);
        if (user && user.password === password) {
            return user;
        }
        return null;
    }

    deleteUser(userId) {
        let users = this.getUsers();
        users = users.filter(user => user.id !== userId);
        localStorage.setItem('ecs_users', JSON.stringify(users));
        this.updateStats();
    }

    // ===== MESSAGE MANAGEMENT =====
    
   addMessage(messageData) {
  return fetch("/api/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(messageData)
  });
}


    getMessages() {
        return JSON.parse(localStorage.getItem('ecs_messages') || '[]');
    }

    markMessageAsRead(messageId) {
        const messages = this.getMessages();
        const message = messages.find(msg => msg.id === messageId);
        if (message) {
            message.isRead = true;
            localStorage.setItem('ecs_messages', JSON.stringify(messages));
        }
    }

    deleteMessage(messageId) {
        let messages = this.getMessages();
        messages = messages.filter(msg => msg.id !== messageId);
        localStorage.setItem('ecs_messages', JSON.stringify(messages));
        this.updateStats();
    }

    // ===== PROJECT MANAGEMENT =====
    
    addProject(projectData) {
        const projects = this.getProjects();
        const newProject = {
            id: this.generateId(),
            title: projectData.title,
            description: projectData.description,
            image: projectData.image,
            category: projectData.category,
            createdAt: new Date().toISOString()
        };
        
        projects.push(newProject);
        localStorage.setItem('ecs_projects', JSON.stringify(projects));
        this.updateStats();
        return newProject;
    }

    getProjects() {
        return JSON.parse(localStorage.getItem('ecs_projects') || '[]');
    }

    deleteProject(projectId) {
        let projects = this.getProjects();
        projects = projects.filter(proj => proj.id !== projectId);
        localStorage.setItem('ecs_projects', JSON.stringify(projects));
        this.updateStats();
    }

    // ===== COURSE MANAGEMENT =====
    
    addCourse(courseData) {
        const courses = this.getCourses();
        const newCourse = {
            id: this.generateId(),
            title: courseData.title,
            description: courseData.description,
            duration: courseData.duration,
            price: courseData.price,
            level: courseData.level,
            createdAt: new Date().toISOString()
        };
        
        courses.push(newCourse);
        localStorage.setItem('ecs_courses', JSON.stringify(courses));
        this.updateStats();
        return newCourse;
    }

    getCourses() {
        return JSON.parse(localStorage.getItem('ecs_courses') || '[]');
    }

    deleteCourse(courseId) {
        let courses = this.getCourses();
        courses = courses.filter(course => course.id !== courseId);
        localStorage.setItem('ecs_courses', JSON.stringify(courses));
        this.updateStats();
    }

    // ===== STATISTICS =====
    
    getStats() {
        return JSON.parse(localStorage.getItem('ecs_stats') || '{}');
    }

    updateStats() {
        const stats = {
            totalUsers: this.getUsers().length,
            totalMessages: this.getMessages().length,
            totalProjects: this.getProjects().length,
            totalCourses: this.getCourses().length,
            unreadMessages: this.getMessages().filter(msg => !msg.isRead).length,
            activeUsers: this.getUsers().filter(user => user.isActive).length,
            lastUpdate: new Date().toISOString()
        };
        localStorage.setItem('ecs_stats', JSON.stringify(stats));
        return stats;
    }

    // ===== UTILITY FUNCTIONS =====
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    clearAllData() {
        if (confirm('هل أنت متأكد من حذف جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء!')) {
            localStorage.removeItem('ecs_users');
            localStorage.removeItem('ecs_messages');
            localStorage.removeItem('ecs_projects');
            localStorage.removeItem('ecs_courses');
            localStorage.removeItem('ecs_stats');
            this.init();
            return true;
        }
        return false;
    }

    exportData() {
        const data = {
            users: this.getUsers(),
            messages: this.getMessages(),
            projects: this.getProjects(),
            courses: this.getCourses(),
            stats: this.getStats(),
            exportedAt: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    }

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (data.users) localStorage.setItem('ecs_users', JSON.stringify(data.users));
            if (data.messages) localStorage.setItem('ecs_messages', JSON.stringify(data.messages));
            if (data.projects) localStorage.setItem('ecs_projects', JSON.stringify(data.projects));
            if (data.courses) localStorage.setItem('ecs_courses', JSON.stringify(data.courses));
            this.updateStats();
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
}

// Initialize database
const db = new ECSDatabase();
