// Main Application Logic & Routing

class RescueBiteApp {
    constructor() {
        window.app = this;
        this.currentView = 'dashboard';

        // Cache DOM
        this.container = document.getElementById('view-container');
        this.navItems = document.querySelectorAll('.nav-item');
        this.toastContainer = document.getElementById('toast-container');
        this.sidebar = document.getElementById('sidebar');

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.subscribeToEvents();

        // Load correct user globally from DB
        this.loadUserSession();

        // Initial Render
        this.navigate('dashboard');

        // Load initial notifications State
        this.updateNotifications();

        // Populate AI Insights Panel
        this.populateAIInsights();
    }

    loadUserSession() {
        const user = db.getUser();
        if (user && user.name) {
            document.querySelector('.user-name').innerText = user.name + ' (' + user.type + ')';
            document.querySelector('.user-role').innerText = user.role === 'NGO' ? 'Rescue Center' : (user.role === 'Unknown' ? 'Not Logged In' : 'Food Donor');

            const initials = user.name.split(' ').map(n => n.charAt(0)).join('').substring(0, 2).toUpperCase();
            document.querySelector('.avatar').innerText = initials || 'U';

            const ptsDisplay = document.getElementById('nav-hope-points');
            if (ptsDisplay) {
                ptsDisplay.innerText = `${user.hopePoints.toLocaleString()} Hope Points`;
            }
        }
    }

