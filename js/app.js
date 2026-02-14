/**
 * TODOアプリケーション メインロジック
 * アプリケーションの状態管理とイベントハンドラー
 */

(function() {
    'use strict';

    // アプリケーション状態
    let todos = [];
    let currentFilter = 'all';
    let editingTodoId = null;

    /**
     * ユニークIDを生成
     * @returns {string} ユニークID
     */
    function generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * 現在のタイムスタンプを取得
     * @returns {number} タイムスタンプ
     */
    function getCurrentTimestamp() {
        return Date.now();
    }

    /**
     * TODOを追加
     * @param {string} text - TODO内容
     */
    function addTodo(text) {
        const validation = DOM.validateInput(text);

        if (!validation.valid) {
            DOM.showError(validation.message);
            return;
        }

        const newTodo = {
            id: generateId(),
            text: text,
            completed: false,
            createdAt: getCurrentTimestamp(),
            updatedAt: getCurrentTimestamp()
        };

        todos.push(newTodo);
        saveTodosToStorage();
        render();
        DOM.clearInput();
    }

    /**
     * TODOを削除
     * @param {string} id - TODO ID
     */
    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodosToStorage();
        render();
    }

    /**
     * TODOの完了状態を切り替え
     * @param {string} id - TODO ID
     */
    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return {
                    ...todo,
                    completed: !todo.completed,
                    updatedAt: getCurrentTimestamp()
                };
            }
            return todo;
        });

        saveTodosToStorage();
        render();
    }

    /**
     * TODOを編集
     * @param {string} id - TODO ID
     * @param {string} newText - 新しいテキスト
     */
    function editTodo(id, newText) {
        const validation = DOM.validateInput(newText);

        if (!validation.valid) {
            DOM.showError(validation.message);
            return false;
        }

        todos = todos.map(todo => {
            if (todo.id === id) {
                return {
                    ...todo,
                    text: newText,
                    updatedAt: getCurrentTimestamp()
                };
            }
            return todo;
        });

        saveTodosToStorage();
        render();
        return true;
    }

    /**
     * 完了済みTODOをすべて削除
     */
    function clearCompleted() {
        todos = todos.filter(todo => !todo.completed);
        saveTodosToStorage();
        render();
    }

    /**
     * フィルターを変更
     * @param {string} filter - フィルター名
     */
    function setFilter(filter) {
        currentFilter = filter;
        Storage.saveFilter(filter);
        render();
    }

    /**
     * TODOをストレージに保存
     */
    function saveTodosToStorage() {
        Storage.saveTodos(todos);
    }

    /**
     * TODOをストレージから読み込み
     */
    function loadTodosFromStorage() {
        todos = Storage.loadTodos();
        currentFilter = Storage.loadFilter();
    }

    /**
     * UIをレンダリング
     */
    function render() {
        DOM.renderTodos(todos, currentFilter);
        DOM.updateFilterButtons(currentFilter);
    }

    /**
     * フォーム送信イベントハンドラー
     * @param {Event} e - イベントオブジェクト
     */
    function handleFormSubmit(e) {
        e.preventDefault();
        const text = DOM.getInputValue();
        addTodo(text);
    }

    /**
     * TODOリストクリックイベントハンドラー（イベント委譲）
     * @param {Event} e - イベントオブジェクト
     */
    function handleTodoListClick(e) {
        const todoItem = e.target.closest('.todo-item');
        if (!todoItem) return;

        const todoId = todoItem.dataset.id;

        // チェックボックスクリック
        if (e.target.classList.contains('todo-checkbox')) {
            toggleTodo(todoId);
        }

        // 削除ボタンクリック
        if (e.target.classList.contains('btn-delete')) {
            deleteTodo(todoId);
        }

        // TODO内容ダブルクリック（編集開始）
        if (e.target.classList.contains('todo-content') && e.type === 'dblclick') {
            startEdit(todoItem, todoId);
        }
    }

    /**
     * TODO編集を開始
     * @param {HTMLElement} todoItem - TODO要素
     * @param {string} todoId - TODO ID
     */
    function startEdit(todoItem, todoId) {
        // 既に編集中の場合はキャンセル
        if (editingTodoId) {
            const editingItem = document.querySelector(`[data-id="${editingTodoId}"]`);
            if (editingItem) {
                DOM.cancelEdit(editingItem);
            }
        }

        const todo = todos.find(t => t.id === todoId);
        if (!todo) return;

        editingTodoId = todoId;
        const editInput = DOM.editTodoItem(todoItem, todo.text);

        // 編集完了イベント（Enter、Blur）
        editInput.addEventListener('blur', () => finishEdit(todoItem, todoId, editInput));
        editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                finishEdit(todoItem, todoId, editInput);
            } else if (e.key === 'Escape') {
                cancelEditMode(todoItem);
            }
        });
    }

    /**
     * TODO編集を完了
     * @param {HTMLElement} todoItem - TODO要素
     * @param {string} todoId - TODO ID
     * @param {HTMLInputElement} editInput - 編集用input要素
     */
    function finishEdit(todoItem, todoId, editInput) {
        if (!editingTodoId) return;

        const newText = editInput.value.trim();

        if (newText) {
            const success = editTodo(todoId, newText);
            if (success) {
                editingTodoId = null;
            }
        } else {
            // 空の場合は削除
            deleteTodo(todoId);
            editingTodoId = null;
        }
    }

    /**
     * TODO編集をキャンセル
     * @param {HTMLElement} todoItem - TODO要素
     */
    function cancelEditMode(todoItem) {
        DOM.cancelEdit(todoItem);
        editingTodoId = null;
    }

    /**
     * フィルターボタンクリックイベントハンドラー
     * @param {Event} e - イベントオブジェクト
     */
    function handleFilterClick(e) {
        if (!e.target.classList.contains('filter-btn')) return;

        const filter = e.target.dataset.filter;
        setFilter(filter);
    }

    /**
     * 完了済み削除ボタンクリックイベントハンドラー
     */
    function handleClearCompleted() {
        const hasCompleted = todos.some(todo => todo.completed);

        if (hasCompleted) {
            const confirmed = confirm('完了済みのTODOをすべて削除しますか？');
            if (confirmed) {
                clearCompleted();
            }
        }
    }

    /**
     * イベントリスナーを設定
     */
    function setupEventListeners() {
        const elements = DOM.getElements();

        // フォーム送信
        if (elements.todoForm) {
            elements.todoForm.addEventListener('submit', handleFormSubmit);
        }

        // TODOリストのイベント委譲
        if (elements.todoList) {
            elements.todoList.addEventListener('click', handleTodoListClick);
            elements.todoList.addEventListener('dblclick', handleTodoListClick);
        }

        // フィルターボタン
        if (elements.filterButtons) {
            elements.filterButtons.forEach(btn => {
                btn.addEventListener('click', handleFilterClick);
            });
        }

        // 完了済み削除ボタン
        if (elements.clearCompletedBtn) {
            elements.clearCompletedBtn.addEventListener('click', handleClearCompleted);
        }
    }

    /**
     * アプリケーションを初期化
     */
    function init() {
        // LocalStorageの利用可能性をチェック
        if (!Storage.isAvailable()) {
            console.warn('LocalStorageが利用できません。データは保存されません。');
            alert('このブラウザではLocalStorageが利用できません。データは保存されません。');
        }

        // DOM要素を初期化
        DOM.initElements();

        // データを読み込み
        loadTodosFromStorage();

        // イベントリスナーを設定
        setupEventListeners();

        // 初期レンダリング
        render();

        // デバッグ情報（開発時のみ）
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            const info = Storage.getStorageInfo();
            if (info) {
                console.log('TODOアプリが起動しました');
                console.log(`保存されているTODO数: ${info.todoCount}`);
                console.log(`ストレージ使用量: ${info.storageSizeKB} KB`);
            }
        }
    }

    // DOMContentLoadedイベントでアプリケーションを初期化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        // すでにDOMが読み込まれている場合は即座に実行
        init();
    }

    // デバッグ用にグローバルスコープに公開（開発時のみ）
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.TodoApp = {
            getTodos: () => todos,
            getCurrentFilter: () => currentFilter,
            addTodo,
            deleteTodo,
            toggleTodo,
            editTodo,
            clearCompleted,
            setFilter
        };
    }
})();
