// Gerenciador de Tarefas - JavaScript Principal
// MVP para trabalho de pós-graduação

class TaskManager {
    constructor() {
        this.apiBaseUrl = '/';
        this.currentSection = 'tasks';
        this.tasks = [];
        this.categories = [];
        this.currentFilters = {
            status: '',
            priority: '',
            category_id: ''
        };
        
        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.loadCategories();
        await this.loadTasks();
        this.showSection('tasks');
    }

    setupEventListeners() {
        // Navegação
        document.getElementById('nav-tasks').addEventListener('click', (e) => {
            e.preventDefault();
            this.showSection('tasks');
        });

        document.getElementById('nav-categories').addEventListener('click', (e) => {
            e.preventDefault();
            this.showSection('categories');
        });

        // Filtros
        document.getElementById('filter-status').addEventListener('change', (e) => {
            this.currentFilters.status = e.target.value;
            this.applyFilters();
        });

        document.getElementById('filter-priority').addEventListener('change', (e) => {
            this.currentFilters.priority = e.target.value;
            this.applyFilters();
        });

        document.getElementById('filter-category').addEventListener('change', (e) => {
            this.currentFilters.category_id = e.target.value;
            this.applyFilters();
        });

        document.getElementById('clear-filters').addEventListener('click', () => {
            this.clearFilters();
        });

        // Modais de tarefa
        document.getElementById('add-task-btn').addEventListener('click', () => {
            this.openTaskModal();
        });

        document.getElementById('save-task-btn').addEventListener('click', () => {
            this.saveTask();
        });

        // Modais de categoria
        document.getElementById('add-category-btn').addEventListener('click', () => {
            this.openCategoryModal();
        });

        document.getElementById('save-category-btn').addEventListener('click', () => {
            this.saveCategory();
        });

        // Modal de confirmação
        document.getElementById('confirm-action-btn').addEventListener('click', () => {
            if (this.pendingAction) {
                this.pendingAction();
                this.pendingAction = null;
            }
            bootstrap.Modal.getInstance(document.getElementById('confirmModal')).hide();
        });
    }

    showSection(section) {
        // Atualizar navegação
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.getElementById(`nav-${section}`).classList.add('active');

        // Mostrar seção
        document.getElementById('tasks-section').classList.toggle('d-none', section !== 'tasks');
        document.getElementById('categories-section').classList.toggle('d-none', section !== 'categories');

        this.currentSection = section;

        if (section === 'categories') {
            this.renderCategories();
        }
    }

    showLoading() {
        document.getElementById('loading-spinner').classList.remove('d-none');
    }

    hideLoading() {
        document.getElementById('loading-spinner').classList.add('d-none');
    }

    showAlert(message, type = 'info') {
        const alertContainer = document.getElementById('alert-container');
        const alertId = 'alert-' + Date.now();
        
        const alertHtml = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert" id="${alertId}">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        alertContainer.insertAdjacentHTML('beforeend', alertHtml);
        
        // Auto-remover após 5 segundos
        setTimeout(() => {
            const alert = document.getElementById(alertId);
            if (alert) {
                bootstrap.Alert.getOrCreateInstance(alert).close();
            }
        }, 5000);
    }