    setupEventListeners() {
        // Navigation Options
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = e.currentTarget.getAttribute('data-view');
                this.navigate(view);

                // Close mobile sidebar if open
                if (window.innerWidth <= 768) {
                    this.sidebar.classList.remove('mobile-open');
                }
            });
        });

        // Mobile Toggle
        document.getElementById('mobile-toggle').addEventListener('click', () => {
            this.sidebar.classList.toggle('mobile-open');
        });

        // Notifications Toggle
        const notifBtn = document.getElementById('notification-bell');
        const notifDropdown = document.getElementById('notification-dropdown');
        notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notifDropdown.classList.toggle('hidden');
        });

        document.getElementById('clear-notifications').addEventListener('click', () => {
            db.markAllNotificationsRead();
            notifDropdown.classList.add('hidden');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!notifBtn.contains(e.target) && !notifDropdown.contains(e.target)) {
                notifDropdown.classList.add('hidden');
            }
        });

        // AI SidePanel
        const aiToggle = document.getElementById('ai-insight-toggle');
        const aiPanel = document.getElementById('ai-assistant-panel');
        aiToggle.addEventListener('click', () => {
            aiPanel.classList.toggle('active');
        });
        document.getElementById('close-ai-panel').addEventListener('click', () => {
            aiPanel.classList.remove('active');
        });

        // Auth Modal Handlers
        const authOverlay = document.getElementById('auth-overlay');
        const closeAuth = document.getElementById('close-auth');
        const registerForm = document.getElementById('register-form');
        const openAuthBtn = document.getElementById('open-register-modal');

        if (openAuthBtn && authOverlay) {
            openAuthBtn.addEventListener('click', () => {
                authOverlay.classList.remove('hidden');
            });
        }

        if (closeAuth && authOverlay) {
            closeAuth.addEventListener('click', () => {
                authOverlay.classList.add('hidden');
            });

            // Allow clicking outside the container to close
            authOverlay.addEventListener('click', (e) => {
                if (e.target === authOverlay) {
                    authOverlay.classList.add('hidden');
                }
            });
        }

        // Cert Modal Handlers
        const certOverlay = document.getElementById('cert-overlay');
        const closeCert = document.getElementById('close-cert');

        if (closeCert && certOverlay) {
            closeCert.addEventListener('click', () => {
                certOverlay.classList.add('hidden');
            });

            certOverlay.addEventListener('click', (e) => {
                if (e.target === certOverlay) {
                    certOverlay.classList.add('hidden');
                }
            });
        }

        const loginForm = document.getElementById('login-form');
        const swToLogin = document.getElementById('switch-to-login');
        const swToRegister = document.getElementById('switch-to-register');
        const authHeader = document.querySelector('.auth-header h2');
        const authSubtitle = document.querySelector('.auth-header p');

        // Define UI Updater based on User Session
        const activateUserSession = (userName, userRole) => {
            document.querySelector('.user-name').innerText = userName + ' (' + userRole + ')';
            document.querySelector('.user-role').innerText = userRole === 'NGO' ? 'Rescue Center' : 'Food Donor';

            const initials = userName.split(' ').map(n => n.charAt(0)).join('').substring(0, 2).toUpperCase();
            document.querySelector('.avatar').innerText = initials || 'U';
            // Optionally update DB
            db.data.user.name = userName;
            db.data.user.role = userRole;
            db.data.user.type = userRole;
            db.save();

            this.loadUserSession();
            authOverlay.classList.add('hidden');
        };

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                // Simulation of registration processing
                const formData = new FormData(registerForm);
                const userName = formData.get('name');
                const userRole = formData.get('userRole'); // Restaurant, NGO, Mess, Household

                activateUserSession(userName, userRole);
                registerForm.reset();
                this.showToast('Account Created!', `Welcome to RescueBite, ${userName}. Your registration is successful.`, 'success');
            });
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                // Simulation of login processing
                const formData = new FormData(loginForm);
                const email = formData.get('loginEmail');

                // Extract pretend name from email
                const fakeName = email.split('@')[0].replace(/[._]/g, ' ');
                // Capitalize
                const capitalize = s => s.replace(/\b\w/g, c => c.toUpperCase());

                activateUserSession(capitalize(fakeName), 'Restaurant');
                loginForm.reset();
                this.showToast('Logged In!', `Welcome back, ${capitalize(fakeName)}. Let's save some food!`, 'success');
            });
        }

        // Switch to Login
        if (swToLogin && loginForm && registerForm) {
            swToLogin.addEventListener('click', (e) => {
                e.preventDefault();
                registerForm.classList.add('hidden');
                loginForm.classList.remove('hidden');
                authHeader.innerText = 'Welcome Back';
                authSubtitle.innerText = 'Log in to continue managing food rescues.';
            });
        }

        // Switch to Register
        if (swToRegister && loginForm && registerForm) {
            swToRegister.addEventListener('click', (e) => {
                e.preventDefault();
                loginForm.classList.add('hidden');
                registerForm.classList.remove('hidden');
                authHeader.innerText = 'Create an Account';
                authSubtitle.innerText = 'Register to start donating or rescuing food.';
            });
        }

        // Hide/Unhide Password Toggle Handler
        const togglePasswordBtn = document.getElementById('toggle-password');
        const regPasswordInput = document.getElementById('reg-password');

        if (togglePasswordBtn && regPasswordInput) {
            togglePasswordBtn.addEventListener('click', () => {
                const type = regPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                regPasswordInput.setAttribute('type', type);

                // Change icon
                if (type === 'password') {
                    togglePasswordBtn.innerHTML = '<i class="fa-regular fa-eye"></i>';
                    togglePasswordBtn.style.color = "var(--text-muted)";
                } else {
                    togglePasswordBtn.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
                    togglePasswordBtn.style.color = "var(--primary-green)";
                }
            });
        }
    }

    subscribeToEvents() {
        window.addEventListener('notificationAdded', (e) => {
            this.showToast(e.detail.title, e.detail.message, e.detail.type);
            this.updateNotifications();
        });

        window.addEventListener('notificationsRead', () => {
            this.updateNotifications();
        });

        window.addEventListener('userDataUpdated', () => {
            // Update nav points counter
            const ptsDisplay = document.getElementById('nav-hope-points');
            const user = db.getUser();
            if (ptsDisplay) {
                ptsDisplay.innerText = `${user.hopePoints.toLocaleString()} Hope Points`;

                // Little animation
                ptsDisplay.parentElement.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    ptsDisplay.parentElement.style.transform = 'scale(1)';
                }, 300);
            }
        });
    }

    navigate(view) {
        if (!Views[view]) return;

        this.currentView = view;

        // Update Active Nav
        this.navItems.forEach(item => {
            if (item.getAttribute('data-view') === view) {
                item.classList.add('active');
                document.getElementById('page-title').innerText = item.querySelector('span').innerText;
            } else {
                item.classList.remove('active');
            }
        });

        // Inject HTML view
        this.container.innerHTML = Views[view]();

        // Attach View Specific Listeners
        this.attachViewEvents(view);
    }

    attachViewEvents(view) {
        if (view === 'donate') {
            const form = document.getElementById('donate-form');
            if (form) {
                const autoPickupBtn = document.getElementById('btn-recalc-time');
                const timeInput = document.getElementById('auto-pickup-time');
                const typeSelect = form.querySelector('[name="type"]');
                const qtyInput = form.querySelector('[name="quantity"]');

                // Auto predict time on button click
                autoPickupBtn.addEventListener('click', () => {
                    const t = typeSelect.value || 'Food';
                    const q = qtyInput.value ? parseInt(qtyInput.value) : 10;
                    timeInput.value = ai.suggestOptimalPickupTime(t, q);

                    // visual feedback
                    autoPickupBtn.innerHTML = '<i class="fa-solid fa-check"></i> Found';
                    setTimeout(() => autoPickupBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Predict', 2000);
                });

                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const formData = new FormData(form);

                    if (!timeInput.value) {
                        timeInput.value = ai.suggestOptimalPickupTime('Food', 1);
                    }

                    const newListing = {
                        type: formData.get('type'),
                        quantity: formData.get('quantity') + ' ' + formData.get('unit'),
                        expiryTime: new Date(Date.now() + parseInt(formData.get('expiry')) * 60 * 60 * 1000).toISOString(),
                        bestPickupTime: timeInput.value,
                        address: formData.get('address'),
                        phone: formData.get('phone')
                    };

                    db.addListing(newListing);

                    this.showToast('Success', 'Food listed successfully! AI is finding matching NGOs.', 'success');

                    setTimeout(() => {
                        this.navigate('dashboard');
                    }, 1000);
                });
            }
        }

        if (view === 'leaderboard') {
            const printBtn = document.getElementById('print-certificate');
            if (printBtn) {
                printBtn.addEventListener('click', () => {
                    const user = db.getUser();

                    // Display overlay
                    const overlay = document.getElementById('cert-overlay');
                    if (overlay) overlay.classList.remove('hidden');

                    // Populate Details dynamically
                    document.getElementById('cert-name').innerText = user.name || 'Facility Name';
                    document.getElementById('cert-role').innerText = user.role === 'NGO' ? 'Rescue Center' : 'Food Donor';

                    document.getElementById('cert-meals').innerText = user.stats.mealsSaved;
                    document.getElementById('cert-waste').innerText = user.stats.wastePrevented;
                    document.getElementById('cert-co2').innerText = user.stats.co2Reduced;

                    const dateDisplay = document.getElementById('cert-date');
                    const options = { year: 'numeric', month: 'long', day: 'numeric' };
                    dateDisplay.innerText = 'Dated: ' + new Date().toLocaleDateString(undefined, options);
                });
            }
        }
    }

    // Accept Rescue Action
    acceptRescue(listingId, ngoId) {
        console.log("Rescuing listing:", listingId, "for NGO:", ngoId);
        db.updateListingStatus(listingId, 'Completed', ngoId);  // Marking complete for demo purposes
        this.showToast('Rescue Initiated', `Food successfully routed to selected NGO. You earned Hope Points!`, 'match');

        // Reload view
        setTimeout(() => {
            if (this.currentView === 'rescue') {
                this.navigate('rescue');
            }
        }, 800);
    }

    showToast(title, message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = 'toast';

        let icon = '<i class="fa-solid fa-bell text-green"></i>';
        if (type === 'alert') icon = '<i class="fa-solid fa-triangle-exclamation text-orange"></i>';
        if (type === 'match') icon = '<i class="fa-solid fa-handshake-angle text-green"></i>';
        if (type === 'reward') icon = '<i class="fa-solid fa-star text-orange"></i>';
        if (type === 'success') icon = '<i class="fa-solid fa-circle-check text-green"></i>';

        toast.innerHTML = `
            <div>${icon}</div>
            <div class="toast-content">
                <h4>${title}</h4>
                <p>${message}</p>
            </div>
            <button class="close-btn" onclick="this.parentElement.classList.add('removing'); setTimeout(() => this.parentElement.remove(), 300);"><i class="fa-solid fa-xmark"></i></button>
        `;

        this.toastContainer.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            if (toast.parentElement) {
                toast.classList.add('removing');
                setTimeout(() => toast.remove(), 300);
            }
        }, 5000);
    }

    updateNotifications() {
        const notifs = db.getNotifications();
        const unreadCount = notifs.filter(n => !n.read).length;

        const badge = document.getElementById('notification-badge');
        if (unreadCount > 0) {
            badge.innerText = unreadCount;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }

        const list = document.getElementById('notification-list');
        if (notifs.length === 0) {
            list.innerHTML = '<div style="padding:16px; text-align:center; color:var(--text-muted); font-size:0.9rem;">No notifications.</div>';
            return;
        }

        list.innerHTML = notifs.map(n => `
            <div style="padding: 12px 16px; border-bottom: 1px solid var(--border-color); background-color: ${n.read ? 'transparent' : 'var(--accent-light)'};">
                <div style="font-weight:600; font-size: 0.9rem; margin-bottom: 4px;">${n.title}</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">${n.message}</div>
                <div style="font-size: 0.75rem; color: #a0aab2; margin-top: 6px;">${new Date(n.time).toLocaleTimeString()}</div>
            </div>
        `).join('');
    }

    populateAIInsights() {
        const container = document.getElementById('ai-insights-content');
        const user = db.getUser();
        const impacts = ai.calculateImpactSummary(user);

        container.innerHTML = `
            <div style="padding-bottom: 16px; border-bottom: 1px dashed var(--border-color);">
                <h4 style="margin-bottom: 12px; font-size: 0.9rem; text-transform:uppercase; color:var(--text-muted);">Real-time Impact</h4>
                <ul style="list-style:none; display:flex; flex-direction:column; gap:8px; font-size:0.9rem;">
                    ${impacts.map(i => `<li style="display:flex; gap:8px;"><i class="fa-solid fa-check text-green"></i> <span>${i}</span></li>`).join('')}
                </ul>
            </div>
            
            <div style="padding-top: 16px;">
                 <h4 style="margin-bottom: 12px; font-size: 0.9rem; text-transform:uppercase; color:var(--text-muted);">Predictive Actions</h4>
                 <div class="ai-insight-card">
                     <h4>Demand Warning</h4>
                     <p>Prepare for higher requests on ${ai.predictDemandTrends().predictedSpikeDay}.</p>
                 </div>
            </div>
        `;
    }
}

// Global Init styles & styles dropdown overrides
const extraStyles = document.createElement('style');
extraStyles.innerHTML = `
    .notification-dropdown {
        position: absolute;
        top: 60px;
        right: 32px;
        width: 320px;
        background: var(--bg-surface);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-lg);
        border: 1px solid var(--border-color);
        z-index: 100;
        overflow: hidden;
    }
    .dropdown-header {
        padding: 12px 16px;
        border-bottom: 1px solid var(--border-color);
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: var(--bg-surface-hover);
    }
    .dropdown-header h3 { font-size: 1rem; margin: 0; }
    .clear-all { background: none; color: var(--primary-green); font-size: 0.85rem; font-weight: 600; }
    .dropdown-body {
        max-height: 400px;
        overflow-y: auto;
    }
`;
document.head.appendChild(extraStyles);

// Let's go!
window.app = new RescueBiteApp();
