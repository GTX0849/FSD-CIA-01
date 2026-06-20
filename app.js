document.addEventListener('DOMContentLoaded', () => {

    // --------------------------------------------------------
    // 1. GLOBAL THEME SETTINGS & LOGOUT
    // --------------------------------------------------------
    const rootElement = document.documentElement;
    if (localStorage.getItem('theme') === 'dark') {
        rootElement.classList.add('dark-theme');
    }

    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            rootElement.classList.toggle('dark-theme');
            const isDark = rootElement.classList.contains('dark-theme');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            if (document.getElementById('timelineChart')) drawChart(); 
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            window.location.href = 'index.html'; 
        });
    }

    // --------------------------------------------------------
    // 2. PAGE: INDEX.HTML (Login Validation)
    // --------------------------------------------------------
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        const emailInput = document.getElementById('login-email');
        const passwordInput = document.getElementById('login-password');
        const emailError = document.getElementById('email-error');
        const passwordError = document.getElementById('password-error');
        const btnText = document.getElementById('btn-text');
        const btnSpinner = document.getElementById('btn-spinner');
        const loginBtn = document.getElementById('login-btn');

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        function validateForm() {
            let isValid = true;
            if (!emailPattern.test(emailInput.value.trim())) {
                emailInput.classList.add('error-state');
                emailError.classList.remove('hidden');
                isValid = false;
            } else {
                emailInput.classList.remove('error-state');
                emailError.classList.add('hidden');
            }

            if (passwordInput.value.length < 6) {
                passwordInput.classList.add('error-state');
                passwordError.classList.remove('hidden');
                isValid = false;
            } else {
                passwordInput.classList.remove('error-state');
                passwordError.classList.add('hidden');
            }
            return isValid;
        }

        [emailInput, passwordInput].forEach(input => {
            input.addEventListener('input', function() {
                this.classList.remove('error-state');
                if (this.id === 'login-email') emailError.classList.add('hidden');
                if (this.id === 'login-password') passwordError.classList.add('hidden');
            });
        });

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault(); 
            if (validateForm()) {
                loginBtn.disabled = true;
                btnText.classList.add('hidden');
                btnSpinner.classList.remove('hidden');

                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            }
        });
    }

    // --------------------------------------------------------
    // 3. PAGE: DASHBOARD.HTML (Advanced Canvas Chart)
    // --------------------------------------------------------
    const chartCanvas = document.getElementById('timelineChart');
    if (chartCanvas) {
        drawChart();
        window.addEventListener('resize', () => {
            clearTimeout(window.resizeTimer);
            window.resizeTimer = setTimeout(drawChart, 150);
        });
    }

    function drawChart() {
        const canvas = document.getElementById('timelineChart');
        if (!canvas) return;
        
        const rect = canvas.parentElement.getBoundingClientRect();
        if (rect.width < 50) return; 

        const width = rect.width; 
        const height = canvas.clientHeight;
        const ctx = canvas.getContext('2d');

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        canvas.width = width * window.devicePixelRatio;
        canvas.height = height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

        const isDark = rootElement.classList.contains('dark-theme');
        const textColor = isDark ? '#A0AEC0' : '#4A676E';
        const gridColor = isDark ? '#1E4450' : '#E1ECEE';
        const lineColor = '#FEA331'; 
        const pointColor = '#1192AF';

        ctx.clearRect(0, 0, width, height);

        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        const data = [4, 8, 5, 14, 9]; 
        const yAxisLabels = [15, 10, 5, 0];
        const maxDataVal = 15; 

        const paddingX = width < 400 ? 25 : 40; // Adjust padding on tiny screens
        const paddingY = 30; 
        const chartWidth = width - paddingX - (width < 400 ? 10 : 20); 
        const chartHeight = height - paddingY * 2;

        ctx.fillStyle = textColor;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        yAxisLabels.forEach((label, i) => {
            const y = paddingY + (i * (chartHeight / (yAxisLabels.length - 1)));
            ctx.fillText(label, paddingX - 10, y);

            ctx.strokeStyle = gridColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(paddingX, y);
            ctx.lineTo(paddingX + chartWidth, y);
            ctx.stroke();
        });

        const points = data.map((val, i) => ({
            x: paddingX + (i * (chartWidth / (labels.length - 1))),
            y: paddingY + chartHeight - ((val / maxDataVal) * chartHeight)
        }));

        ctx.beginPath();
        ctx.moveTo(points[0].x, paddingY + chartHeight); 
        ctx.lineTo(points[0].x, points[0].y);

        for (let i = 0; i < points.length - 1; i++) {
            let cp1x = points[i].x + (points[i+1].x - points[i].x) / 2;
            let cp1y = points[i].y;
            let cp2x = points[i].x + (points[i+1].x - points[i].x) / 2;
            let cp2y = points[i+1].y;
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, points[i+1].x, points[i+1].y);
        }
        
        ctx.lineTo(points[points.length - 1].x, paddingY + chartHeight);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, paddingY, 0, paddingY + chartHeight);
        gradient.addColorStop(0, isDark ? 'rgba(254, 163, 49, 0.25)' : 'rgba(254, 163, 49, 0.15)');
        gradient.addColorStop(1, 'rgba(254, 163, 49, 0.0)');

        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        
        for (let i = 0; i < points.length - 1; i++) {
            let cp1x = points[i].x + (points[i+1].x - points[i].x) / 2;
            let cp1y = points[i].y;
            let cp2x = points[i].x + (points[i+1].x - points[i].x) / 2;
            let cp2y = points[i+1].y;
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, points[i+1].x, points[i+1].y);
        }

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        points.forEach((p, i) => {
            ctx.fillText(labels[i], p.x, paddingY + chartHeight + 12);
        });

        points.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, width < 400 ? 4 : 5, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? '#112A32' : '#FFFFFF';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = pointColor;
            ctx.stroke();
        });
    }

    // --------------------------------------------------------
    // 4. PAGE: BOARD.HTML (Drag and Drop)
    // --------------------------------------------------------
    const taskForm = document.getElementById('task-form');
    if (taskForm) {
        let taskCounter = 1;
        
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault(); 
            const title = document.getElementById('task-title').value.trim();
            const priority = document.getElementById('task-priority').value;
            if (title.length < 3) return;

            const badgeColor = priority === 'High' ? 'text-orange bg-orange/10' : 'text-teal bg-teal/10';
            
            const newTask = document.createElement('article');
            newTask.className = 'task-card card p-4 rounded-xl border border-borderLight shadow-sm cursor-grab hover:border-teal transition-all fade-in';
            newTask.setAttribute('draggable', 'true');
            newTask.id = `task-${taskCounter++}`;
            
            newTask.innerHTML = `
                <span class="text-[10px] font-bold uppercase ${badgeColor} px-2 py-0.5 rounded">${priority}</span>
                <p class="font-semibold text-textDark mt-2">${title}</p>
            `;

            attachDragEvents(newTask);
            document.querySelector('[data-status="todo"] .drop-zone').appendChild(newTask);
            taskForm.reset();
        });

        const dropZones = document.querySelectorAll('.drop-zone');
        let draggedElement = null;

        function attachDragEvents(card) {
            card.addEventListener('dragstart', function(e) {
                draggedElement = this;
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', this.id);
                setTimeout(() => this.classList.add('dragging'), 0);
            });

            card.addEventListener('dragend', function() {
                draggedElement = null;
                this.classList.remove('dragging');
            });
        }

        document.querySelectorAll('.task-card').forEach(attachDragEvents);

        dropZones.forEach(zone => {
            zone.addEventListener('dragover', (e) => {
                e.preventDefault(); 
                zone.classList.add('drag-over');
            });

            zone.addEventListener('dragleave', () => {
                zone.classList.remove('drag-over');
            });

            zone.addEventListener('drop', (e) => {
                e.preventDefault();
                zone.classList.remove('drag-over');
                const id = e.dataTransfer.getData('text/plain');
                const card = document.getElementById(id);
                if (card && draggedElement === card) {
                    zone.appendChild(card);
                }
            });
        });
    }

    // --------------------------------------------------------
    // 5. GLOBAL: WEBSOCKET CHATBOT
    // --------------------------------------------------------
    const chatContainer = document.getElementById('chatbot-container');
    if (chatContainer) {
        chatContainer.innerHTML = `
            <div class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end pointer-events-none">
                <div id="chat-window" class="card border border-borderLight shadow-2xl rounded-2xl w-[calc(100vw-2rem)] sm:w-84 md:w-96 h-[60vh] sm:h-[450px] max-h-[600px] mb-4 flex-col overflow-hidden transition-all duration-300 origin-bottom-right scale-0 opacity-0 hidden pointer-events-auto">
                    <div class="bg-teal text-white p-4 flex justify-between items-center z-10 relative">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl shadow-sm">🤖</div>
                            <div>
                                <h3 class="font-bold text-sm tracking-wide">TaskBot</h3>
                                <div class="text-[10px] text-teal-100 flex items-center gap-1.5 mt-0.5">
                                    <span class="w-2 h-2 rounded-full bg-cyan animate-pulse"></span> Online
                                </div>
                            </div>
                        </div>
                        <button id="close-chat" class="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors focus:outline-none">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>
                    <div id="chat-messages" class="flex-1 p-4 overflow-y-auto flex flex-col gap-4 text-sm custom-scrollbar bg-bgMain/30">
                        <div class="flex gap-2 max-w-[85%] self-start">
                            <div class="w-7 h-7 rounded-full bg-teal text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-1 shadow-sm">TB</div>
                            <div class="bg-bgCard text-textDark p-3 rounded-2xl rounded-tl-sm border border-borderLight shadow-sm leading-relaxed">
                                Hello! I am connected via WebSockets. How can I assist you today?
                            </div>
                        </div>
                    </div>
                    <div class="p-3 bg-bgCard border-t border-borderLight z-10">
                        <form id="chat-form" class="flex gap-2 items-center">
                            <input type="text" id="chat-input" required autocomplete="off" class="flex-1 px-4 py-2.5 rounded-full border border-borderLight bg-bgMain focus:outline-none focus:border-teal focus:ring-2 focus:ring-teal/20 transition-all text-sm text-textDark placeholder-textMuted" placeholder="Type a message...">
                            <button type="submit" class="w-10 h-10 shrink-0 bg-teal text-white rounded-full hover:bg-tealDark transition-transform transform hover:scale-105 flex items-center justify-center shadow-md focus:outline-none">
                                <svg class="w-4 h-4 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                            </button>
                        </form>
                    </div>
                </div>
                <button id="toggle-chat" class="w-12 h-12 md:w-14 md:h-14 bg-teal text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl hover:-translate-y-1 transition-all pointer-events-auto border-2 border-transparent hover:border-teal-100 focus:outline-none group relative">
                    <svg class="w-5 h-5 md:w-6 md:h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
                    <span class="absolute top-0 right-0 w-3 h-3 md:w-3.5 md:h-3.5 bg-orange rounded-full border-2 border-white dark:border-bgCard"></span>
                </button>
            </div>
        `;

        const chatWindow = document.getElementById('chat-window');
        const toggleChatBtn = document.getElementById('toggle-chat');
        const closeChatBtn = document.getElementById('close-chat');
        const chatFormEl = document.getElementById('chat-form');
        const chatInput = document.getElementById('chat-input');
        const chatMessages = document.getElementById('chat-messages');
        let ws;

        toggleChatBtn.addEventListener('click', () => {
            chatWindow.classList.remove('hidden');
            setTimeout(() => chatWindow.classList.add('chat-open'), 10);
            initWebSocket();
            chatInput.focus();
        });

        closeChatBtn.addEventListener('click', () => {
            chatWindow.classList.remove('chat-open');
            setTimeout(() => chatWindow.classList.add('hidden'), 300);
        });

        function appendMessage(text, isUser = false) {
            const msgContainer = document.createElement('div');
            msgContainer.className = `flex gap-2 max-w-[85%] ${isUser ? 'self-end flex-row-reverse' : 'self-start'}`;
            
            const avatarHTML = isUser 
                ? `<div class="w-7 h-7 rounded-full bg-orange text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-1 shadow-sm">ME</div>`
                : `<div class="w-7 h-7 rounded-full bg-teal text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-1 shadow-sm">TB</div>`;

            const bubbleHTML = `
                <div class="p-3 rounded-2xl shadow-sm text-sm leading-relaxed ${
                    isUser 
                    ? 'bg-teal text-white rounded-tr-sm border border-tealDark' 
                    : 'bg-bgCard text-textDark rounded-tl-sm border border-borderLight'
                }">
                    ${text}
                </div>
            `;

            msgContainer.innerHTML = avatarHTML + bubbleHTML;
            chatMessages.appendChild(msgContainer);
            chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
        }

        function initWebSocket() {
            if (ws && ws.readyState === WebSocket.OPEN) return;
            ws = new WebSocket('wss://ws.postman-echo.com/raw');
            ws.onopen = () => console.log("TaskBot Connected");
            ws.onmessage = (event) => setTimeout(() => appendMessage(event.data), 600);
            ws.onerror = () => appendMessage("Connection error.", false);
        }

        chatFormEl.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            if (!text) return;
            appendMessage(text, true); 
            if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(text);
            } else {
                appendMessage("Disconnected.", false);
            }
            chatInput.value = '';
        });
    }

    // --------------------------------------------------------
    // 6. GLOBAL: DATE & TIME DISPLAY
    // --------------------------------------------------------
    function updateDateTime() {
        const timeDisplay = document.getElementById('datetime-display');
        if (timeDisplay) {
            const now = new Date();
            const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
            timeDisplay.textContent = now.toLocaleDateString('en-US', options);
        }
    }
    updateDateTime();
    setInterval(updateDateTime, 1000);

    // --------------------------------------------------------
    // 7. GLOBAL: MOBILE NAVIGATION DRAWER
    // --------------------------------------------------------
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const desktopSidebar = document.querySelector('aside.hidden.md\\:flex');

    if (mobileMenuBtn && desktopSidebar) {
        
        // Background Dark Overlay
        const drawerBg = document.createElement('div');
        drawerBg.className = 'fixed inset-0 bg-textDark/60 backdrop-blur-sm z-40 opacity-0 pointer-events-none transition-opacity duration-300 md:hidden';
        document.body.appendChild(drawerBg);

        // Slide-out Drawer Menu
        const drawer = document.createElement('aside');
        drawer.className = 'fixed inset-y-0 left-0 w-64 bg-bgCard border-r border-borderLight flex flex-col justify-between z-50 transform -translate-x-full transition-transform duration-300 ease-in-out md:hidden shadow-2xl overflow-y-auto';
        
        // Clone Desktop Sidebar Content
        drawer.innerHTML = desktopSidebar.innerHTML;
        document.body.appendChild(drawer);

        // Modify Cloned IDs to prevent conflict
        const mobileLogout = drawer.querySelector('#logout-btn');
        if (mobileLogout) mobileLogout.id = 'mobile-logout-btn';

        // Add Close Button 
        const logoDiv = drawer.querySelector('.p-6');
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>';
        closeBtn.className = 'absolute top-6 right-4 text-textMuted hover:text-orange transition focus:outline-none';
        logoDiv.appendChild(closeBtn);
        logoDiv.classList.add('relative');

        // Drawer Functions
        function openDrawer() {
            drawerBg.classList.remove('opacity-0', 'pointer-events-none');
            drawer.classList.remove('-translate-x-full');
        }

        function closeDrawer() {
            drawerBg.classList.add('opacity-0', 'pointer-events-none');
            drawer.classList.add('-translate-x-full');
        }

        // Attach Listeners
        mobileMenuBtn.addEventListener('click', openDrawer);
        drawerBg.addEventListener('click', closeDrawer);
        closeBtn.addEventListener('click', closeDrawer);
        
        if (mobileLogout) {
            mobileLogout.addEventListener('click', () => { window.location.href = 'index.html'; });
        }
    }
});