    async apiRequest(endpoint, options = {}) {
        try {
            const response = await fetch(this.apiBaseUrl + endpoint, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Erro ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro na API:', error);
            throw error;
        }
    }

    // === GERENCIAMENTO DE TAREFAS ===

    async loadTasks() {
        try {
            this.showLoading();
            const tasks = await this.apiRequest('tasks/');
            this.tasks = tasks;
            this.renderTasks();
            this.updateStats();
        } catch (error) {
            this.showAlert('Erro ao carregar tarefas: ' + error.message, 'danger');
        } finally {
            this.hideLoading();
        }
    }

    renderTasks() {
        const container = document.getElementById('tasks-container');
        const emptyState = document.getElementById('empty-state');
        
        let filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');
        
        const tasksHtml = filteredTasks.map(task => this.createTaskCard(task)).join('');
        container.innerHTML = tasksHtml;

        // Adicionar event listeners para os botões das tarefas
        this.setupTaskEventListeners();
    }

    createTaskCard(task) {
        const priorityClass = `priority-${task.priority}`;
        const statusClass = `status-${task.status}`;
        const isOverdue = this.isTaskOverdue(task);
        const overdueClass = isOverdue ? 'task-overdue' : '';
        
        const categoryBadge = task.category ? 
            `<span class="badge" style="background-color: ${task.category.color}; color: white;">
                ${task.category.name}
            </span>` : '';

        const dueDateHtml = task.due_date ? 
            `<small class="due-date ${isOverdue ? 'overdue' : ''}">
                <i class="bi bi-calendar"></i> ${this.formatDate(task.due_date)}
            </small>` : '';

        return `
            <div class="col-md-6 col-lg-4">
                <div class="card task-card ${priorityClass} ${statusClass} ${overdueClass} fade-in">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="card-title task-title mb-0">${this.escapeHtml(task.title)}</h6>
                            <div class="dropdown">
                                <button class="btn btn-sm btn-outline-secondary" type="button" data-bs-toggle="dropdown">
                                    <i class="bi bi-three-dots-vertical"></i>
                                </button>
                                <ul class="dropdown-menu">
                                    <li><a class="dropdown-item" href="#" onclick="taskManager.editTask(${task.id})">
                                        <i class="bi bi-pencil me-1"></i> Editar
                                    </a></li>
                                    <li><a class="dropdown-item" href="#" onclick="taskManager.toggleTaskStatus(${task.id})">
                                        <i class="bi bi-check-circle me-1"></i> 
                                        ${task.status === 'pendente' ? 'Marcar como Concluída' : 'Marcar como Pendente'}
                                    </a></li>
                                    <li><hr class="dropdown-divider"></li>
                                    <li><a class="dropdown-item text-danger" href="#" onclick="taskManager.deleteTask(${task.id})">
                                        <i class="bi bi-trash me-1"></i> Excluir
                                    </a></li>
                                </ul>
                            </div>
                        </div>
                        
                        ${task.description ? `<p class="card-text text-muted small text-truncate-2">${this.escapeHtml(task.description)}</p>` : ''}
                        
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <span class="priority-badge priority-${task.priority}">${this.getPriorityLabel(task.priority)}</span>
                                <span class="status-badge status-${task.status} ms-1">${this.getStatusLabel(task.status)}</span>
                            </div>
                        </div>
                        
                        <div class="mt-2">
                            ${categoryBadge}
                            ${dueDateHtml}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    setupTaskEventListeners() {
        // Os event listeners são configurados inline no HTML para simplicidade
        // Em uma aplicação maior, seria melhor usar delegação de eventos
    }

    getFilteredTasks() {
        return this.tasks.filter(task => {
            if (this.currentFilters.status && task.status !== this.currentFilters.status) {
                return false;
            }
            if (this.currentFilters.priority && task.priority !== this.currentFilters.priority) {
                return false;
            }
            if (this.currentFilters.category_id && task.category_id != this.currentFilters.category_id) {
                return false;
            }
            return true;
        });
    }

    applyFilters() {
        this.renderTasks();
        this.updateStats();
    }

    clearFilters() {
        this.currentFilters = { status: '', priority: '', category_id: '' };
        document.getElementById('filter-status').value = '';
        document.getElementById('filter-priority').value = '';
        document.getElementById('filter-category').value = '';
        this.applyFilters();
    }

    updateStats() {
        const filteredTasks = this.getFilteredTasks();
        const total = filteredTasks.length;
        const pending = filteredTasks.filter(t => t.status === 'pendente').length;
        const completed = filteredTasks.filter(t => t.status === 'concluida').length;
        const overdue = filteredTasks.filter(t => this.isTaskOverdue(t)).length;

        document.getElementById('stats-total').textContent = total;
        document.getElementById('stats-pending').textContent = pending;
        document.getElementById('stats-completed').textContent = completed;
        document.getElementById('stats-overdue').textContent = overdue;
    }

    openTaskModal(task = null) {
        const modal = document.getElementById('taskModal');
        const title = document.getElementById('taskModalTitle');
        const form = document.getElementById('taskForm');
        
        form.reset();
        
        if (task) {
            title.textContent = 'Editar Tarefa';
            document.getElementById('task-id').value = task.id;
            document.getElementById('task-title').value = task.title;
            document.getElementById('task-description').value = task.description || '';
            document.getElementById('task-priority').value = task.priority;
            document.getElementById('task-status').value = task.status;
            document.getElementById('task-category').value = task.category_id || '';
            
            if (task.due_date) {
                const date = new Date(task.due_date);
                document.getElementById('task-due-date').value = this.formatDateTimeLocal(date);
            }
        } else {
            title.textContent = 'Nova Tarefa';
            document.getElementById('task-id').value = '';
        }

        this.populateTaskCategorySelect();
        new bootstrap.Modal(modal).show();
    }

    populateTaskCategorySelect() {
        const select = document.getElementById('task-category');
        const filterSelect = document.getElementById('filter-category');
        
        // Limpar opções existentes (exceto a primeira)
        select.innerHTML = '<option value="">Sem categoria</option>';
        filterSelect.innerHTML = '<option value="">Todas as Categorias</option>';
        
        this.categories.forEach(category => {
            const option = new Option(category.name, category.id);
            const filterOption = new Option(category.name, category.id);
            select.appendChild(option);
            filterSelect.appendChild(filterOption);
        });
    }

    async saveTask() {
        try {
            const form = document.getElementById('taskForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const taskId = document.getElementById('task-id').value;
            const taskData = {
                title: document.getElementById('task-title').value,
                description: document.getElementById('task-description').value,
                priority: document.getElementById('task-priority').value,
                status: document.getElementById('task-status').value,
                category_id: document.getElementById('task-category').value || null,
                due_date: document.getElementById('task-due-date').value || null
            };

            this.showLoading();

            if (taskId) {
                // Atualizar tarefa existente
                await this.apiRequest(`tasks/${taskId}`, {
                    method: 'PUT',
                    body: JSON.stringify(taskData)
                });
                this.showAlert('Tarefa atualizada com sucesso!', 'success');
            } else {
                // Criar nova tarefa
                await this.apiRequest('tasks/', {
                    method: 'POST',
                    body: JSON.stringify(taskData)
                });
                this.showAlert('Tarefa criada com sucesso!', 'success');
            }

            bootstrap.Modal.getInstance(document.getElementById('taskModal')).hide();
            await this.loadTasks();

        } catch (error) {
            this.showAlert('Erro ao salvar tarefa: ' + error.message, 'danger');
        } finally {
            this.hideLoading();
        }
    }

    async editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            this.openTaskModal(task);
        }
    }

    async toggleTaskStatus(taskId) {
        try {
            this.showLoading();
            await this.apiRequest(`tasks/${taskId}/toggle-status`, {
                method: 'PATCH'
            });
            await this.loadTasks();
            this.showAlert('Status da tarefa atualizado!', 'success');
        } catch (error) {
            this.showAlert('Erro ao atualizar status: ' + error.message, 'danger');
        } finally {
            this.hideLoading();
        }
    }

    deleteTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        this.showConfirmModal(
            `Tem certeza que deseja excluir a tarefa "${task.title}"?`,
            async () => {
                try {
                    this.showLoading();
                    await this.apiRequest(`tasks/${taskId}`, {
                        method: 'DELETE'
                    });
                    await this.loadTasks();
                    this.showAlert('Tarefa excluída com sucesso!', 'success');
                } catch (error) {
                    this.showAlert('Erro ao excluir tarefa: ' + error.message, 'danger');
                } finally {
                    this.hideLoading();
                }
            }
        );
    }

    // === GERENCIAMENTO DE CATEGORIAS ===

    async loadCategories() {
        try {
            const categories = await this.apiRequest('categories/');
            this.categories = categories;
            this.populateTaskCategorySelect();
        } catch (error) {
            this.showAlert('Erro ao carregar categorias: ' + error.message, 'danger');
        }
    }

    renderCategories() {
        const container = document.getElementById('categories-container');
        
        if (this.categories.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="bi bi-tags display-1 text-muted"></i>
                    <h4 class="text-muted mt-3">Nenhuma categoria encontrada</h4>
                    <p class="text-muted">Comece criando sua primeira categoria!</p>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#categoryModal">
                        <i class="bi bi-plus-lg me-1"></i>
                        Criar Primeira Categoria
                    </button>
                </div>
            `;
            return;
        }

        const categoriesHtml = this.categories.map(category => this.createCategoryCard(category)).join('');
        container.innerHTML = categoriesHtml;
    }

