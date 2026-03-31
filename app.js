/**
 * LEGO Vault: Laraib Edition - UI Controller
 * Manages view switching, rendering, and event logic.
 */

class App {
    constructor() {
        this.data = Storage.load();
        this.currentView = 'dashboard';
        this.theme = this.data.settings.theme || 'dark';
        this.init();
    }

    init() {
        this.applyTheme();
        this.registerNav();
        this.registerSettings();
        this.registerThemeToggle();
        this.registerMobileMenu();
        this.render(); // Ensure dashboard loads immediately
        this.updateConnectionStatus();

        // Listen for data changes
        window.addEventListener('storage-update', () => {
            this.data = Storage.load();
            this.render();
        });
    }

    registerThemeToggle() {
        const btn = document.getElementById('theme-toggle');
        btn.addEventListener('click', () => {
            this.theme = this.theme === 'dark' ? 'light' : 'dark';
            this.data.settings.theme = this.theme;
            Storage.save(this.data);
            this.applyTheme();
        });
    }

    applyTheme() {
        document.body.setAttribute('data-theme', this.theme);
        const btn = document.getElementById('theme-toggle');
        btn.innerText = this.theme === 'dark' ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode';
    }

    registerMobileMenu() {
        const toggle = document.getElementById('menu-toggle');
        const close = document.getElementById('close-sidebar');
        const overlay = document.getElementById('mobile-overlay');
        const sidebar = document.getElementById('sidebar');

        if (toggle) toggle.onclick = () => this.toggleSidebar(true);
        if (close) close.onclick = () => this.toggleSidebar(false);
        if (overlay) overlay.onclick = () => this.toggleSidebar(false);
    }

    toggleSidebar(open) {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('mobile-overlay');
        if (open) {
            sidebar.classList.add('open');
            overlay.classList.remove('hidden');
        } else {
            sidebar.classList.remove('open');
            overlay.classList.add('hidden');
        }
    }

