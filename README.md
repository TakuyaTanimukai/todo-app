# TODOアプリ

シンプルで使いやすく、セキュアなTODOアプリケーションです。Vanilla JavaScript、HTML、CSSで構築されており、LocalStorageを使用してデータを永続化します。

## 特徴

### 主要機能
- ✅ TODOの追加、編集、削除
- ✅ 完了/未完了の切り替え
- ✅ フィルタリング（すべて/アクティブ/完了済み）
- ✅ 残りタスク数の表示
- ✅ LocalStorageによる自動保存
- ✅ ダブルクリックでの編集

### セキュリティ
- 🔒 XSS攻撃対策（textContentの使用、HTMLエスケープ）
- 🔒 Content Security Policy (CSP) の設定
- 🔒 入力バリデーション（最大500文字）
- 🔒 安全なDOM操作

### UI/UX
- 🎨 モダンでミニマルなデザイン
- 📱 完全レスポンシブ対応（モバイル、タブレット、デスクトップ）
- ♿ アクセシビリティ対応（ARIA属性、キーボード操作）
- 🌗 ダークモード対応（システム設定に応じて自動切替）
- ⚡ スムーズなアニメーション

## 使い方

### インストール
このアプリケーションはサーバー不要で動作します。ファイルをダウンロードして、ブラウザで開くだけです。

```bash
# リポジトリをクローン
git clone [repository-url]
cd todo

# index.htmlをブラウザで開く
```

### 基本操作

#### TODOの追加
1. 入力フィールドにTODOを入力
2. 「追加」ボタンをクリック、またはEnterキーを押す

#### TODOの完了
- チェックボックスをクリックして完了/未完了を切り替え

#### TODOの編集
1. TODO項目をダブルクリック
2. テキストを編集
3. Enterキーで確定、Escキーでキャンセル

#### TODOの削除
- TODO項目の「削除」ボタンをクリック

#### フィルタリング
- 「すべて」: すべてのTODOを表示
- 「アクティブ」: 未完了のTODOのみ表示
- 「完了済み」: 完了したTODOのみ表示

#### 完了済みTODOの一括削除
- 「完了済みを削除」ボタンをクリック

## ファイル構成

```
todo/
├── index.html          # メインHTMLファイル
├── css/
│   └── style.css       # スタイルシート
├── js/
│   ├── app.js          # アプリケーションのメインロジック
│   ├── storage.js      # LocalStorage操作
│   └── dom.js          # DOM操作とレンダリング
└── README.md           # このファイル
```

## 技術仕様

### データ構造

各TODOは以下の構造を持ちます：

```javascript
{
  id: string,           // ユニークID
  text: string,         // TODO内容
  completed: boolean,   // 完了状態
  createdAt: number,    // 作成日時（タイムスタンプ）
  updatedAt: number     // 更新日時（タイムスタンプ）
}
```

### LocalStorage

- キー: `todos` - TODO配列を保存
- キー: `currentFilter` - 現在のフィルター状態を保存

### ブラウザ対応

- Chrome（最新版）
- Firefox（最新版）
- Safari（最新版）
- Edge（最新版）

LocalStorageをサポートするモダンブラウザで動作します。

## セキュリティ

### XSS対策

1. **textContentの使用**
   - `innerHTML`ではなく`textContent`を使用してユーザー入力を表示
   - スクリプトタグやHTMLタグがそのまま実行されることを防止

2. **HTMLエスケープ**
   - `escapeHtml`関数でユーザー入力を適切にエスケープ

3. **Content Security Policy**
   - メタタグでCSPを設定し、インラインスクリプトを制限

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self';">
```

### 入力バリデーション

- 最大文字数: 500文字
- 空文字チェック
- トリム処理（前後の空白を削除）

### テスト

以下のXSS攻撃パターンでテストを実施：

```javascript
// これらの入力は適切にエスケープされ、実行されません
<script>alert('XSS')</script>
<img src=x onerror=alert('XSS')>
<svg onload=alert('XSS')>
```

## パフォーマンス

- **イベント委譲**: TODOリストでイベント委譲を使用し、メモリ効率を向上
- **DOM操作の最適化**: 効率的なDOM操作でレンダリング速度を改善
- **要素のキャッシュ**: 頻繁に使用するDOM要素をキャッシュ

## アクセシビリティ

- ARIA属性（`aria-label`, `aria-pressed`, `role`）を適切に使用
- キーボード操作対応
  - Tab: フォーカス移動
  - Enter: TODO追加、編集確定
  - Escape: 編集キャンセル
- フォーカスインジケーター表示
- スクリーンリーダー対応

## 開発

### デバッグ

ローカルホスト（localhost または 127.0.0.1）で実行すると、開発者コンソールにデバッグ情報が表示されます。

```javascript
// ブラウザコンソールで使用可能
TodoApp.getTodos()          // 現在のTODO配列を取得
TodoApp.getCurrentFilter()  // 現在のフィルターを取得
TodoApp.addTodo('テスト')   // プログラムでTODOを追加
```

### カスタマイズ

#### カラーテーマの変更

`css/style.css`の`:root`セクションでカラー変数を変更：

```css
:root {
    --primary-color: #4A90E2;  /* メインカラー */
    --danger-color: #E74C3C;   /* 削除ボタンなど */
    --success-color: #27AE60;  /* チェックボックスなど */
    /* ... */
}
```

#### 最大文字数の変更

`index.html`と`js/dom.js`の`maxLength`を変更：

```html
<!-- index.html -->
<input maxlength="500" ... >
```

```javascript
// js/dom.js
const maxLength = 500;
```

## ライセンス

このプロジェクトはMITライセンスの下で公開されています。

## 貢献

バグ報告、機能リクエスト、プルリクエストを歓迎します。

## 今後の改善案

- [ ] ドラッグ&ドロップでの並び替え
- [ ] カテゴリー/タグ機能
- [ ] 優先度設定
- [ ] 期限設定
- [ ] 検索機能
- [ ] エクスポート/インポート機能
- [ ] サーバー同期（複数デバイス間での同期）
- [ ] PWA対応（オフライン動作、インストール可能）

## お問い合わせ

質問や提案がある場合は、Issueを作成してください。

---

**シンプルで安全なTODO管理を！**
