/**
 * DOM操作モジュール
 * XSS対策を含むセキュアなDOM操作とレンダリング
 */

const DOM = (function() {
    'use strict';

    // DOM要素のキャッシュ
    const elements = {
        todoForm: null,
        todoInput: null,
        todoList: null,
        activeCount: null,
        filterButtons: null,
        clearCompletedBtn: null
    };

    /**
     * DOM要素を初期化してキャッシュ
     */
    function initElements() {
        elements.todoForm = document.getElementById('todo-form');
        elements.todoInput = document.getElementById('todo-input');
        elements.todoList = document.getElementById('todo-list');
        elements.activeCount = document.getElementById('active-count');
        elements.filterButtons = document.querySelectorAll('.filter-btn');
        elements.clearCompletedBtn = document.getElementById('clear-completed');
    }

    /**
     * 文字列をHTMLエスケープ
     * XSS攻撃を防ぐための関数
     * @param {string} str - エスケープする文字列
     * @returns {string} エスケープされた文字列
     */
    function escapeHtml(str) {
        if (typeof str !== 'string') {
            return '';
        }

        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /**
     * TODOアイテムの要素を作成
     * @param {Object} todo - TODOオブジェクト
     * @returns {HTMLElement} TODO要素
     */
    function createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.dataset.id = todo.id;

        if (todo.completed) {
            li.classList.add('completed');
        }

        // チェックボックス
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.setAttribute('aria-label', `${todo.text}を完了済みにする`);

        // TODO内容（textContentを使用してXSS対策）
        const content = document.createElement('span');
        content.className = 'todo-content';
        content.textContent = todo.text; // XSS対策: innerHTMLではなくtextContentを使用

        // 削除ボタン
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = '削除';
        deleteBtn.setAttribute('aria-label', `${todo.text}を削除`);

        // 要素を組み立て
        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(deleteBtn);

        return li;
    }

    /**
     * TODOリストをレンダリング
     * @param {Array} todos - TODO配列
     * @param {string} currentFilter - 現在のフィルター
     */
    function renderTodos(todos, currentFilter = 'all') {
        if (!elements.todoList) {
            console.error('TODO list element not found');
            return;
        }

        // リストをクリア
        elements.todoList.innerHTML = '';

        // フィルタリング
        const filteredTodos = filterTodos(todos, currentFilter);

        // TODO要素を作成して追加
        filteredTodos.forEach(todo => {
            const todoElement = createTodoElement(todo);
            elements.todoList.appendChild(todoElement);
        });

        // アクティブなTODOの数を更新
        updateActiveCount(todos);

        // 完了済み削除ボタンの状態を更新
        updateClearCompletedButton(todos);
    }

    /**
     * TODOをフィルタリング
     * @param {Array} todos - TODO配列
     * @param {string} filter - フィルター名
     * @returns {Array} フィルタリングされたTODO配列
     */
    function filterTodos(todos, filter) {
        switch (filter) {
            case 'active':
                return todos.filter(todo => !todo.completed);
            case 'completed':
                return todos.filter(todo => todo.completed);
            case 'all':
            default:
                return todos;
        }
    }

    /**
     * アクティブなTODOの数を更新
     * @param {Array} todos - TODO配列
     */
    function updateActiveCount(todos) {
        if (!elements.activeCount) {
            return;
        }

        const activeCount = todos.filter(todo => !todo.completed).length;
        elements.activeCount.textContent = activeCount;
    }

    /**
     * 完了済み削除ボタンの状態を更新
     * @param {Array} todos - TODO配列
     */
    function updateClearCompletedButton(todos) {
        if (!elements.clearCompletedBtn) {
            return;
        }

        const hasCompleted = todos.some(todo => todo.completed);
        elements.clearCompletedBtn.disabled = !hasCompleted;
    }

    /**
     * フィルターボタンの状態を更新
     * @param {string} activeFilter - アクティブなフィルター名
     */
    function updateFilterButtons(activeFilter) {
        if (!elements.filterButtons) {
            return;
        }

        elements.filterButtons.forEach(btn => {
            const filter = btn.dataset.filter;
            const isActive = filter === activeFilter;

            if (isActive) {
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
            } else {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            }
        });
    }

    /**
     * 入力フィールドをクリア
     */
    function clearInput() {
        if (elements.todoInput) {
            elements.todoInput.value = '';
            elements.todoInput.focus();
        }
    }

    /**
     * 入力値を取得してトリム
     * @returns {string} トリムされた入力値
     */
    function getInputValue() {
        if (!elements.todoInput) {
            return '';
        }
        return elements.todoInput.value.trim();
    }

    /**
     * 入力バリデーション
     * @param {string} text - 入力テキスト
     * @returns {Object} バリデーション結果
     */
    function validateInput(text) {
        const maxLength = 500;

        if (!text || text.length === 0) {
            return {
                valid: false,
                message: 'TODOを入力してください'
            };
        }

        if (text.length > maxLength) {
            return {
                valid: false,
                message: `TODOは${maxLength}文字以内で入力してください`
            };
        }

        return {
            valid: true,
            message: ''
        };
    }

    /**
     * エラーメッセージを表示
     * @param {string} message - エラーメッセージ
     */
    function showError(message) {
        // シンプルなアラート表示（本番環境ではより洗練されたUIが推奨）
        alert(message);
    }

    /**
     * TODO項目を編集モードに変更
     * @param {HTMLElement} todoItem - TODO要素
     * @param {string} currentText - 現在のテキスト
     * @returns {HTMLInputElement} 編集用input要素
     */
    function editTodoItem(todoItem, currentText) {
        todoItem.classList.add('editing');

        // 既存のコンテンツを非表示
        const content = todoItem.querySelector('.todo-content');
        const checkbox = todoItem.querySelector('.todo-checkbox');
        const deleteBtn = todoItem.querySelector('.btn-delete');

        if (content) content.style.display = 'none';
        if (checkbox) checkbox.style.display = 'none';
        if (deleteBtn) deleteBtn.style.display = 'none';

        // 編集用input要素を作成
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'todo-edit-input';
        editInput.value = currentText;
        editInput.maxLength = 500;
        editInput.setAttribute('aria-label', 'TODOを編集');

        todoItem.appendChild(editInput);
        editInput.focus();
        editInput.select();

        return editInput;
    }

    /**
     * TODO項目の編集モードを終了
     * @param {HTMLElement} todoItem - TODO要素
     */
    function cancelEdit(todoItem) {
        todoItem.classList.remove('editing');

        // 編集用input要素を削除
        const editInput = todoItem.querySelector('.todo-edit-input');
        if (editInput) {
            editInput.remove();
        }

        // 既存のコンテンツを再表示
        const content = todoItem.querySelector('.todo-content');
        const checkbox = todoItem.querySelector('.todo-checkbox');
        const deleteBtn = todoItem.querySelector('.btn-delete');

        if (content) content.style.display = '';
        if (checkbox) checkbox.style.display = '';
        if (deleteBtn) deleteBtn.style.display = '';
    }

    /**
     * 要素のゲッター
     */
    function getElements() {
        return elements;
    }

    // 公開API
    return {
        initElements,
        renderTodos,
        updateFilterButtons,
        clearInput,
        getInputValue,
        validateInput,
        showError,
        editTodoItem,
        cancelEdit,
        getElements,
        escapeHtml // テスト用にエクスポート
    };
})();

// グローバルスコープに公開
if (typeof window !== 'undefined') {
    window.DOM = DOM;
}
