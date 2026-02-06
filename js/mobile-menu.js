// ============================================
// Mobile Menu Handler
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Create mobile menu toggle button if it doesn't exist
    const navbar = document.querySelector('.navbar');
    const navContainer = document.querySelector('.nav-container');
    const navLinks = document.querySelector('.nav-links');
    
    if (navbar && navLinks && !document.querySelector('.mobile-menu-toggle')) {
        // Create toggle button
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'mobile-menu-toggle';
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
        toggleBtn.setAttribute('aria-label', 'فتح القائمة');
        
        // Create close button
        const closeBtn = document.createElement('button');
        closeBtn.className = 'mobile-menu-close';
        closeBtn.innerHTML = '<i class="fas fa-times"></i>';
        closeBtn.setAttribute('aria-label', 'إغلاق القائمة');
        
        // Add buttons to DOM
        navContainer.appendChild(toggleBtn);
        navLinks.insertBefore(closeBtn, navLinks.firstChild);
        
        // Toggle menu function
        function toggleMenu() {
            navLinks.classList.toggle('active');
            document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
        }
        
        // Event listeners
        toggleBtn.addEventListener('click', toggleMenu);
        closeBtn.addEventListener('click', toggleMenu);
        
        // Close menu when clicking on a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (navLinks.classList.contains('active')) {
                    toggleMenu();
                }
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (navLinks.classList.contains('active') && 
                !navLinks.contains(event.target) && 
                !toggleBtn.contains(event.target)) {
                toggleMenu();
            }
        });
    }
});

// ============================================
// Admin Sidebar Toggle for Mobile
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    const adminSidebar = document.querySelector('.admin-sidebar');
    
    if (adminSidebar && window.innerWidth <= 768) {
        // Create admin menu toggle button
        const adminToggle = document.createElement('button');
        adminToggle.className = 'admin-menu-toggle';
        adminToggle.innerHTML = '<i class="fas fa-bars"></i>';
        adminToggle.setAttribute('aria-label', 'فتح القائمة');
        
        document.body.appendChild(adminToggle);
        
        adminToggle.addEventListener('click', function() {
            adminSidebar.classList.toggle('active');
        });
        
        // Close sidebar when clicking outside
        document.addEventListener('click', function(event) {
            if (adminSidebar.classList.contains('active') && 
                !adminSidebar.contains(event.target) && 
                !adminToggle.contains(event.target)) {
                adminSidebar.classList.remove('active');
            }
        });
        
        // Close sidebar when clicking a menu item
        adminSidebar.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    adminSidebar.classList.remove('active');
                }
            });
        });
    }
});

// ============================================
// Responsive Image Loading
// ============================================

function optimizeImages() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// ============================================
// Viewport Height Fix for Mobile
// ============================================

function setVH() {
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}

window.addEventListener('resize', setVH);
window.addEventListener('orientationchange', setVH);
setVH();

// ============================================
// Touch Gestures Support
// ============================================

let touchStartX = 0;
let touchEndX = 0;

function handleSwipe() {
    const navLinks = document.querySelector('.nav-links');
    
    if (touchEndX < touchStartX - 50 && navLinks && navLinks.classList.contains('active')) {
        // Swipe left - close menu
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
    }
}

document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
});

// ============================================
// Smooth Scroll Polyfill for older browsers
// ============================================

if (!('scrollBehavior' in document.documentElement.style)) {
    const smoothScroll = (target, duration = 800) => {
        const targetElement = document.querySelector(target);
        if (!targetElement) return;
        
        const targetPosition = targetElement.offsetTop;
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        let startTime = null;
        
        const animation = currentTime => {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const run = ease(timeElapsed, startPosition, distance, duration);
            window.scrollTo(0, run);
            if (timeElapsed < duration) requestAnimationFrame(animation);
        };
        
        const ease = (t, b, c, d) => {
            t /= d / 2;
            if (t < 1) return c / 2 * t * t + b;
            t--;
            return -c / 2 * (t * (t - 2) - 1) + b;
        };
        
        requestAnimationFrame(animation);
    };
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            smoothScroll(this.getAttribute('href'));
        });
    });
}