    registerNav() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = btn.dataset.view;
                this.navigate(view);
                this.toggleSidebar(false); // Close sidebar on mobile after selection
            });
        });
    }

    navigate(view) {
        this.currentView = view;
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        this.render();
    }

    registerSettings() {
        document.getElementById('settings-trigger').addEventListener('click', () => {
            this.showModal('Settings', `
                <div class="settings-panel">
                    <p>Configure your <strong>LEGO Vault</strong> experience.</p>
                    <div class="form-group">
                        <label>Groq API Key</label>
                        <input type="password" id="groq-key-input" value="${this.data.settings.groqKey || ''}" placeholder="gsk_...">
                        <small>Saved to LocalStorage. We never see this.</small>
                    </div>
                    <div class="settings-actions">
                        <button class="nav-btn active" id="save-settings">Save Config</button>
                        <button class="secondary-btn" id="reset-vault" style="color: var(--priority-red); border-color: var(--priority-red);">Reset to Defaults</button>
                        <button class="secondary-btn" id="export-json">Export JSON</button>
                        <button class="secondary-btn" id="export-csv">Export CSV</button>
                    </div>
                </div>
            `);

            document.getElementById('save-settings').addEventListener('click', () => {
                this.data.settings.groqKey = document.getElementById('groq-key-input').value;
                Storage.save(this.data);
                this.updateConnectionStatus();
                this.closeModal();
            });

            document.getElementById('reset-vault').addEventListener('click', () => {
                if(confirm("This will wipe your current vault and load Laraib's signature collection. Proceed?")) {
                    localStorage.removeItem('lego_vault_data');
                    window.location.reload();
                }
            });

            document.getElementById('export-json').addEventListener('click', () => Storage.exportJSON());
            document.getElementById('export-csv').addEventListener('click', () => Storage.exportCSV());
        });
    }

    updateConnectionStatus() {
        const dot = document.getElementById('api-status-dot');
        const text = document.getElementById('api-status-text');
        if (this.data.settings.groqKey) {
            dot.classList.add('online');
            text.innerText = "Cloud Ready";
        } else {
            dot.classList.remove('online');
            text.innerText = "Cloud Offline";
        }
    }

    // --------------------------------------------------------------------------
    // MODAL HELPERS
    // --------------------------------------------------------------------------
    showModal(title, content) {
        const modal = document.getElementById('modal-container');
        const body = document.getElementById('modal-body');
        body.innerHTML = `<h3>${title}</h3><div class="modal-inner">${content}</div>`;
        modal.classList.remove('hidden');

        modal.querySelector('.close-modal').onclick = () => this.closeModal();
    }

    closeModal() {
        document.getElementById('modal-container').classList.add('hidden');
    }

    // --------------------------------------------------------------------------
    // VIEW RENDERING
    // --------------------------------------------------------------------------
    render() {
        const viewContent = document.getElementById('view-content');
        const viewTitle = document.getElementById('current-view-title');
        const actionArea = document.getElementById('view-actions');

        viewContent.innerHTML = ''; // Clear
        actionArea.innerHTML = '';

        switch (this.currentView) {
            case 'dashboard':
                this.renderDashboard(viewContent, viewTitle, actionArea);
                break;
            case 'collection':
                this.renderCollection(viewContent, viewTitle, actionArea);
                break;
            case 'wishlist':
                this.renderWishlist(viewContent, viewTitle, actionArea);
                break;
            case 'ai':
                this.renderAI(viewContent, viewTitle, actionArea);
                break;
        }
    }

    renderDashboard(container, title) {
        title.innerText = "Laraib's Vault Overview";
        container.innerHTML = `
            <div class="dashboard-stats">
                <div class="stat-card glass">
                    <span class="label">Owned Assets</span>
                    <span class="value">${this.data.collection.length} Bricks</span>
                </div>
                <div class="stat-card glass">
                    <span class="label">Priority Dreams</span>
                    <span class="value">${this.data.wishlist.filter(w => w.priority === 'High').length} Sets</span>
                </div>
                <div class="stat-card glass">
                    <span class="label">Vault Value</span>
                    <span class="value">AED ${this.data.wishlist.reduce((acc, w) => acc + (parseFloat(w.price) || 0), 0).toFixed(2)}</span>
                </div>
            </div>
            
            <div class="recent-activity">
                <h3 style="margin-bottom: 2rem; font-family: 'Space Grotesk', sans-serif;">Latest Acquisitions</h3>
                <div class="grid-container">
                    <div class="lego-card add-card-btn" id="dash-add-set-card">
                        <span class="plus-icon">+</span>
                        <span class="label">Quick Manifest</span>
                    </div>
                    ${this.data.collection.slice(-3).reverse().map(item => `
                        <div class="lego-card">
                            <div class="card-image">
                                <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&q=80&w=800'}" alt="${item.name}">
                            </div>
                            <div class="card-body">
                                <div class="card-header">
                                    <span class="badge badge-lavender">${item.theme}</span>
                                </div>
                                <h3 style="margin-top: 1rem;">${item.name}</h3>
                                <p class="meta" style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.5rem;">${item.status}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        document.getElementById('dash-add-set-card').onclick = () => this.showAddModal('collection');
    }

    renderCollection(container, title) {
        title.innerText = "My Collection";
        
        container.innerHTML = `
            <div class="grid-container">
                <div class="lego-card add-card-btn" id="add-set-card">
                    <span class="plus-icon">+</span>
                    <span class="label">Manifest New Set</span>
                </div>
                ${this.data.collection.map(item => `
                    <div class="lego-card">
                        <div class="card-image">
                            <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&q=80&w=800'}" alt="${item.name}">
                        </div>
                        <div class="card-body">
                            <div class="card-header">
                                <span class="badge ${item.status === 'Built' ? 'badge-emerald' : 'badge-lavender'}">${item.status}</span>
                                <div class="rating">${'★'.repeat(item.rating)}${'☆'.repeat(5-item.rating)}</div>
                            </div>
                            <h3>${item.name}</h3>
                            <p class="theme-label">${item.theme}</p>
                            <button class="delete-btn" onclick="app.deleteItem('collection', ${item.id})">Yeet from Vault</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        document.getElementById('add-set-card').onclick = () => this.showAddModal('collection');
    }

    renderWishlist(container, title) {
        title.innerText = "The Wishlist";

        container.innerHTML = `
            <div class="grid-container">
                <div class="lego-card add-card-btn" id="add-wish-card">
                    <span class="plus-icon">✨</span>
                    <span class="label">Dreaming of...</span>
                </div>
                ${this.data.wishlist.map(item => `
                    <div class="lego-card wishlist-card">
                        <div class="card-image">
                            <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800'}" alt="${item.name}">
                        </div>
                        <div class="card-body">
                            <div class="card-header">
                                <span class="badge ${item.priority === 'High' ? 'badge-red' : 'badge-blue'}">${item.priority} Priority</span>
                                <span class="price">AED ${item.price}</span>
                            </div>
                            <h3>${item.name}</h3>
                            <p class="reason">"${item.reason}"</p>
                            <button class="delete-btn" onclick="app.deleteItem('wishlist', ${item.id})">Purge Dream</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        document.getElementById('add-wish-card').onclick = () => this.showAddModal('wishlist');
    }

    renderAI(container, title) {
        title.innerText = "AI Analyst";
        container.innerHTML = `
            <div class="ai-panel glass">
                <div class="ai-chat-output" id="ai-output">
                    <p class="ai-intro">Welcome to the <strong>Laraib Edition</strong> AI Assistant. How can I optimize your collection today?</p>
                </div>
                <div class="ai-input-group">
                    <div class="suggestion-chips">
                        <button class="chip" onclick="app.askAI('recommend')">Recommend Next Set</button>
                        <button class="chip" onclick="app.askAI('justify')">Justify a purchase</button>
                    </div>
                    <input type="text" id="ai-prompt" placeholder="Ask anything about your LEGO future...">
                    <button id="send-ai" class="nav-btn active">Execute</button>
                </div>
            </div>
        `;

        document.getElementById('send-ai').onclick = () => {
            const prompt = document.getElementById('ai-prompt').value;
            this.askAI('custom', prompt);
        };
    }

    // --------------------------------------------------------------------------
    // ACTION HANDLERS
    // --------------------------------------------------------------------------
    showAddModal(type) {
        const isCollection = type === 'collection';
        this.showModal(`Add to ${type}`, `
            <form id="add-form">
                <div class="form-group">
                    <label>Set Name</label>
                    <input type="text" id="add-name" required>
                </div>
                <div class="form-group">
                    <label>Image URL (Optional)</label>
                    <input type="text" id="add-image" placeholder="https://...">
                </div>
                ${isCollection ? `
                    <div class="form-row">
                        <div class="form-group">
                            <label>Theme</label>
                            <input type="text" id="add-theme" placeholder="Technic, City, etc.">
                        </div>
                        <div class="form-group">
                            <label>Rating (1-5)</label>
                            <input type="number" id="add-rating" min="1" max="5" value="5">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Status</label>
                        <select id="add-status">
                            <option>Built</option>
                            <option>Boxed</option>
                            <option>Displaying</option>
                        </select>
                    </div>
                ` : `
                    <div class="form-row">
                        <div class="form-group">
                            <label>Priority</label>
                            <select id="add-priority">
                                <option>High</option>
                                <option>Medium</option>
                                <option>Low</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Price ($)</label>
                            <input type="number" id="add-price" step="0.01">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Reason</label>
                        <textarea id="add-reason" rows="2"></textarea>
                    </div>
                `}
                <button type="submit" class="nav-btn active" style="width:100%">Commit to Database</button>
            </form>
        `);

        document.getElementById('add-form').onsubmit = (e) => {
            e.preventDefault();
            const newItem = {
                id: Date.now(),
                name: document.getElementById('add-name').value,
                imageUrl: document.getElementById('add-image').value,
                dateAdded: Date.now()
            };

            if (isCollection) {
                newItem.theme = document.getElementById('add-theme').value;
                newItem.rating = parseInt(document.getElementById('add-rating').value);
                newItem.status = document.getElementById('add-status').value;
                this.data.collection.push(newItem);
            } else {
                newItem.priority = document.getElementById('add-priority').value;
                newItem.price = document.getElementById('add-price').value;
                newItem.reason = document.getElementById('add-reason').value;
                this.data.wishlist.push(newItem);
            }

            Storage.save(this.data);
            this.render();
            this.closeModal();
        };
    }

    deleteItem(type, id) {
        if (!confirm('Are you sure you want to remove this piece from your history?')) return;
        this.data[type] = this.data[type].filter(item => item.id !== id);
        Storage.save(this.data);
        this.render();
    }

    async askAI(mode, query) {
        if (!this.data.settings.groqKey) {
            alert("No API key detected. Please visit Settings to connect your vault to the cloud.");
            return;
        }

        const out = document.getElementById('ai-output');
        out.innerHTML += `<div class="msg user-bubble">${query || mode}</div>`;
        
        const loader = document.createElement('div');
        loader.className = 'msg ai-bubble loading';
        loader.innerText = 'Calculating probability...';
        out.appendChild(loader);
        
        try {
            const response = await AI.query(query || mode, this.data);
            loader.classList.remove('loading');
            loader.innerText = response;
        } catch (e) {
            loader.classList.remove('loading');
            loader.innerText = `⛔ Error: ${e.message}`;
        }
        
        out.scrollTop = out.scrollHeight;
    }
}

// Global Singleton
const app = new App();
window.app = app;
