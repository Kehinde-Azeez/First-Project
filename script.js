document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all'; // all, active, completed

    // Initialize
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

    clearCompletedBtn.addEventListener('click', clearCompleted);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Functions
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function addTodo(text) {
        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        todos.unshift(newTodo);
        saveTodos();
        renderTodos();
    }

    function toggleTodo(id) {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        renderTodos();
    }

    function deleteTodo(id) {
        const element = document.querySelector(`[data-id="${id}"]`);
        if (element) {
            element.classList.add('fadeOut');
            setTimeout(() => {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodos();
            }, 300);
        } else {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }
    }

    function clearCompleted() {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
    }

    function getFilteredTodos() {
        switch(currentFilter) {
            case 'active': return todos.filter(t => !t.completed);
            case 'completed': return todos.filter(t => t.completed);
            default: return todos;
        }
    }

    function updateFooter() {
        const activeCount = todos.filter(t => !t.completed).length;
        taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
        
        const hasCompleted = todos.some(t => t.completed);
        clearCompletedBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
        clearCompletedBtn.style.opacity = hasCompleted ? '1' : '0';
    }

    function renderTodos() {
        const filteredTodos = getFilteredTodos();
        
        todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            let message = "No tasks yet!";
            let icon = "checkmark-done-circle-outline";
            
            if (currentFilter === 'active') {
                message = "No active tasks!";
                icon = "happy-outline";
            } else if (currentFilter === 'completed') {
                message = "No completed tasks yet!";
                icon = "list-outline";
            }

            todoList.innerHTML = `
                <div class="empty-state">
                    <ion-icon name="${icon}"></ion-icon>
                    <p>${message}</p>
                </div>
            `;
        } else {
            filteredTodos.forEach((todo, index) => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.dataset.id = todo.id;
                li.style.animationDelay = `${index * 0.05}s`;
                
                li.innerHTML = `
                    <label class="checkbox-container">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                        <span class="checkmark">
                            <ion-icon name="checkmark-outline"></ion-icon>
                        </span>
                    </label>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <button class="delete-btn" aria-label="Delete">
                        <ion-icon name="trash-outline"></ion-icon>
                    </button>
                `;

                // Event delegation via individual elements
                const checkbox = li.querySelector('input[type="checkbox"]');
                checkbox.addEventListener('change', () => toggleTodo(todo.id));

                const delBtn = li.querySelector('.delete-btn');
                delBtn.addEventListener('click', () => deleteTodo(todo.id));

                todoList.appendChild(li);
            });
        }
        
        updateFooter();
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
