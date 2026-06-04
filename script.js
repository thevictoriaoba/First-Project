document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const tasksCount = document.getElementById('tasks-count');
    const clearCompletedBtn = document.getElementById('clear-completed');

    // Local Storage Key
    const TODOS_STORAGE_KEY = 'premium_todos';

    // State
    let todos = JSON.parse(localStorage.getItem(TODOS_STORAGE_KEY)) || [];

    // Initial render
    renderTodos();

    // Event Listeners
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        
        if (text) {
            addTodo(text);
            todoInput.value = '';
        }
    });

    clearCompletedBtn.addEventListener('click', () => {
        const completedCount = todos.filter(t => t.completed).length;
        if (completedCount === 0) return;
        
        // Add exit animation class before removing from DOM/state
        const completedElements = todoList.querySelectorAll('.todo-item.completed');
        completedElements.forEach(el => {
            el.style.transform = 'scale(0.9)';
            el.style.opacity = '0';
        });

        setTimeout(() => {
            todos = todos.filter(todo => !todo.completed);
            saveAndRender();
        }, 300); // Wait for transition
    });

    // Functions
    function addTodo(text) {
        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        todos.unshift(newTodo); // Add to beginning
        saveAndRender();
    }

    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveAndRender();
    }

    function deleteTodo(id, element) {
        // Animate out
        element.style.transform = 'translateX(20px)';
        element.style.opacity = '0';
        
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveAndRender();
        }, 300);
    }

    function saveAndRender() {
        localStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todos));
        renderTodos();
    }

    function renderTodos() {
        // Clear list
        todoList.innerHTML = '';
        
        // Update stats
        const activeCount = todos.filter(t => !t.completed).length;
        tasksCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;

        // Render items
        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="checkbox" role="checkbox" aria-checked="${todo.completed}" tabindex="0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete task">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            `;

            // Event listeners for the new item
            const checkbox = li.querySelector('.checkbox');
            checkbox.addEventListener('click', () => toggleTodo(todo.id));
            checkbox.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleTodo(todo.id);
                }
            });

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTodo(todo.id, li);
            });

            todoList.appendChild(li);
        });
    }

    // Utility to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
