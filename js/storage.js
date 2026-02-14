/**
 * LocalStorage操作モジュール
 * TODOデータの保存と読み込みを安全に行う
 */

const Storage = (function() {
    'use strict';

    const STORAGE_KEY = 'todos';
    const FILTER_KEY = 'currentFilter';

    /**
     * LocalStorageが利用可能かチェック
     * @returns {boolean} 利用可能ならtrue
     */
    function isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.error('LocalStorageが利用できません:', e);
            return false;
        }
    }

    /**
     * TODOデータを保存
     * @param {Array} todos - TODO配列
     * @returns {boolean} 成功したらtrue
     */
    function saveTodos(todos) {
        if (!isStorageAvailable()) {
            console.warn('LocalStorageが利用できないため、データを保存できませんでした');
            return false;
        }

        try {
            // データの検証
            if (!Array.isArray(todos)) {
                throw new Error('todosは配列である必要があります');
            }

            const jsonData = JSON.stringify(todos);
            localStorage.setItem(STORAGE_KEY, jsonData);
            return true;
        } catch (e) {
            console.error('TODOの保存に失敗しました:', e);
            return false;
        }
    }

    /**
     * TODOデータを読み込み
     * @returns {Array} TODO配列（エラー時は空配列）
     */
    function loadTodos() {
        if (!isStorageAvailable()) {
            console.warn('LocalStorageが利用できません');
            return [];
        }

        try {
            const jsonData = localStorage.getItem(STORAGE_KEY);

            if (!jsonData) {
                return [];
            }

            const todos = JSON.parse(jsonData);

            // データの検証
            if (!Array.isArray(todos)) {
                throw new Error('保存されたデータが不正です');
            }

            // 各TODOオブジェクトの検証
            return todos.filter(todo => {
                return (
                    todo &&
                    typeof todo.id === 'string' &&
                    typeof todo.text === 'string' &&
                    typeof todo.completed === 'boolean' &&
                    typeof todo.createdAt === 'number' &&
                    typeof todo.updatedAt === 'number'
                );
            });
        } catch (e) {
            console.error('TODOの読み込みに失敗しました:', e);
            return [];
        }
    }

    /**
     * 現在のフィルター状態を保存
     * @param {string} filter - フィルター名（'all', 'active', 'completed'）
     * @returns {boolean} 成功したらtrue
     */
    function saveFilter(filter) {
        if (!isStorageAvailable()) {
            return false;
        }

        try {
            localStorage.setItem(FILTER_KEY, filter);
            return true;
        } catch (e) {
            console.error('フィルターの保存に失敗しました:', e);
            return false;
        }
    }

    /**
     * 現在のフィルター状態を読み込み
     * @returns {string} フィルター名（デフォルト: 'all'）
     */
    function loadFilter() {
        if (!isStorageAvailable()) {
            return 'all';
        }

        try {
            const filter = localStorage.getItem(FILTER_KEY);
            return filter || 'all';
        } catch (e) {
            console.error('フィルターの読み込みに失敗しました:', e);
            return 'all';
        }
    }

    /**
     * すべてのデータを削除
     * @returns {boolean} 成功したらtrue
     */
    function clearAll() {
        if (!isStorageAvailable()) {
            return false;
        }

        try {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(FILTER_KEY);
            return true;
        } catch (e) {
            console.error('データの削除に失敗しました:', e);
            return false;
        }
    }

    /**
     * ストレージの使用状況を取得（デバッグ用）
     * @returns {Object} 使用状況の情報
     */
    function getStorageInfo() {
        if (!isStorageAvailable()) {
            return null;
        }

        try {
            const todos = loadTodos();
            const todosSize = new Blob([JSON.stringify(todos)]).size;

            return {
                todoCount: todos.length,
                storageSize: todosSize,
                storageSizeKB: (todosSize / 1024).toFixed(2)
            };
        } catch (e) {
            console.error('ストレージ情報の取得に失敗しました:', e);
            return null;
        }
    }

    // 公開API
    return {
        saveTodos,
        loadTodos,
        saveFilter,
        loadFilter,
        clearAll,
        getStorageInfo,
        isAvailable: isStorageAvailable
    };
})();

// グローバルスコープに公開（モジュールシステムを使わない場合）
if (typeof window !== 'undefined') {
    window.Storage = Storage;
}