    createCategoryCard(category) {
        return `
            <div class="col-md-6 col-lg-4">
                <div class="card category-card fade-in" style="border-top: 4px solid ${category.color}">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="card-title mb-0">
                                <span class="category-color" style="background-color: ${category.color}"></span>
                                ${this.escapeHtml(category.name)}
                            </h6>
                            <div class="dropdown">
                                <button class="btn btn-sm btn-outline-secondary" type="button" data-bs-toggle="dropdown">
                                    <i class="bi bi-three-dots-vertical"></i>
                                </button>
                                <ul class="dropdown-menu">
                                    <li><a class="dropdown-item" href="#" onclick="taskManager.editCategory(${category.id})">
                                        <i class="bi bi-pencil me-1"></i> Editar
                                    </a></li>
                                    <li><hr class="dropdown-divider"></li>
                                    <li><a class="dropdown-item text-danger" href="#" onclick="taskManager.deleteCategory(${category.id})">
                                        <i class="bi bi-trash me-1"></i> Excluir
                                    </a></li>
                                </ul>
                            </div>
                        </div>
                        
                        ${category.description ? `<p class="card-text text-muted small">${this.escapeHtml(category.description)}</p>` : ''}
                        
                        <div class="mt-2">
                            <small class="text-muted">
                                <i class="bi bi-list-task me-1"></i>
                                ${category.task_count} tarefa${category.task_count !== 1 ? 's' : ''}
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    openCategoryModal(category = null) {
        const modal = document.getElementById('categoryModal');
        const title = document.getElementById('categoryModalTitle');
        const form = document.getElementById('categoryForm');
        
        form.reset();
        
        if (category) {
            title.textContent = 'Editar Categoria';
            document.getElementById('category-id').value = category.id;
            document.getElementById('category-name').value = category.name;
            document.getElementById('category-description').value = category.description || '';
            document.getElementById('category-color').value = category.color;
        } else {
            title.textContent = 'Nova Categoria';
            document.getElementById('category-id').value = '';
            document.getElementById('category-color').value = '#007bff';
        }

        new bootstrap.Modal(modal).show();
    }

    async saveCategory() {
        try {
            const form = document.getElementById('categoryForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const categoryId = document.getElementById('category-id').value;
            const categoryData = {
                name: document.getElementById('category-name').value,
                description: document.getElementById('category-description').value,
                color: document.getElementById('category-color').value
            };

            this.showLoading();

            if (categoryId) {
                // Atualizar categoria existente
                await this.apiRequest(`categories/${categoryId}`, {
                    method: 'PUT',
                    body: JSON.stringify(categoryData)
                });
                this.showAlert('Categoria atualizada com sucesso!', 'success');
            } else {
                // Criar nova categoria
                await this.apiRequest('categories/', {
                    method: 'POST',
                    body: JSON.stringify(categoryData)
                });
                this.showAlert('Categoria criada com sucesso!', 'success');
            }

            bootstrap.Modal.getInstance(document.getElementById('categoryModal')).hide();
            await this.loadCategories();
            if (this.currentSection === 'categories') {
                this.renderCategories();
            }

        } catch (error) {
            this.showAlert('Erro ao salvar categoria: ' + error.message, 'danger');
        } finally {
            this.hideLoading();
        }
    }

    async editCategory(categoryId) {
        const category = this.categories.find(c => c.id === categoryId);
        if (category) {
            this.openCategoryModal(category);
        }
    }

    deleteCategory(categoryId) {
        const category = this.categories.find(c => c.id === categoryId);
        if (!category) return;

        this.showConfirmModal(
            `Tem certeza que deseja excluir a categoria "${category.name}"? Todas as tarefas desta categoria ficarão sem categoria.`,
            async () => {
                try {
                    this.showLoading();
                    await this.apiRequest(`categories/${categoryId}`, {
                        method: 'DELETE'
                    });
                    await this.loadCategories();
                    await this.loadTasks(); // Recarregar tarefas para atualizar as que perderam categoria
                    this.renderCategories();
                    this.showAlert('Categoria excluída com sucesso!', 'success');
                } catch (error) {
                    this.showAlert('Erro ao excluir categoria: ' + error.message, 'danger');
                } finally {
                    this.hideLoading();
                }
            }
        );
    }

    // === UTILITÁRIOS ===

    showConfirmModal(message, action) {
        document.getElementById('confirm-message').textContent = message;
        this.pendingAction = action;
        new bootstrap.Modal(document.getElementById('confirmModal')).show();
    }

    isTaskOverdue(task) {
        if (!task.due_date || task.status === 'concluida') {
            return false;
        }
        return new Date(task.due_date) < new Date();
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    formatDateTimeLocal(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    getPriorityLabel(priority) {
        const labels = {
            'alta': 'Alta',
            'media': 'Média',
            'baixa': 'Baixa'
        };
        return labels[priority] || priority;
    }

    getStatusLabel(status) {
        const labels = {
            'pendente': 'Pendente',
            'concluida': 'Concluída'
        };
        return labels[status] || status;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.taskManager = new TaskManager();
});

