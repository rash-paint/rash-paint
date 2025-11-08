// Класс для управления приложением Ledger
class LedgerApp {
    constructor() {
        this.transactions = this.loadTransactions();
        this.currentFilter = 'all';
        this.initializeElements();
        this.attachEventListeners();
        this.setDefaultDate();
        this.updateUI();
    }

    // Инициализация DOM элементов
    initializeElements() {
        this.form = document.getElementById('transactionForm');
        this.descriptionInput = document.getElementById('description');
        this.amountInput = document.getElementById('amount');
        this.typeSelect = document.getElementById('type');
        this.categorySelect = document.getElementById('category');
        this.dateInput = document.getElementById('date');
        this.transactionsList = document.getElementById('transactionsList');
        this.totalBalanceEl = document.getElementById('totalBalance');
        this.totalIncomeEl = document.getElementById('totalIncome');
        this.totalExpenseEl = document.getElementById('totalExpense');
        this.filterButtons = document.querySelectorAll('.filter-btn');
    }

    // Прикрепление обработчиков событий
    attachEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e));
        });
    }

    // Установка текущей даты по умолчанию
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        this.dateInput.value = today;
    }

    // Обработка отправки формы
    handleSubmit(e) {
        e.preventDefault();

        const transaction = {
            id: Date.now(),
            description: this.descriptionInput.value.trim(),
            amount: parseFloat(this.amountInput.value),
            type: this.typeSelect.value,
            category: this.categorySelect.value,
            date: this.dateInput.value,
            timestamp: new Date().toISOString()
        };

        this.addTransaction(transaction);
        this.form.reset();
        this.setDefaultDate();
    }

    // Добавление транзакции
    addTransaction(transaction) {
        this.transactions.unshift(transaction);
        this.saveTransactions();
        this.updateUI();
    }

    // Удаление транзакции
    deleteTransaction(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.saveTransactions();
        this.updateUI();
    }

    // Обработка фильтрации
    handleFilter(e) {
        this.filterButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        this.currentFilter = e.target.dataset.filter;
        this.renderTransactions();
    }

    // Получение отфильтрованных транзакций
    getFilteredTransactions() {
        if (this.currentFilter === 'all') {
            return this.transactions;
        }
        return this.transactions.filter(t => t.type === this.currentFilter);
    }

    // Обновление всего интерфейса
    updateUI() {
        this.updateStats();
        this.renderTransactions();
    }

    // Обновление статистики
    updateStats() {
        const income = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expense = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const balance = income - expense;

        this.totalBalanceEl.textContent = this.formatCurrency(balance);
        this.totalIncomeEl.textContent = this.formatCurrency(income);
        this.totalExpenseEl.textContent = this.formatCurrency(expense);
    }

    // Отображение списка транзакций
    renderTransactions() {
        const filteredTransactions = this.getFilteredTransactions();

        if (filteredTransactions.length === 0) {
            const filterText = this.currentFilter === 'all'
                ? 'Операций пока нет. Добавьте первую операцию!'
                : `Нет операций типа "${this.getFilterText()}".`;

            this.transactionsList.innerHTML = `<p class="empty-state">${filterText}</p>`;
            return;
        }

        this.transactionsList.innerHTML = filteredTransactions
            .map(transaction => this.createTransactionHTML(transaction))
            .join('');

        // Прикрепление обработчиков удаления
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                if (confirm('Вы уверены, что хотите удалить эту операцию?')) {
                    this.deleteTransaction(id);
                }
            });
        });
    }

    // Создание HTML для транзакции
    createTransactionHTML(transaction) {
        const categoryName = this.getCategoryName(transaction.category);
        const formattedDate = this.formatDate(transaction.date);
        const sign = transaction.type === 'income' ? '+' : '-';

        return `
            <div class="transaction-item ${transaction.type}">
                <div class="transaction-info">
                    <div class="transaction-description">${transaction.description}</div>
                    <div class="transaction-meta">
                        <span class="transaction-category">${categoryName}</span>
                        <span class="transaction-date">${formattedDate}</span>
                    </div>
                </div>
                <div class="transaction-amount">${sign}${this.formatCurrency(transaction.amount)}</div>
                <div class="transaction-actions">
                    <button class="btn-delete" data-id="${transaction.id}">Удалить</button>
                </div>
            </div>
        `;
    }

    // Получение названия категории
    getCategoryName(category) {
        const categories = {
            'salary': 'Зарплата',
            'freelance': 'Фриланс',
            'investment': 'Инвестиции',
            'other-income': 'Другое',
            'food': 'Продукты',
            'transport': 'Транспорт',
            'utilities': 'Коммунальные услуги',
            'entertainment': 'Развлечения',
            'health': 'Здоровье',
            'shopping': 'Покупки',
            'other-expense': 'Другое'
        };
        return categories[category] || category;
    }

    // Получение текста текущего фильтра
    getFilterText() {
        const filters = {
            'all': 'Все',
            'income': 'Доходы',
            'expense': 'Расходы'
        };
        return filters[this.currentFilter] || 'Все';
    }

    // Форматирование даты
    formatDate(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return date.toLocaleDateString('ru-RU', options);
    }

    // Форматирование валюты
    formatCurrency(amount) {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 2
        }).format(amount);
    }

    // Загрузка транзакций из localStorage
    loadTransactions() {
        const data = localStorage.getItem('ledger_transactions');
        return data ? JSON.parse(data) : [];
    }

    // Сохранение транзакций в localStorage
    saveTransactions() {
        localStorage.setItem('ledger_transactions', JSON.stringify(this.transactions));
    }
}

// Инициализация приложения при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new LedgerApp();
});
