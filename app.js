// Основной массив данных
let items = [];
let editingId = null;

// Элементы DOM
const titleInput = document.getElementById('title');
const categorySelect = document.getElementById('category');
const valueInput = document.getElementById('value');
const statusSelect = document.getElementById('status');
const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const tableBody = document.getElementById('tableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const sortSelect = document.getElementById('sortSelect');
const messageDiv = document.getElementById('message');
const totalCountSpan = document.getElementById('totalCount');
const averageValueSpan = document.getElementById('averageValue');
const activeCountSpan = document.getElementById('activeCount');
const inactiveCountSpan = document.getElementById('inactiveCount');

// Загрузка данных при старте
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    render();
});

// Сохранение в localStorage
function saveToLocalStorage() {
    localStorage.setItem('warehouseItems', JSON.stringify(items));
}

// Загрузка из localStorage
function loadFromLocalStorage() {
    const saved = localStorage.getItem('warehouseItems');
    if (saved) {
        try {
            items = JSON.parse(saved);
        } catch (e) {
            items = [];
        }
    } else {
        // Начальные данные для демонстрации
        items = [
            {
                id: Date.now() - 1000000,
                title: 'Ноутбук Dell XPS 13',
                category: 'Ноутбуки',
                value: 89990,
                status: 'active'
            },
            {
                id: Date.now() - 2000000,
                title: 'Монитор Samsung 27"',
                category: 'Мониторы',
                value: 24990,
                status: 'done'
            },
            {
                id: Date.now() - 3000000,
                title: 'Принтер HP LaserJet',
                category: 'Принтеры',
                value: 15990,
                status: 'archived'
            }
        ];
    }
}

function validateForm() {
    let isValid = true;
    let errorMessage = '';

    [titleInput, categorySelect, valueInput].forEach(el => {
        el.classList.remove('error');
    });

    if (!titleInput.value.trim()) {
        titleInput.classList.add('error');
        errorMessage += 'Введите название устройства!\n';
        isValid = false;
    }

    if (!categorySelect.value) {
        categorySelect.classList.add('error');
        errorMessage += 'Выберите категорию!\n';
        isValid = false;
    }

    const value = Number(valueInput.value);
    if (isNaN(value) || value < 0 || value > 999999) {
        valueInput.classList.add('error');
        errorMessage += 'Цена должна быть числом от 0 до 999999!\n';
        isValid = false;
    }

    if (!isValid) {
        showMessage(errorMessage, 'error');
    }

    return isValid;
}

function showMessage(text, type = 'error') {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 3000);
}

function resetForm() {
    titleInput.value = '';
    categorySelect.value = '';
    valueInput.value = '';
    statusSelect.value = 'active';
    editingId = null;
    saveBtn.textContent = '💾 Сохранить';
    
    [titleInput, categorySelect, valueInput].forEach(el => {
        el.classList.remove('error');
    });
}

function getViewList() {
    let result = [...items];
    
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
        result = result.filter(item => 
            item.title.toLowerCase().includes(searchTerm)
        );
    }
    
    const filterStatus = statusFilter.value;
    if (filterStatus !== 'all') {
        result = result.filter(item => item.status === filterStatus);
    }
    const sortOrder = sortSelect.value;
    if (sortOrder !== 'none') {
        result.sort((a, b) => {
            if (sortOrder === 'asc') {
                return a.value - b.value;
            } else {
                return b.value - a.value;
            }
        });
    }
    
    return result;
}

function updateStats() {
    totalCountSpan.textContent = items.length;
    
    if (items.length === 0) {
        averageValueSpan.textContent = '0';
        activeCountSpan.textContent = '0';
        inactiveCountSpan.textContent = '0';
        return;
    }
    
    const sum = items.reduce((acc, item) => acc + item.value, 0);
    const average = Math.round(sum / items.length);
    averageValueSpan.textContent = average.toLocaleString('ru-RU');
    
    const activeCount = items.filter(item => item.status === 'active').length;
    const inactiveCount = items.filter(item => item.status === 'done' || item.status === 'archived').length;
    
    activeCountSpan.textContent = activeCount;
    inactiveCountSpan.textContent = inactiveCount;
}

function render() {
    const viewList = getViewList();
    
    if (viewList.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" class="empty-message">Записей не найдено</td></tr>`;
    } else {
        tableBody.innerHTML = viewList.map((item, index) => {
            const statusText = {
                'active': 'В наличии',
                'done': 'Выдана',
                'archived': 'Списана'
            }[item.status] || item.status;
            
            const statusClass = {
                'active': 'status-active',
                'done': 'status-done',
                'archived': 'status-archived'
            }[item.status] || '';
            
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${escapeHtml(item.title)}</td>
                    <td>${escapeHtml(item.category)}</td>
                    <td>${item.value.toLocaleString('ru-RU')} ₽</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td class="actions">
                        <button class="btn btn-small btn-primary" onclick="editItem('${item.id}')">✏️ Ред.</button>
                        <button class="btn btn-small btn-danger" onclick="deleteItem('${item.id}')">🗑️ Удал.</button>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    updateStats();
}
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function saveItem() {
    if (!validateForm()) {
        return;
    }
    
    const itemData = {
        title: titleInput.value.trim(),
        category: categorySelect.value,
        value: Number(valueInput.value),
        status: statusSelect.value
    };
    
    if (editingId) {
        const index = items.findIndex(item => item.id == editingId);
        if (index !== -1) {
            items[index] = { ...items[index], ...itemData };
            showMessage('Запись успешно обновлена!', 'success');
        }
    } else {
       
        const newItem = {
            ...itemData,
            id: Date.now()
        };
        items.push(newItem);
        showMessage('Запись успешно добавлена!', 'success');
    }
    
    saveToLocalStorage();
    resetForm();
    render();
}

window.editItem = function(id) {
    const item = items.find(item => item.id == id);
    if (item) {
        titleInput.value = item.title;
        categorySelect.value = item.category;
        valueInput.value = item.value;
        statusSelect.value = item.status;
        editingId = item.id;
        saveBtn.textContent = '✏️ Обновить';
        
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
    }
};

window.deleteItem = function(id) {
    if (confirm('Вы уверены, что хотите удалить эту запись?')) {
        items = items.filter(item => item.id != id);
        saveToLocalStorage();
        
        if (editingId == id) {
            resetForm();
        }
        
        render();
        showMessage('Запись успешно удалена!', 'success');
    }
};

saveBtn.addEventListener('click', saveItem);

resetBtn.addEventListener('click', () => {
    resetForm();
    showMessage('Форма очищена', 'success');
});

searchInput.addEventListener('input', render);
statusFilter.addEventListener('change', render);
sortSelect.addEventListener('change', render);

titleInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveItem();
});
valueInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveItem();
});
